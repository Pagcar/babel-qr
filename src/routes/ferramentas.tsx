import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { SitePage } from "@/components/site/SiteShell";
import { useI18n } from "@/lib/i18n";
import { SITE_ORIGIN } from "@/lib/content/registry";
import { siteEntityGraph } from "@/lib/seo/entity";
import { useSessionHome } from "@/lib/core/navigation";
import { supabase } from "@/integrations/supabase/client";
import {
  getPhotoQuotaStatus,
  translatePhotoMenu,
  translatePhotoMenuPaid,
} from "@/lib/photo-translate.functions";
import { TouristMicroFeedback } from "@/components/site/TouristMicroFeedback";

const title = "Ferramentas Globais Grátis para Viajantes — Alergia, Táxi, Câmbio, Emergência e Cardápio | TouristTalk";
const description =
  "Utilitários gratuitos para turistas e viajantes internacionais: cartão de alergia alimentar em tela cheia, cartão para táxi, câmbio + IOF, emergência mundial, tomadas, medidas, bagagem e tradutor de cardápios por foto — integrado ao TouristTalk 27 idiomas por QR Code.";

export const Route = createFileRoute("/ferramentas")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_ORIGIN}/ferramentas` },
      { property: "og:image", content: `${SITE_ORIGIN}/touristtalk-real-time-travel-translator-og.jpg` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "canonical", href: `${SITE_ORIGIN}/ferramentas` },
      { rel: "alternate", hrefLang: "pt-BR", href: `${SITE_ORIGIN}/ferramentas` },
      { rel: "alternate", hrefLang: "x-default", href: `${SITE_ORIGIN}/ferramentas` },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            ...siteEntityGraph(),
            {
              "@type": "SoftwareApplication",
              name: "TouristTalk Ferramentas Globais do Viajante",
              applicationCategory: "TravelApplication",
              operatingSystem: "Web",
              offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
              url: `${SITE_ORIGIN}/ferramentas`,
              description,
            },
            {
              "@type": "FAQPage",
              mainEntity: [
                {
                  "@type": "Question",
                  name: "As ferramentas de viagem do TouristTalk são gratuitas?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Sim! O cartão de alergia, cartão para táxi, calculadora de câmbio + IOF, emergência mundial, tomadas/voltagem, conversor de medidas/roupas e checklist de bagagem são 100% gratuitos. O tradutor de cardápios por foto oferece 2 fotos grátis por dia e, após o limite, pode usar 1 minuto do pacote pré-pago.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Preciso criar conta para usar as ferramentas globais?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Não! Todas as páginas públicas funcionam sem cadastro. Quem criar conta grátis pode personalizar quais ferramentas aparecem primeiro no seu painel.",
                  },
                },
              ],
            },
          ],
        }),
      },
    ],
  }),
  component: FerramentasPage,
});

type ToolId = "alergia" | "taxi" | "cambio" | "emergencia" | "tomadas" | "bagagem" | "foto";

const ALL_TOOLS: Array<{ id: ToolId; icon: string; labelPt: string; labelEn: string; badge: string }> = [
  { id: "alergia", icon: "🥜", labelPt: "Cartão Alergia", labelEn: "Allergy Card", badge: "Grátis" },
  { id: "taxi", icon: "🚕", labelPt: "Leve-me (Táxi)", labelEn: "Taxi Address", badge: "Grátis" },
  { id: "cambio", icon: "💳", labelPt: "Câmbio + IOF", labelEn: "FX + Card Fee", badge: "Grátis" },
  { id: "emergencia", icon: "🏥", labelPt: "Emergência", labelEn: "Emergency", badge: "Grátis" },
  { id: "tomadas", icon: "🔌", labelPt: "Tomadas & Medidas", labelEn: "Plugs & Sizes", badge: "Grátis" },
  { id: "bagagem", icon: "✈️", labelPt: "Bagagem & Fuso", labelEn: "Carry-on & Time", badge: "Grátis" },
  { id: "foto", icon: "📸", labelPt: "Foto Cardápio IA", labelEn: "AI Menu Photo", badge: "2/dia grátis" },
];

const TARGET_LANGS = [
  { code: "en-US", label: "🇺🇸 English", prefixTaxi: "Please take me to this address:", allergyHead: "SEVERE FOOD ALLERGY — PLEASE READ:" },
  { code: "es-ES", label: "🇪🇸 Español", prefixTaxi: "Por favor, lléveme a esta dirección:", allergyHead: "ALERGIA ALIMENTARIA — POR FAVOR LEA:" },
  { code: "fr-FR", label: "🇫🇷 Français", prefixTaxi: "S'il vous plaît, emmenez-moi à cette adresse :", allergyHead: "ALLERGIE ALIMENTAIRE — MERCI DE LIRE :" },
  { code: "it-IT", label: "🇮🇹 Italiano", prefixTaxi: "Per favore, mi porti a questo indirizzo:", allergyHead: "ALLERGIA ALIMENTARE — LEGGERE:" },
  { code: "de-DE", label: "🇩🇪 Deutsch", prefixTaxi: "Bitte bringen Sie mich zu dieser Adresse:", allergyHead: "LEBENSMITTELALLERGIE — BITTE LESEN:" },
  { code: "ja-JP", label: "🇯🇵 日本語", prefixTaxi: "この住所までお願いします：", allergyHead: "食物アレルギーがあります（ご確認ください）：" },
  { code: "zh-CN", label: "🇨🇳 中文", prefixTaxi: "请带我去这个地址：", allergyHead: "我有食物过敏，请务必查看：" },
  { code: "pt-BR", label: "🇧🇷 Português", prefixTaxi: "Por favor, leve-me a este endereço:", allergyHead: "ALERGIA ALIMENTAR — POR FAVOR LEIA:" },
];

const ALLERGIES: Array<{ id: string; pt: string; byLang: Record<string, string> }> = [
  {
    id: "peanuts",
    pt: "Amendoim / Castanhas",
    byLang: {
      "en-US": "No peanuts or tree nuts",
      "es-ES": "Sin cacahuetes ni frutos secos",
      "fr-FR": "Sans arachides ni fruits à coque",
      "it-IT": "Senza arachidi o frutta a guscio",
      "de-DE": "Keine Erdnüsse oder Nüsse",
      "ja-JP": "ピーナッツ・ナッツ類は食べられません",
      "zh-CN": "不能吃花生或坚果",
      "pt-BR": "Sem amendoim ou castanhas",
    },
  },
  {
    id: "gluten",
    pt: "Glúten / Trigo",
    byLang: {
      "en-US": "No gluten / wheat (Celiac)",
      "es-ES": "Sin gluten ni trigo",
      "fr-FR": "Sans gluten ni blé",
      "it-IT": "Senza glutine / grano",
      "de-DE": "Kein Gluten / Weizen",
      "ja-JP": "グルテン・小麦は食べられません",
      "zh-CN": "不能吃麸质/小麦",
      "pt-BR": "Sem glúten ou trigo",
    },
  },
  {
    id: "lactose",
    pt: "Leite / Lactose",
    byLang: {
      "en-US": "No milk or dairy (lactose-free)",
      "es-ES": "Sin leche ni lácteos (sin lactosa)",
      "fr-FR": "Sans lait ni produits laitiers",
      "it-IT": "Senza latte o latticini",
      "de-DE": "Keine Milch / Laktose",
      "ja-JP": "乳製品・牛乳は食べられません",
      "zh-CN": "不能吃牛奶或乳制品",
      "pt-BR": "Sem leite ou derivados (lactose)",
    },
  },
  {
    id: "seafood",
    pt: "Camarão / Frutos do Mar",
    byLang: {
      "en-US": "No shellfish or seafood",
      "es-ES": "Sin mariscos ni pescado",
      "fr-FR": "Sans fruits de mer ni crustacés",
      "it-IT": "Senza crostacei o frutti di mare",
      "de-DE": "Keine Meeresfrüchte / Schalentiere",
      "ja-JP": "甲殻類・魚介類は食べられません",
      "zh-CN": "不能吃海鲜或贝类",
      "pt-BR": "Sem camarão ou frutos do mar",
    },
  },
  {
    id: "pork",
    pt: "Sem Carne de Porco",
    byLang: {
      "en-US": "No pork or lard",
      "es-ES": "Sin carne de cerdo",
      "fr-FR": "Sans porc",
      "it-IT": "Senza maiale",
      "de-DE": "Kein Schweinefleisch",
      "ja-JP": "豚肉は食べられません",
      "zh-CN": "不吃猪肉",
      "pt-BR": "Sem carne de porco",
    },
  },
];

const EMERGENCY_COUNTRIES = [
  { country: "🇧🇷 Brasil", police: "190", ambulance: "192", fire: "193", plug: "Tipo N (127V / 220V)" },
  { country: "🇺🇸 EUA / Canadá", police: "911", ambulance: "911", fire: "911", plug: "Tipo A/B (120V)" },
  { country: "🇪🇺 União Europeia (PT/ES/FR/IT/DE)", police: "112", ambulance: "112", fire: "112", plug: "Tipo C/F/E (230V)" },
  { country: "🇬🇧 Reino Unido", police: "999 / 112", ambulance: "999 / 112", fire: "999 / 112", plug: "Tipo G (230V)" },
  { country: "🇯🇵 Japão", police: "110", ambulance: "119", fire: "119", plug: "Tipo A/B (100V)" },
  { country: "🇨🇳 China", police: "110", ambulance: "120", fire: "119", plug: "Tipo A/C/I (220V)" },
  { country: "🇦🇷 Argentina", police: "911", ambulance: "107", fire: "100", plug: "Tipo C/I (220V)" },
  { country: "🇨🇱 Chile", police: "133", ambulance: "131", fire: "132", plug: "Tipo C/L (220V)" },
];

const APPROX_RATES_BRL: Record<string, number> = {
  USD: 5.8,
  EUR: 6.25,
  GBP: 7.35,
  JPY: 0.038,
  ARS: 0.0055,
  CLP: 0.006,
};

const PREFS_KEY = "pagcar.tt.tools.pinned.v1";

function speakNow(text: string, lang: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = 0.96;
  window.speechSynthesis.speak(u);
}

function getOrCreateDeviceId(): string {
  if (typeof window === "undefined") return "ssr";
  try {
    const existing = window.localStorage.getItem("pagcar.tt.device.v1");
    if (existing) return existing;
    const id = `dev_${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem("pagcar.tt.device.v1", id);
    return id;
  } catch {
    return "anon";
  }
}

