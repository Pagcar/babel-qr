/**
 * CORE / Métricas de atividade — tipos e agregação pura (sem I/O).
 * Privacidade: só país ISO-2, idiomas e tipo. Nunca IP, texto ou identidade.
 */

export const ACTIVITY_KINDS = ["page_view", "demo_start", "demo_join", "qr_session", "pocket_turn", "listing_click"] as const;
export type ActivityKind = (typeof ACTIVITY_KINDS)[number];
export const LISTING_ACTIONS = ["whatsapp", "call", "map", "website", "instagram"] as const;
export type ListingAction = (typeof LISTING_ACTIONS)[number];

/** Normaliza o código de país; qualquer coisa inválida vira "XX" (desconhecido). */
export function normalizeCountry(raw: string | null | undefined): string {
  const c = String(raw ?? "").trim().toUpperCase();
  return /^[A-Z]{2}$/.test(c) && c !== "T1" ? c : "XX";
}

/** Normaliza uma rota pública para agregação anônima (máx. 16 chars, sem IDs sensíveis). */
export function normalizePagePath(pathname: string | null | undefined): string {
  const raw = String(pathname ?? "/").trim() || "/";
  const clean = raw.length > 1 ? raw.replace(/\/+$/, "") : "/";
  if (clean.startsWith("/q/")) return "/q/:code";
  if (clean.startsWith("/t/")) return "/t/:slug";
  if (clean.startsWith("/demo/")) return "/demo/:code";
  if (clean.startsWith("/r/")) return "/r/:code";
  if (clean.startsWith("/convite/")) return "/convite/:token".slice(0, 16);
  return clean.slice(0, 16);
}

export interface ActivityRow {
  kind: string;
  country: string;
  from_language: string | null;
  to_language: string | null;
  action: string | null;
  created_at: string;
}

export interface ActivitySummary {
  daily: {
    date: string;
    page_view: number;
    demo_start: number;
    demo_join: number;
    qr_session: number;
    pocket_turn: number;
    listing_click: number;
  }[];
  countries: { country: string; count: number }[];
  pairs: { pair: string; count: number }[];
  clicks: { action: string; count: number }[];
  /** Visitas humanas por página pública (total no período e últimas 24h). */
  pages: { path: string; count: number; last24h: number }[];
  /** Visitas de robôs de IA/buscadores por nome. */
  bots: { bot: string; count: number; last24h: number }[];
}

const top = (m: Map<string, number>, n: number) =>
  [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);

/** Agrega por dia (UTC), país, par de idiomas (sem direção), páginas humanas e cliques. */
export function summarizeActivity(rows: ActivityRow[], days: number, now = new Date()): ActivitySummary {
  const daily = new Map<string, ActivitySummary["daily"][number]>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000).toISOString().slice(0, 10);
    daily.set(d, {
      date: d,
      page_view: 0,
      demo_start: 0,
      demo_join: 0,
      qr_session: 0,
      pocket_turn: 0,
      listing_click: 0,
    });
  }
  const countries = new Map<string, number>();
  const pairs = new Map<string, number>();
  const clicks = new Map<string, number>();
  const pages = new Map<string, { count: number; last24h: number }>();
  const bots = new Map<string, { count: number; last24h: number }>();
  const dayAgo = now.getTime() - 86400000;
  for (const r of rows) {
    if (r.kind === "ai_bot") {
      const b = bots.get(r.action ?? "?") ?? { count: 0, last24h: 0 };
      b.count++;
      if (new Date(r.created_at).getTime() >= dayAgo) b.last24h++;
      bots.set(r.action ?? "?", b);
      continue;
    }
    if (!(ACTIVITY_KINDS as readonly string[]).includes(r.kind)) continue;
    const day = daily.get(r.created_at.slice(0, 10));
    if (day) day[r.kind as ActivityKind]++;
    if (r.kind === "page_view") {
      const path = r.action || "/";
      const p = pages.get(path) ?? { count: 0, last24h: 0 };
      p.count++;
      if (new Date(r.created_at).getTime() >= dayAgo) p.last24h++;
      pages.set(path, p);
      countries.set(r.country, (countries.get(r.country) ?? 0) + 1);
    } else if (r.kind !== "listing_click") {
      countries.set(r.country, (countries.get(r.country) ?? 0) + 1);
      if (r.from_language && r.to_language) {
        const p = [r.from_language, r.to_language].sort().join(" ↔ ");
        pairs.set(p, (pairs.get(p) ?? 0) + 1);
      }
    } else if (r.action) {
      clicks.set(r.action, (clicks.get(r.action) ?? 0) + 1);
    }
  }
  return {
    daily: [...daily.values()],
    countries: top(countries, 20).map(([country, count]) => ({ country, count })),
    pairs: top(pairs, 10).map(([pair, count]) => ({ pair, count })),
    clicks: top(clicks, 10).map(([action, count]) => ({ action, count })),
    pages: [...pages.entries()]
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 12)
      .map(([path, v]) => ({ path, ...v })),
    bots: [...bots.entries()].sort((a, b) => b[1].count - a[1].count).map(([bot, v]) => ({ bot, ...v })),
  };
}
