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

/** Telemetria anônima do Assistente Guiado por Intenção (botões vs voz, custo R$ 0). */
export const logIntentGuideEvent = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      mode: "button" | "voice" | "text";
      intentId: string;
      locale?: string;
      surface?: string;
      clicked?: boolean;
    }) => ({
      mode: d?.mode === "voice" || d?.mode === "text" ? d.mode : ("button" as const),
      intentId: String(d?.intentId ?? "unknown").slice(0, 48),
      locale: String(d?.locale ?? "pt-BR").slice(0, 12),
      surface: String(d?.surface ?? "home_hub").slice(0, 32),
      clicked: Boolean(d?.clicked),
    }),
  )
  .handler(async ({ data }) => {
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin.from("audit_logs").insert({
        action: "INTENT_GUIDE_EVENT",
        metadata: data,
      });
    } catch {
      // fail-safe: telemetria nunca bloqueia navegação
    }
    return { ok: true as const };
  });

export const getIntentGuideAdminStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin
      .from("audit_logs")
      .select("metadata, created_at")
      .eq("action", "INTENT_GUIDE_EVENT")
      .order("created_at", { ascending: false })
      .limit(1500);

    let total = 0;
    let voiceCount = 0;
    let buttonCount = 0;
    let clickCount = 0;
    const byIntent = new Map<string, number>();

    for (const row of data ?? []) {
      const m = (row.metadata ?? {}) as Record<string, unknown>;
      total++;
      if (m.mode === "voice") voiceCount++;
      else buttonCount++;
      if (m.clicked) clickCount++;
      const intent = String(m.intentId ?? "unknown");
      byIntent.set(intent, (byIntent.get(intent) ?? 0) + 1);
    }

    const topIntents = [...byIntent.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([intentId, count]) => ({ intentId, count }));

    return { total, voiceCount, buttonCount, clickCount, topIntents };
  });
