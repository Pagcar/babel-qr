import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { AppError } from "./core/errors";
import {
  billableSecondsFor,
  POCKET_MAX_AUDIO_BYTES,
  POCKET_MAX_AUDIO_MS,
  POCKET_MIN_AUDIO_MS,
} from "./core/communication/pocket";

const LANG_RE = /^[a-z]{2,3}(-[A-Za-z]{2,4})?$/;
const LOVABLE_GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";

interface SwitchTurnInput {
  utteranceId: string;
  wavBase64: string;
  durationMs: number;
  sourceLang: string;
  primaryTargetLang: string;
  extraTargetLangs?: string[];
  preset?: "tour" | "airport" | "meeting";
}

async function translateExtraLanguages(
  originalText: string,
  sourceLabel: string,
  extras: Array<{ code: string; label: string }>,
): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  if (!originalText.trim() || extras.length === 0) return out;

  const lovableKey = String(process.env.LOVABLE_API_KEY ?? "").trim();
  const geminiKey = String(process.env.GEMINI_API_KEY ?? "").trim();
  const langList = extras.map((e) => `${e.code} (${e.label})`).join(", ");
  const prompt = [
    `Translate the following spoken sentence from ${sourceLabel} into each of these target language codes: ${langList}.`,
    `Return ONLY a valid JSON object mapping each exact language code to its natural, clear spoken translation. No markdown fences.`,
    `Sentence: """${originalText}"""`,
  ].join("\n");

  try {
    let raw = "";
    if (lovableKey.length >= 10) {
      const resp = await fetch(LOVABLE_GATEWAY, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${lovableKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          temperature: 0.2,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      if (resp.ok) {
        const json = (await resp.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        raw = String(json.choices?.[0]?.message?.content ?? "").trim();
      }
    } else if (geminiKey.length >= 10) {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.2, maxOutputTokens: 600 },
          }),
        },
      );
      if (resp.ok) {
        const json = (await resp.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        raw = String(json.candidates?.[0]?.content?.parts?.[0]?.text ?? "").trim();
      }
    }

    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
    const parsed = JSON.parse(cleaned) as Record<string, unknown>;
    for (const item of extras) {
      const val = parsed[item.code];
      if (typeof val === "string" && val.trim()) {
        out[item.code] = val.trim();
      }
    }
  } catch {
    // Fallback silencioso: mantém idioma principal sem derrubar o Switch
  }
  return out;
}

/** Consulta somente leitura do saldo real na carteira única para exibir trava prévia no /switch. */
export const getSwitchWalletStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { loadAccountMode } = await import("./core/account/mode.server");
    const { getWallet } = await import("./core/credits/credits.server");
    const account = await loadAccountMode(context.supabase, context.userId);
    const wallet = await getWallet(supabaseAdmin, {
      userId: context.userId,
      merchantId: account.merchantId,
    });
    return {
      remainingSeconds: wallet.remainingSeconds,
      remainingMinutes: Math.ceil(wallet.remainingSeconds / 60),
    };
  });

/**
 * Switch / Hub Divisor 1→N (servidor):
 * Um único celular Hub capta a voz do guia/palestrante/alto-falante,
 * transcreve e traduz UMA única vez (mais idiomas extras dos ouvintes da sala),
 * debita os segundos reais na carteira única via `consumeSeconds` e devolve
 * o pacote de traduções para distribuição imediata via Realtime para N fones.
 */
