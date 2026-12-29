import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertAdmin(supabase: any, userId: string) {
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (!data) throw new Error("Acesso restrito.");
}

function getGeminiApiKey(): string {
  try {
    return String(process.env.GEMINI_API_KEY ?? "").trim();
  } catch {
    return "";
  }
}

export const getInterlocutorStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin
    .from("admin_settings")
    .select("value")
    .eq("key", "interlocutor_ia")
    .maybeSingle();
  const val = (data?.value ?? {}) as { enabled?: boolean };
  const apiKeyConfigured = getGeminiApiKey().length >= 10;
  return {
    enabled: val.enabled !== false,
    apiKeyConfigured,
    ready: val.enabled !== false && apiKeyConfigured,
  };
});

export const setInterlocutorEnabled = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { enabled: boolean }) => ({ enabled: Boolean(data?.enabled) }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("admin_settings").upsert(
      {
        key: "interlocutor_ia",
        value: { enabled: data.enabled, updated_at: new Date().toISOString() },
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" },
    );
    await supabaseAdmin.from("audit_logs").insert({
      actor_user_id: context.userId,
      action: data.enabled ? "INTERLOCUTOR_IA_ENABLED" : "INTERLOCUTOR_IA_DISABLED",
      metadata: { enabled: data.enabled },
    });
    return { ok: true, enabled: data.enabled, apiKeyConfigured: getGeminiApiKey().length >= 10 };
  });

export interface InterlocutorTurnInput {
  text: string;
  sourceLang: string;
  targetLang: string;
  sector?: string;
  history?: Array<{ speaker: "A" | "B"; text: string }>;
}

/**
 * Módulo isolado e opcional "Interlocutor IA" (Gemini 2.5 Flash).
 * Só é acionado quando o usuário liga o modo; se desativado no /admin ou se
 * GEMINI_API_KEY ainda não estiver configurada, retorna fallback=true sem erro.
 */
export const runInterlocutorTurn = createServerFn({ method: "POST" })
  .inputValidator((data: InterlocutorTurnInput) => ({
    text: String(data?.text ?? "").trim().slice(0, 600),
    sourceLang: String(data?.sourceLang ?? "pt-BR").slice(0, 16),
    targetLang: String(data?.targetLang ?? "en-US").slice(0, 16),
    sector: String(data?.sector ?? "turismo").slice(0, 40),
    history: Array.isArray(data?.history) ? data.history.slice(-6) : [],
  }))
  .handler(async ({ data }) => {
    if (!data.text) return { ok: false, fallback: true as const, reason: "empty_text" };

    const apiKey = getGeminiApiKey();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: cfgRow } = await supabaseAdmin
      .from("admin_settings")
      .select("value")
      .eq("key", "interlocutor_ia")
      .maybeSingle();
    const cfg = (cfgRow?.value ?? {}) as { enabled?: boolean };

    if (cfg.enabled === false || apiKey.length < 10) {
      return {
        ok: false,
        fallback: true as const,
        reason: cfg.enabled === false ? "disabled_by_admin" : "missing_api_key",
      };
    }

    const historyText = data.history
      .map((h) => `${h.speaker}: ${String(h.text ?? "").slice(0, 180)}`)
      .join("\n");

    const prompt = [
      `You are TouristTalk Interlocutor AI helping a traveler and a local business (${data.sector}) communicate naturally across languages.`,
      `Source language: ${data.sourceLang}. Target language: ${data.targetLang}.`,
      historyText ? `Recent conversation:\n${historyText}` : "",
      `Latest message to interpret: "${data.text}"`,
      `Return ONLY valid JSON with keys:`,
      `- "translated": natural, polite, context-aware translation in ${data.targetLang} (never robotic literal translation).`,
      `- "clarification": optional short note in ${data.targetLang} only if there is ambiguity (e.g., per-person vs total price, allergy, check-in time), else empty string.`,
      `- "quickReplies": array of 3 very short, practical 1-tap reply suggestions in ${data.targetLang}.`,
      `- "summary": 1-line running summary of what was agreed so far in ${data.sourceLang}.`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: 400,
              responseMimeType: "application/json",
            },
          }),
        },
      );
      if (!resp.ok) {
        return { ok: false, fallback: true as const, reason: `gemini_http_${resp.status}` };
      }
      const json = (await resp.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const raw = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
      const parsed = JSON.parse(raw) as {
        translated?: string;
        clarification?: string;
        quickReplies?: string[];
        summary?: string;
      };
      if (!parsed.translated) {
        return { ok: false, fallback: true as const, reason: "invalid_json" };
      }
      return {
        ok: true,
        fallback: false as const,
        translated: String(parsed.translated),
        clarification: String(parsed.clarification ?? ""),
        quickReplies: Array.isArray(parsed.quickReplies)
          ? parsed.quickReplies.slice(0, 3).map((x) => String(x))
          : [],
        summary: String(parsed.summary ?? ""),
      };
    } catch {
      return { ok: false, fallback: true as const, reason: "network_error" };
    }
  });

export const submitPublicFeedback = createServerFn({ method: "POST" })
  .inputValidator(
    (data: { reason: string; note?: string; locale?: string; surface?: string; userAgent?: string }) => ({
      reason: String(data?.reason ?? "other").slice(0, 40),
      note: String(data?.note ?? "").trim().slice(0, 280),
      locale: String(data?.locale ?? "pt-BR").slice(0, 12),
      surface: String(data?.surface ?? "home").slice(0, 40),
      userAgent: String(data?.userAgent ?? "").slice(0, 140),
    }),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("audit_logs").insert({
      action: "PUBLIC_FEEDBACK",
      metadata: {
        reason: data.reason,
        note: data.note,
        locale: data.locale,
        surface: data.surface,
        userAgent: data.userAgent,
      },
    });
    return { ok: true };
  });

export const getPublicFeedbackSummary = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin
      .from("audit_logs")
      .select("id, metadata, created_at")
      .eq("action", "PUBLIC_FEEDBACK")
      .order("created_at", { ascending: false })
      .limit(500);

    const counts: Record<string, number> = {
      how_to_use: 0,
      trust_payment: 0,
      audio_bug: 0,
      price_timing: 0,
    };
    const notes: Array<{ id: string; reason: string; note: string; locale: string; created_at: string }> = [];
    for (const row of data ?? []) {
      const m = (row.metadata ?? {}) as Record<string, unknown>;
      const reason = typeof m.reason === "string" ? m.reason : "other";
      const note = typeof m.note === "string" ? m.note.trim() : "";
      const locale = typeof m.locale === "string" ? m.locale : "pt-BR";
      counts[reason] = (counts[reason] ?? 0) + 1;
      if (note) {
        notes.push({ id: String(row.id), reason, note, locale, created_at: String(row.created_at) });
      }
    }
    return {
      total: (data ?? []).length,
      counts,
      notes: notes.slice(0, 25),
    };
  });
