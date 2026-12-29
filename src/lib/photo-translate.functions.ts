import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const FREE_DAILY_PHOTOS = 2;
const PAID_PHOTO_SECONDS = 60;

function getGeminiApiKey(): string {
  try {
    return String(process.env.GEMINI_API_KEY ?? "").trim();
  } catch {
    return "";
  }
}

async function assertAdmin(supabase: any, userId: string) {
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (!data) throw new Error("Acesso restrito.");
}

function validatePhotoInput(data: {
  imageBase64: string;
  mimeType: string;
  targetLang: string;
  deviceId: string;
  mode?: "translate" | "guide";
}) {
  const b64 = String(data?.imageBase64 ?? "").trim();
  if (!b64 || b64.length > 2_200_000) {
    throw new Error("Imagem inválida ou muito grande (máx. ~1,5 MB comprimida).");
  }
  const mime = /^image\/(jpeg|jpg|png|webp)$/i.test(String(data?.mimeType ?? ""))
    ? String(data.mimeType)
    : "image/jpeg";
  return {
    imageBase64: b64,
    mimeType: mime,
    targetLang: String(data?.targetLang ?? "pt-BR").slice(0, 16),
    deviceId: String(data?.deviceId ?? "anon").trim().slice(0, 64),
    mode: data?.mode === "guide" ? ("guide" as const) : ("translate" as const),
  };
}

async function callGeminiVision(params: {
  apiKey: string;
  imageBase64: string;
  mimeType: string;
  targetLang: string;
  mode: "translate" | "guide";
}): Promise<{ ok: true; translated: string } | { ok: false; error: string }> {
  try {
    const prompt =
      params.mode === "guide"
        ? [
            "You are TouristTalk Narrative Visual Guide for international travelers (theme parks, museums, transit, signs, monuments).",
            `Analyze this image and explain it clearly in ${params.targetLang} as a friendly local tour guide speaking into the traveler's headphones.`,
            "Include: (1) What this sign/place/artwork/schedule is, (2) Practical rules, hours, prices, heights, warnings, or what is allowed/forbidden, and (3) A brief helpful tip or historical note if relevant.",
            "Write in warm, natural spoken sentences (max 5 short paragraphs) so it sounds great when read aloud in headphones.",
          ].join("\n")
        : [
            "You are TouristTalk Visual Translator for travelers.",
            `Read all visible text from this menu, sign, label or notice and translate it clearly into ${params.targetLang}.`,
            "Format as clean bullet points (item + price if visible + short helpful note for allergies/ingredients if it is a menu).",
            "Be concise, practical, and easy to read on a phone screen.",
          ].join("\n");

    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(params.apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                { text: prompt },
                { inlineData: { mimeType: params.mimeType, data: params.imageBase64 } },
              ],
            },
          ],
          generationConfig: { temperature: 0.2, maxOutputTokens: 700 },
        }),
      },
    );

    if (!resp.ok) {
      return { ok: false, error: "Não foi possível ler a foto agora. Tente novamente em instantes." };
    }

    const json = (await resp.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const translated = String(json.candidates?.[0]?.content?.parts?.[0]?.text ?? "").trim();
    if (!translated) {
      return {
        ok: false,
        error: "Nenhum texto legível encontrado na foto. Tente uma imagem mais nítida.",
      };
    }

    return { ok: true, translated };
  } catch {
    return { ok: false, error: "Falha de conexão ao traduzir a foto. Tente novamente." };
  }
}

export const getPhotoQuotaStatus = createServerFn({ method: "POST" })
  .inputValidator((data: { deviceId: string }) => ({
    deviceId: String(data?.deviceId ?? "anon").trim().slice(0, 64),
  }))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data: rows } = await supabaseAdmin
      .from("audit_logs")
      .select("id, metadata")
      .eq("action", "PHOTO_TRANSLATE_FREE")
      .gte("created_at", since)
      .limit(200);

    const usedToday = (rows ?? []).filter(
      (r) => String((r.metadata as Record<string, unknown> | null)?.deviceId ?? "") === data.deviceId,
    ).length;

    return {
      freeLimit: FREE_DAILY_PHOTOS,
      usedToday,
      freeRemaining: Math.max(0, FREE_DAILY_PHOTOS - usedToday),
      aiConfigured: getGeminiApiKey().length >= 10,
    };
  });

/**
 * Cota gratuita (até 2 fotos a cada 24h por dispositivo).
 * Nunca aceita userId do cliente nem debita saldo — quando a cota zera,
 * exige confirmação explícita via `translatePhotoMenuPaid` (autenticado).
 */