export const switchBroadcastTurn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: SwitchTurnInput) => {
    const utteranceId = String(d?.utteranceId ?? "");
    const wavBase64 = String(d?.wavBase64 ?? "");
    const durationMs = Number(d?.durationMs ?? 0);
    const sourceLang = String(d?.sourceLang ?? "en-US");
    const primaryTargetLang = String(d?.primaryTargetLang ?? "pt-BR");
    if (!/^[A-Za-z0-9-]{16,64}$/.test(utteranceId)) throw new AppError("invalid_input");
    if (!LANG_RE.test(sourceLang) || !LANG_RE.test(primaryTargetLang)) {
      throw new AppError("invalid_input");
    }
    if (durationMs < POCKET_MIN_AUDIO_MS || durationMs > POCKET_MAX_AUDIO_MS + 1000) {
      throw new AppError("invalid_input");
    }
    if (wavBase64.length < 100 || wavBase64.length > (POCKET_MAX_AUDIO_BYTES * 4) / 3) {
      throw new AppError("invalid_input");
    }
    const rawExtras = Array.isArray(d?.extraTargetLangs) ? d.extraTargetLangs : [];
    const extraTargetLangs = Array.from(
      new Set(
        rawExtras
          .map((c) => String(c ?? "").trim())
          .filter((c) => LANG_RE.test(c) && c !== primaryTargetLang && c !== sourceLang),
      ),
    ).slice(0, 5);

    const preset =
      d?.preset === "airport" || d?.preset === "meeting" ? d.preset : "tour";

    return {
      utteranceId,
      wavBase64,
      durationMs,
      sourceLang,
      primaryTargetLang,
      extraTargetLangs,
      preset,
    };
  })
  .handler(async ({ data, context }) => {
    const { getLanguage } = await import("./languages");
    const src = getLanguage(data.sourceLang);
    const primary = getLanguage(data.primaryTargetLang);
    if (!src.enabled || !primary.enabled) throw new AppError("invalid_input");

    const { rateLimiter } = await import("./core/rate-limit");
    if (!rateLimiter.check("pocket.turn", context.userId).allowed) {
      throw new AppError("rate_limited");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { loadAccountMode } = await import("./core/account/mode.server");
    const { getWallet, consumeSeconds } = await import("./core/credits/credits.server");
    const account = await loadAccountMode(context.supabase, context.userId);
    const scope = { userId: context.userId, merchantId: account.merchantId };
    const wallet = await getWallet(supabaseAdmin, scope);

    if (wallet.remainingSeconds <= 0) {
      throw new AppError(
        "quota_exceeded",
        "Seus minutos acabaram. Recarregue um pacote em /pricing para continuar transmitindo no Switch.",
      );
    }

    const { interpretClip } = await import("./core/communication/pocket.server");
    const targetForClip =
      src.code === primary.code
        ? "en-US"
        : primary.code;
    const targetLangObj = getLanguage(targetForClip);

    const result = await interpretClip(
      data.wavBase64,
      `${src.label} (${src.code})`,
      `${targetLangObj.label} (${targetLangObj.code})`,
    );

    if (!result.original || !result.translated) {
      return {
        status: "silence" as const,
        remainingSeconds: wallet.remainingSeconds,
      };
    }

    const translations: Record<string, string> = {
      [src.code]: result.original,
      [primary.code]: src.code === primary.code ? result.original : result.translated,
    };

    const validExtras = data.extraTargetLangs
      .map((code) => getLanguage(code))
      .filter((l) => l.enabled && !translations[l.code])
      .map((l) => ({ code: l.code, label: l.label }));

    if (validExtras.length > 0) {
      const extraMap = await translateExtraLanguages(
        result.original,
        `${src.label} (${src.code})`,
        validExtras,
      );
      Object.assign(translations, extraMap);
    }

    const debit = await consumeSeconds(supabaseAdmin, {
      ...scope,
      seconds: billableSecondsFor(data.durationMs),
      utteranceId: `switch-${data.utteranceId}`,
    });

    const { recordActivity } = await import("./core/metrics/activity.server");
    await recordActivity({
      kind: "pocket_turn",
      fromLanguage: src.code,
      toLanguage: primary.code,
      merchantId: account.merchantId,
    });

    return {
      status: "ok" as const,
      original: result.original,
      primaryTranslated: translations[primary.code] ?? result.translated,
      translations,
      remainingSeconds: debit.remainingSeconds ?? wallet.remainingSeconds,
    };
  });
