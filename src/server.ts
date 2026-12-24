import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { detectAiBot, isTrackablePath } from "./lib/seo/ai-bots";
import { normalizePagePath } from "./lib/core/metrics/activity";
import { handleIdGuardianSsoRequest } from "./lib/auth/id-guardian-sso.server";
import { handleTouristTalkPartnerApiRequest } from "./lib/api/partner-api.server";

const GENERIC_CRAWLER_RE = /bot|crawler|spider|headless|uptime|monitor|pingdom|curl|wget|python|go-http|node-fetch|axios/i;
const PRIVATE_PATH_PREFIXES = ["/admin", "/painel", "/atendimento", "/app", "/inicio", "/auth", "/reset-password"];

/** Registra visita de robô de IA/buscador ou visita humana pública (só país ISO e rota curta). Nunca bloqueia a resposta. */
function trackTraffic(request: Request, ctx: unknown) {
  try {
    if (request.method !== "GET") return;
    const url = new URL(request.url);
    if (url.hostname !== CANONICAL_HOST || !isTrackablePath(url.pathname)) return;
    const ua = request.headers.get("user-agent") ?? "";
    const bot = detectAiBot(ua);
    const country = (request.headers.get("cf-ipcountry") ?? "XX").toUpperCase();
    const safeCountry = /^[A-Z]{2}$/.test(country) ? country : "XX";

    if (bot) {
      const task = (async () => {
        const { supabaseAdmin } = await import("./integrations/supabase/client.server");
        await supabaseAdmin.from("activity_events").insert({
          kind: "ai_bot",
          country: safeCountry,
          action: bot.slice(0, 16),
          from_language: url.pathname.slice(0, 16),
        });
      })().catch(() => {});
      (ctx as { waitUntil?: (p: Promise<unknown>) => void })?.waitUntil?.(task);
      return;
    }

    // Visitas humanas: só navegação real de documento HTML em páginas públicas.
    if (!ua || GENERIC_CRAWLER_RE.test(ua)) return;
    const accept = request.headers.get("accept") ?? "";
    const dest = request.headers.get("sec-fetch-dest") ?? "";
    if (!accept.includes("text/html") || (dest && dest !== "document")) return;
    if (PRIVATE_PATH_PREFIXES.some((p) => url.pathname === p || url.pathname.startsWith(`${p}/`))) return;

    const pagePath = normalizePagePath(url.pathname);
    const task = (async () => {
      const { supabaseAdmin } = await import("./integrations/supabase/client.server");
      await supabaseAdmin.from("activity_events").insert({
        kind: "page_view",
        country: safeCountry,
        action: pagePath,
      });
    })().catch(() => {});
    (ctx as { waitUntil?: (p: Promise<unknown>) => void })?.waitUntil?.(task);
  } catch {
    /* métrica nunca quebra o site */
  }
}

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

const CANONICAL_HOST = "touristtalk.com.br";

/**
 * SEO de ambiente: só o domínio canônico é indexável.
 * Pré-visualizações (*.lovable.app) e hosts alternativos recebem noindex,
 * evitando conteúdo duplicado fora do domínio oficial.
 */
function applyIndexingHeaders(request: Request, response: Response): Response {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("text/html")) return response;

  const url = new URL(request.url);
  if (url.hostname === CANONICAL_HOST) return response;

  const headers = new Headers(response.headers);
  headers.set("X-Robots-Tag", "noindex, nofollow");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

/**
 * URLs quebradas por leitores de sitemap antigos colavam a data no fim
 * (ex.: /how-it-works2026-09-27). Redireciona 301 para a URL limpa.
 */
function legacyDateSuffixRedirect(request: Request): Response | null {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const url = new URL(request.url);
  const match = url.pathname.match(/^(.*?)\d{4}-\d{2}-\d{2}\/?$/);
  if (!match) return null;
  const clean = match[1] || "/";
  return new Response(null, {
    status: 301,
    headers: { Location: `${url.origin}${clean}${url.search}` },
  });
}

function applySecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  if (!headers.has("Strict-Transport-Security")) {
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  if (!headers.has("X-Content-Type-Options")) {
    headers.set("X-Content-Type-Options", "nosniff");
  }
  if (!headers.has("Referrer-Policy")) {
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  }
  if (!headers.has("X-Frame-Options")) {
    headers.set("X-Frame-Options", "SAMEORIGIN");
  }
  if (!headers.has("Permissions-Policy")) {
    headers.set("Permissions-Policy", "geolocation=(self), microphone=(self), camera=(self)");
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const legacy = legacyDateSuffixRedirect(request);
      if (legacy) return applySecurityHeaders(legacy);
      const ssoResp = await handleIdGuardianSsoRequest(request, env);
      if (ssoResp) return applySecurityHeaders(ssoResp);
      const partnerResp = await handleTouristTalkPartnerApiRequest(request, env);
      if (partnerResp) return applySecurityHeaders(partnerResp);
      trackTraffic(request, ctx);
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return applySecurityHeaders(
        applyIndexingHeaders(request, await normalizeCatastrophicSsrResponse(response)),
      );
    } catch (error) {
      console.error(error);
      return applySecurityHeaders(
        new Response(renderErrorPage(), {
          status: 500,
          headers: { "content-type": "text/html; charset=utf-8" },
        }),
      );
    }
  },
};