async function compressImageToBase64(file: File): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Falha ao ler arquivo."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Imagem inválida."));
      img.onload = () => {
        const maxSide = 960;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas indisponível."));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.78);
        const base64 = dataUrl.split(",")[1] ?? "";
        resolve({ base64, mimeType: "image/jpeg" });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function FerramentasPage() {
  const { tx } = useI18n();
  const { authenticated } = useSessionHome();
  const quotaFn = useServerFn(getPhotoQuotaStatus);
  const translatePhotoFn = useServerFn(translatePhotoMenu);
  const translatePhotoPaidFn = useServerFn(translatePhotoMenuPaid);

  const [activeTool, setActiveTool] = useState<ToolId>("alergia");
  const [pinnedTools, setPinnedTools] = useState<ToolId[]>(ALL_TOOLS.map((t) => t.id));
  const [showCustomize, setShowCustomize] = useState(false);

  // Estado Alergia + Táxi
  const [targetLang, setTargetLang] = useState("en-US");
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>(["peanuts"]);
  const [fullscreenCard, setFullscreenCard] = useState<string | null>(null);
  const [taxiAddress, setTaxiAddress] = useState("");

  // Estado Câmbio + IOF
  const [fxAmount, setFxAmount] = useState("100");
  const [fxCurrency, setFxCurrency] = useState("USD");
  const [iofPct, setIofPct] = useState("4.38");

  // Estado Medidas
  const [celsius, setCelsius] = useState("25");
  const [km, setKm] = useState("10");
  const [shoeBr, setShoeBr] = useState("40");

  // Estado Foto IA
  const [deviceId, setDeviceId] = useState("anon");
  const [userId, setUserId] = useState<string | null>(null);
  const [freeRemaining, setFreeRemaining] = useState(2);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoText, setPhotoText] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [needsMinuteConfirm, setNeedsMinuteConfirm] = useState(false);
  const [pendingPhoto, setPendingPhoto] = useState<{ base64: string; mimeType: string } | null>(null); const [photoMode, setPhotoMode] = useState<"translate" | "guide">("translate");

  useEffect(() => {
    const dev = getOrCreateDeviceId();
    setDeviceId(dev);
    void quotaFn({ data: { deviceId: dev } })
      .then((q) => setFreeRemaining(q.freeRemaining))
      .catch(() => undefined);

    void supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id ?? null);
    });

    try {
      const saved = window.localStorage.getItem(PREFS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ToolId[];
        if (Array.isArray(parsed) && parsed.length > 0) setPinnedTools(parsed);
      }
    } catch {
      /* ignore */
    }
  }, [quotaFn]);

  const togglePinTool = (id: ToolId) => {
    setPinnedTools((prev) => {
      const exists = prev.includes(id);
      if (exists && prev.length <= 1) return prev;
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const langObj = TARGET_LANGS.find((l) => l.code === targetLang) ?? TARGET_LANGS[0]!;
  const allergyLines = ALLERGIES.filter((a) => selectedAllergies.includes(a.id)).map(
    (a) => a.byLang[targetLang] ?? a.byLang["en-US"]!,
  );
  const allergyFullText = `${langObj.allergyHead} ${allergyLines.join(". ")}.`;
  const taxiFullText = `${langObj.prefixTaxi} ${taxiAddress.trim() || "Hotel / Airbnb"}`;

  const fxNum = parseFloat(fxAmount.replace(",", ".")) || 0;
  const fxRate = APPROX_RATES_BRL[fxCurrency] ?? 5.8;
  const fxBaseBrl = fxNum * fxRate;
  const fxWithIof = fxBaseBrl * (1 + (parseFloat(iofPct.replace(",", ".")) || 0) / 100);

  const visibleTools = authenticated
    ? ALL_TOOLS.filter((t) => pinnedTools.includes(t.id))
    : ALL_TOOLS;

  const runPhoto = async (payload: { base64: string; mimeType: string }, confirmDebit = false) => {
    setPhotoBusy(true);
    setPhotoError("");
    setPhotoText("");
    try {
      const targetFn = confirmDebit ? translatePhotoPaidFn : translatePhotoFn;
      const res = await targetFn({
        data: {
          imageBase64: payload.base64,
          mimeType: payload.mimeType,
          targetLang, deviceId, mode: photoMode,
        },
      });
      setFreeRemaining(res.freeRemaining);
      if (res.ok) {
        setPhotoText(res.translated);
        setNeedsMinuteConfirm(false);
        setPendingPhoto(null);
      } else {
        setPhotoError(res.error);
        setNeedsMinuteConfirm(Boolean(res.requiresPaidMinute));
        if (res.requiresPaidMinute) setPendingPhoto(payload);
      }
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : "Erro ao processar foto.");
    } finally {
      setPhotoBusy(false);
    }
  };

  const handlePhotoSelect = async (file: File | null) => {
    if (!file) return;
    try {
      const compressed = await compressImageToBase64(file);
      await runPhoto(compressed, false);
    } catch {
      setPhotoError("Não foi possível ler a imagem selecionada.");
    }
  };

  return (
    <SitePage>
      <div className="mx-auto max-w-5xl px-5 py-10 space-y-6">
        {/* Cabeçalho limpo + CTA de Personalização */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
              🌍 {tx("Utilitários Globais Grátis", "Free Global Traveler Tools")}
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              {tx("Ferramentas simples para quem viaja ou recebe turistas", "Simple tools for travelers & hosts worldwide")}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {tx(
                "Tudo aberto e gratuito sem cadastro — com atalho direto para a tradução por voz em 27 idiomas via QR Code.",
                "Free and open with no sign-up — paired with TouristTalk 27-language live QR Code translation.",
              )}
            </p>
          </div>

          {authenticated ? (
            <button
              type="button"
              onClick={() => setShowCustomize((v) => !v)}
              className="btn-base btn-secondary shrink-0 text-xs"
            >
              🎛️ {showCustomize ? "Fechar personalização" : "Personalizar minhas ferramentas"}
            </button>
          ) : (
            <Link
              to="/auth"
              className="btn-base btn-secondary shrink-0 border-primary/40 text-xs text-primary"
            >
              ✨ {tx("Quer personalizar? Crie seu cadastro grátis", "Want to customize? Create your free account")}
            </Link>
          )}
        </div>

        {/* Barra de personalização (para usuários logados) */}
        {authenticated && showCustomize ? (
          <div className="card-soft p-4 space-y-2">
            <p className="text-xs font-bold text-foreground">
              Escolha quais ferramentas aparecem na sua barra rápida:
            </p>
            <div className="flex flex-wrap gap-2">
              {ALL_TOOLS.map((t) => {
                const active = pinnedTools.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => togglePinTool(t.id)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                      active
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-muted-foreground"
                    }`}
                  >
                    {active ? "✓ " : ""}
                    {t.icon} {t.labelPt}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Navegação de 1 toque */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {visibleTools.map((tool) => {
            const active = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => setActiveTool(tool.id)}
                className={`flex flex-col items-center gap-1 rounded-2xl border p-3 text-center transition ${
                  active
                    ? "border-primary bg-primary/10 text-foreground shadow-sm"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                <span className="text-2xl">{tool.icon}</span>
                <span className="text-xs font-bold leading-tight">{tx(tool.labelPt, tool.labelEn)}</span>
                <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium">{tool.badge}</span>
              </button>
            );
          })}
        </div>

        {/* Seletor de idioma alvo (usado em Alergia, Táxi e Foto IA) */}
        {(activeTool === "alergia" || activeTool === "taxi" || activeTool === "foto") && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-muted-foreground">Idioma de destino:</span>
            {TARGET_LANGS.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setTargetLang(l.code)}
                className={`rounded-full border px-3 py-1 font-semibold ${
                  targetLang === l.code
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:bg-muted"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        )}

        {/* ÁREA ATIVA DA FERRAMENTA */}
        <div className="card-soft p-6 space-y-4">
          {activeTool === "alergia" && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold">🥜 Cartão de Alergia Alimentar (Tela Cheia + Áudio)</h2>
              <div className="flex flex-wrap gap-2">
                {ALLERGIES.map((a) => {
                  const on = selectedAllergies.includes(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() =>
                        setSelectedAllergies((prev) =>
                          prev.includes(a.id) ? prev.filter((x) => x !== a.id) : [...prev, a.id],
                        )
                      }
                      className={`rounded-xl border px-3 py-2 text-xs font-bold ${
                        on ? "border-destructive bg-destructive/10 text-destructive" : "border-border bg-background"
                      }`}
                    >
                      {on ? "✓ " : ""}
                      {a.pt}
                    </button>
                  );
                })}
              </div>
              <div className="rounded-2xl border-2 border-destructive/40 bg-destructive/5 p-5 space-y-2">
                <p className="text-xs font-bold uppercase text-destructive">{langObj.allergyHead}</p>
                <p className="text-lg font-extrabold text-foreground">
                  {allergyLines.length ? allergyLines.join(" · ") : "Selecione ao menos uma restrição acima."}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => speakNow(allergyFullText, targetLang)}
                    className="btn-base btn-primary text-xs"
                  >
                    🔊 Ouvir em voz alta
                  </button>
                  <button
                    type="button"
                    onClick={() => setFullscreenCard(allergyFullText)}
                    className="btn-base btn-secondary text-xs"
                  >
                    📱 Mostrar em Tela Cheia ao garçom
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTool === "taxi" && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold">🚕 Cartão "Leve-me a este endereço" (Táxi / Motorista)</h2>
              <input
                type="text"
                value={taxiAddress}
                onChange={(e) => setTaxiAddress(e.target.value)}
                placeholder="Cole aqui o endereço do seu hotel, Airbnb ou ponto turístico..."
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm"
              />
              <div className="rounded-2xl border-2 border-primary/40 bg-primary/5 p-5 space-y-2">
                <p className="text-xs font-bold text-primary">{langObj.prefixTaxi}</p>
                <p className="text-xl font-extrabold text-foreground">
                  {taxiAddress.trim() || "Hotel / Airbnb (digite acima)"}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => speakNow(taxiFullText, targetLang)}
                    className="btn-base btn-primary text-xs"
                  >
                    🔊 Falar para o motorista
                  </button>
                  <button
                    type="button"
                    onClick={() => setFullscreenCard(taxiFullText)}
                    className="btn-base btn-secondary text-xs"
                  >
                    📱 Tela Cheia
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTool === "cambio" && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold">💳 Quanto custa de verdade? (Câmbio + IOF / Cartão)</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="grid gap-1 text-xs font-semibold">
                  Valor na moeda estrangeira
                  <input
                    type="number"
                    value={fxAmount}
                    onChange={(e) => setFxAmount(e.target.value)}
                    className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold">
                  Moeda
                  <select
                    value={fxCurrency}
                    onChange={(e) => setFxCurrency(e.target.value)}
                    className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
                  >
                    {Object.keys(APPROX_RATES_BRL).map((c) => (
                      <option key={c} value={c}>
                        {c} (~R$ {APPROX_RATES_BRL[c]})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1 text-xs font-semibold">
                  IOF / Taxa do Cartão (%)
                  <input
                    type="number"
                    step="0.1"
                    value={iofPct}
                    onChange={(e) => setIofPct(e.target.value)}
                    className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
                  />
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="text-xs text-muted-foreground">Sem taxa extra (referência comercial)</p>
                  <p className="text-2xl font-extrabold text-foreground">
                    {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(fxBaseBrl)}
                  </p>
                </div>
                <div className="rounded-xl border border-primary/40 bg-primary/5 p-4">
                  <p className="text-xs text-primary font-semibold">Com IOF/Taxa de cartão ({iofPct}%)</p>
                  <p className="text-2xl font-extrabold text-primary">
                    {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(fxWithIof)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTool === "emergencia" && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold">🏥 Números de Emergência no Mundo (Offline)</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border text-muted-foreground">
                    <tr>
                      <th className="py-2 pr-3">País / Região</th>
                      <th className="py-2 pr-3">Polícia</th>
                      <th className="py-2 pr-3">Ambulância</th>
                      <th className="py-2 pr-3">Bombeiros</th>
                      <th className="py-2">Tomada / Voltagem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {EMERGENCY_COUNTRIES.map((e) => (
                      <tr key={e.country}>
                        <td className="py-2 pr-3 font-bold text-foreground">{e.country}</td>
                        <td className="py-2 pr-3 font-mono font-bold text-destructive">{e.police}</td>
                        <td className="py-2 pr-3 font-mono font-bold text-primary">{e.ambulance}</td>
                        <td className="py-2 pr-3 font-mono">{e.fire}</td>
                        <td className="py-2 text-muted-foreground">{e.plug}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTool === "tomadas" && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold">🔌 Medidas, Temperatura e Calçados (BR ↔ US ↔ EU)</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-border bg-background p-4 space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Temperatura (°C → °F)</label>
                  <input
                    type="number"
                    value={celsius}
                    onChange={(e) => setCelsius(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-1.5 text-sm"
                  />
                  <p className="text-lg font-extrabold text-primary">
                    {((Number(celsius) || 0) * 1.8 + 32).toFixed(1)} °F
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-background p-4 space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Distância (km → milhas)</label>
                  <input
                    type="number"
                    value={km}
                    onChange={(e) => setKm(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-1.5 text-sm"
                  />
                  <p className="text-lg font-extrabold text-primary">
                    {((Number(km) || 0) * 0.621371).toFixed(2)} mi
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-background p-4 space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Calçado Brasil (BR)</label>
                  <input
                    type="number"
                    value={shoeBr}
                    onChange={(e) => setShoeBr(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-1.5 text-sm"
                  />
                  <p className="text-sm font-bold text-primary">
                    EU {(Number(shoeBr) || 40) + 2} · US ~{Math.max(4, (Number(shoeBr) || 40) - 31.5)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTool === "bagagem" && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold">✈️ Checklist Rápido de Bagagem de Mão & Fuso</h2>
              <ul className="grid gap-2 sm:grid-cols-2 text-xs text-foreground">
                <li className="rounded-xl border border-border bg-background p-3">💧 <strong>Líquidos:</strong> frascos de até 100 ml dentro de saco transparente de 1 litro.</li>
                <li className="rounded-xl border border-border bg-background p-3">🔋 <strong>Powerbank / Baterias:</strong> SEMPRE na bagagem de mão (nunca despachar).</li>
                <li className="rounded-xl border border-border bg-background p-3">🛂 <strong>Passaporte:</strong> muitos países exigem validade mínima de 6 meses após a volta.</li>
                <li className="rounded-xl border border-border bg-background p-3">💊 <strong>Remédios:</strong> leve na embalagem original com receita em inglês se controlado.</li>
              </ul>
              <p className="text-xs text-muted-foreground">
                Hora atual no seu dispositivo:{" "}
                <strong className="text-foreground">{new Date().toLocaleTimeString("pt-BR")}</strong> · UTC:{" "}
                <strong className="text-foreground">{new Date().toUTCString().slice(17, 25)}</strong>
              </p>
            </div>
          )}

          {activeTool === "foto" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold">📸 Tradutor de Cardápios e Placas por Foto (IA)</h2>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                  {freeRemaining > 0
                    ? `🎁 Restam ${freeRemaining} de 2 fotos grátis hoje`
                    : "⏱️ Cota grátis de hoje usada (1 foto = 1 min do saldo)"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Tire foto de um cardápio, placa, horário de trem, regra de parque (ex.: Disney) ou obra de museu. Você tem <strong>2 fotos grátis por dia</strong>;
                depois disso, avisamos antes e você pode continuar usando <strong>1 minuto do seu pacote</strong>.
              </p>

              <div className="flex flex-wrap gap-2"><button type="button" onClick={() => setPhotoMode("translate")} className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${photoMode === "translate" ? "border-primary bg-primary/10 text-primary" : "border-border bg-background text-muted-foreground"}`}>📋 Traduzir Texto / Cardápio</button><button type="button" onClick={() => setPhotoMode("guide")} className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${photoMode === "guide" ? "border-primary bg-primary/10 text-primary" : "border-border bg-background text-muted-foreground"}`}>🏛️ Explicar como Guia + Ouvir no Fone</button></div><label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground hover:opacity-90">
                <span>{photoBusy ? "Traduzindo foto..." : "📷 Tirar foto ou escolher da galeria"}</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  disabled={photoBusy}
                  className="hidden"
                  onChange={(e) => void handlePhotoSelect(e.target.files?.[0] ?? null)}
                />
              </label>

              {photoError ? (
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs space-y-2">
                  <p className="font-semibold text-foreground">⚠️ {photoError}</p>
                  {needsMinuteConfirm && pendingPhoto && authenticated ? (
                    <button
                      type="button"
                      disabled={photoBusy}
                      onClick={() => void runPhoto(pendingPhoto, true)}
                      className="btn-base btn-primary text-xs"
                    >
                      ✅ Confirmar uso de 1 minuto do meu saldo e traduzir
                    </button>
                  ) : needsMinuteConfirm && !authenticated ? (
                    <div className="flex flex-wrap gap-2">
                      <Link to="/auth" className="btn-base btn-primary text-xs">
                        Criar conta grátis / Entrar
                      </Link>
                      <Link to="/pricing" className="btn-base btn-secondary text-xs">
                        Ver pacotes de minutos
                      </Link>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {photoText ? (
                <div className="rounded-2xl border border-primary/30 bg-background p-4 text-sm whitespace-pre-line leading-relaxed space-y-3"><div className="flex items-center justify-between gap-2"><span className="text-xs font-bold text-primary">{photoMode === "guide" ? "🏛️ Explicação do Guia Visual" : "📋 Tradução"}</span><button type="button" onClick={() => speakNow(photoText, targetLang)} className="rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary hover:bg-primary/20">🔊 Ouvir no fone</button></div><div>{photoText}</div></div>
              ) : null}
            </div>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2"><Link to="/switch" className="rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 to-emerald-500/10 p-5 hover:border-primary/60 transition space-y-1.5"><span className="inline-flex items-center rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-bold text-primary">NOVO · 1 microfone → N fones</span><h3 className="text-base font-extrabold text-foreground">📡 Sala Switch (Família, Ônibus Turístico e Congressos)</h3><p className="text-xs text-muted-foreground">1 único celular capta o guia e divide o áudio traduzido via QR Code para esposa, filhos ou plateia ouvirem grátis nos próprios fones em até 27 idiomas.</p><span className="inline-block pt-1 text-xs font-bold text-primary">Abrir Sala Switch 1→N →</span></Link><a href="/switch?preset=airport" className="rounded-2xl border border-border bg-card p-5 hover:border-primary/40 transition space-y-1.5"><span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-bold text-foreground">✈️ Aeroportos, Trens & Metrôs</span><h3 className="text-base font-extrabold text-foreground">🔊 O que anunciaram no alto-falante?</h3><p className="text-xs text-muted-foreground">Ative o modo escuta contínua com tela sempre acesa para entender avisos de portão, atrasos ou próxima estação direto no fone — e ainda compartilhar com quem viaja com você.</p><span className="inline-block pt-1 text-xs font-bold text-primary">Abrir modo Alto-falante →</span></a></div>{/* CTA PRINCIPAL ESTRATÉGICO — SEMPRE PUXANDO PARA A TRADUÇÃO POR QR CODE */}
        <div className="rounded-2xl border border-primary/30 bg-primary/5 p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              🚀 Produto Principal · TouristTalk
            </p>
            <h3 className="text-lg font-extrabold text-foreground">
              Precisa conversar por voz em 27 idiomas sem instalar app?
            </h3>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Conheça a tradução em tempo real por QR Code para hotéis, hostels, Airbnb, quiosques e restaurantes — 100% grátis para o turista.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link to="/demo" className="btn-base btn-primary text-xs">
              Testar Tradução QR Grátis →
            </Link>
            <Link to="/auth" className="btn-base btn-secondary text-xs">
              Criar conta grátis e personalizar
            </Link>
          </div>
        </div>
      </div>

      {/* MODAL TELA CHEIA (ALERGIA / TÁXI) */}
      {fullscreenCard ? (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 p-6 text-center text-white"
          onClick={() => setFullscreenCard(null)}
        >
          <p className="max-w-3xl text-3xl font-extrabold leading-snug sm:text-5xl">{fullscreenCard}</p>
          <button
            type="button"
            onClick={() => setFullscreenCard(null)}
            className="mt-8 rounded-full bg-white px-6 py-2.5 text-sm font-bold text-slate-950"
          >
            Fechar tela cheia
          </button>
        </div>
      ) : null}

      <TouristMicroFeedback surface="ferramentas" />
    </SitePage>
  );
}