export const translatePhotoMenu = createServerFn({ method: "POST" })
  .inputValidator(validatePhotoInput)
  .handler(async ({ data }) => {
    const apiKey = getGeminiApiKey();
    if (apiKey.length < 10) {
      return {
        ok: false as const,
        requiresPaidMinute: false,
        freeRemaining: FREE_DAILY_PHOTOS,
        error: "Tradutor de fotos em ativação (configure GEMINI_API_KEY no Worker para liberar).",
      };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data: rows } = await supabaseAdmin
      .from("audit_logs")
      .select("id, metadata")
      .eq("action", "PHOTO_TRANSLATE_FREE")
      .gte("created_at", since)
      .limit(200);

    const usedToday = (rows ?? []).filter(
      (r) => String((r.metadata as Record<string, unknown> | null)?.deviceId ?? "") === data.deviceId,
    ).length;

    if (usedToday >= FREE_DAILY_PHOTOS) {
      return {
        ok: false as const,
        requiresPaidMinute: true,
        freeRemaining: 0,
        error:
          "Você já usou suas 2 fotos grátis de hoje. Entre na sua conta e confirme o desconto de 1 minuto do seu pacote para traduzir mais fotos.",
      };
    }

    const vision = await callGeminiVision({
      apiKey,
      imageBase64: data.imageBase64,
      mimeType: data.mimeType,
      targetLang: data.targetLang,
      mode: data.mode,
    });

    if (!vision.ok) {
      return {
        ok: false as const,
        requiresPaidMinute: false,
        freeRemaining: Math.max(0, FREE_DAILY_PHOTOS - usedToday),
        error: vision.error,
      };
    }

    await supabaseAdmin.from("audit_logs").insert({
      action: "PHOTO_TRANSLATE_FREE",
      metadata: {
        deviceId: data.deviceId,
        targetLang: data.targetLang,
        minutesDebited: 0,
      },
    });

    return {
      ok: true as const,
      translated: vision.translated,
      billingMode: "free" as const,
      freeRemaining: Math.max(0, FREE_DAILY_PHOTOS - (usedToday + 1)),
    };
  });

/**
 * Tradução por foto paga (após esgotar a cota grátis diária).
 * Autenticação verificada no servidor via `requireSupabaseAuth`; consulta saldo real
 * com `getWallet` e debita 60s (1 minuto) no livro-caixa oficial via `consumeSeconds`.
 */
export const translatePhotoMenuPaid = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(validatePhotoInput)
  .handler(async ({ data, context }) => {
    const apiKey = getGeminiApiKey();
    if (apiKey.length < 10) {
      return {
        ok: false as const,
        requiresPaidMinute: false,
        freeRemaining: 0,
        error: "Tradutor de fotos em ativação (configure GEMINI_API_KEY no Worker para liberar).",
      };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { getWallet, consumeSeconds } = await import("@/lib/core/credits/credits.server");

    const { data: merchant } = await supabaseAdmin
      .from("merchants")
      .select("id")
      .eq("owner_user_id", context.userId)
      .maybeSingle();

    const scope = {
      userId: context.userId,
      merchantId: merchant?.id ?? null,
    };

    const wallet = await getWallet(supabaseAdmin, scope);
    if (wallet.remainingSeconds < PAID_PHOTO_SECONDS) {
      return {
        ok: false as const,
        requiresPaidMinute: true,
        freeRemaining: 0,
        error:
          "Saldo insuficiente de minutos. Recarregue um pacote em /pricing para continuar (1 foto = 1 minuto).",
      };
    }

    const vision = await callGeminiVision({
      apiKey,
      imageBase64: data.imageBase64,
      mimeType: data.mimeType,
      targetLang: data.targetLang,
      mode: data.mode,
    });

    if (!vision.ok) {
      return {
        ok: false as const,
        requiresPaidMinute: false,
        freeRemaining: 0,
        error: vision.error,
      };
    }

    const correlationId = `photo:${crypto.randomUUID()}`;
    await consumeSeconds(supabaseAdmin, {
      ...scope,
      seconds: PAID_PHOTO_SECONDS,
      correlationId,
    });

    await supabaseAdmin.from("audit_logs").insert({
      actor_user_id: context.userId,
      merchant_id: scope.merchantId ?? undefined,
      action: "PHOTO_TRANSLATE_PAID",
      metadata: {
        deviceId: data.deviceId,
        targetLang: data.targetLang,
        minutesDebited: 1,
        correlationId,
      },
    });

    return {
      ok: true as const,
      translated: vision.translated,
      billingMode: "paid_minute" as const,
      freeRemaining: 0,
    };
  });

export const getPhotoTranslateAdminStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin
      .from("audit_logs")
      .select("action, created_at")
      .in("action", ["PHOTO_TRANSLATE_FREE", "PHOTO_TRANSLATE_PAID"])
      .order("created_at", { ascending: false })
      .limit(2000);

    const freeCount = (data ?? []).filter((r) => r.action === "PHOTO_TRANSLATE_FREE").length;
    const paidCount = (data ?? []).filter((r) => r.action === "PHOTO_TRANSLATE_PAID").length;
    const total = freeCount + paidCount;
    // Custo médio real Gemini 2.5 Flash Vision (~US$ 0.0004 / foto)
    const estimatedCostUsd = Number((total * 0.0004).toFixed(4));
    return { freeCount, paidCount, total, estimatedCostUsd };
  });
