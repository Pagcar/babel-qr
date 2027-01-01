import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useI18n, type SiteLocale } from "@/lib/i18n";
import { logIntentGuideEvent } from "@/lib/intent-guide.functions";
import { saveConciergeState } from "@/lib/concierge-journey";

interface IntentOutcome {
  id: string;
  profile: "tourist" | "business";
  icon: string;
  title: string;
  reply: string;
  href: string;
  cta: string;
}

const SPEECH_LANG: Record<SiteLocale, string> = {
  "pt-BR": "pt-BR",
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  it: "it-IT",
  de: "de-DE",
  zh: "zh-CN",
  ja: "ja-JP",
};

function getIntents(locale: SiteLocale): IntentOutcome[] {
  const isPt = locale === "pt-BR";
  const isEs = locale === "es";

  return [
    {
      id: "demo_qr",
      profile: "tourist",
      icon: "🗣️",
      title: isPt
        ? "Conversar agora em 27 idiomas"
        : isEs
          ? "Hablar ahora en 27 idiomas"
          : "Talk live in 27 languages",
      reply: isPt
        ? "Perfeito! Você pode testar uma conversa traduzida ao vivo agora mesmo, sem cadastro e sem instalar aplicativo."
        : isEs
          ? "¡Perfecto! Puedes probar una conversación traducida en vivo ahora mismo, sin registro ni app."
          : "Great! You can try a live translated conversation right now — no sign-up and no app required.",
      href: "/demo",
      cta: isPt ? "Abrir teste grátis ao vivo →" : isEs ? "Abrir prueba gratis →" : "Open free live demo →",
    },
    {
      id: "switch_group",
      profile: "tourist",
      icon: "📡",
      title: isPt
        ? "Ouvir guia / ônibus / palestra no fone"
        : isEs
          ? "Escuchar guía / bus / evento en auriculares"
          : "Listen to a tour guide / bus / event",
      reply: isPt
        ? "A Sala Switch 1→N foi feita para isso: 1 celular capta o guia ou alto-falante e toda a família ou grupo ouve grátis no próprio fone."
        : isEs
          ? "La Sala Switch 1→N es ideal: 1 móvil capta al guía y tu familia o grupo escucha gratis en sus auriculares."
          : "Switch Room 1→N is built for that: 1 phone captures the guide and your family or group listens free in their own headphones.",
      href: "/switch",
      cta: isPt ? "Abrir Sala Switch 1→N →" : isEs ? "Abrir Sala Switch →" : "Open Switch Room →",
    },
    {
      id: "tools_menu_allergy",
      profile: "tourist",
      icon: "📸",
      title: isPt
        ? "Ler cardápio por foto, alergia ou táxi"
        : isEs
          ? "Leer menú por foto, alergia o taxi"
          : "Scan menu by photo, allergy or taxi card",
      reply: isPt
        ? "Temos ferramentas grátis em 1 toque: cartão de alergia em tela cheia, cartão para táxi, câmbio, emergência e tradutor/guia visual por foto."
        : isEs
          ? "Tenemos herramientas gratis en 1 toque: tarjeta de alergias, taxi, cambio, emergencias y traductor de menús por foto."
          : "We have free 1-tap traveler tools: full-screen allergy card, taxi card, exchange calculator, emergency kit and photo menu translator.",
      href: "/ferramentas",
      cta: isPt ? "Abrir Ferramentas Grátis →" : isEs ? "Abrir Herramientas →" : "Open Free Tools →",
    },
    {
      id: "business_host",
      profile: "business",
      icon: "🏨",
      title: isPt
        ? "Tenho negócio (Hotel, Airbnb, Quiosque, Loja)"
        : isEs
          ? "Tengo negocio (Hotel, Airbnb, Quiosco, Tienda)"
          : "I own a business (Hotel, Airbnb, Kiosk, Shop)",
      reply: isPt
        ? "Você cria seu QR Code em minutos, sem mensalidade — paga apenas pacotes de minutos pré-pagos e atende turistas de 27 idiomas presencialmente ou à distância."
        : isEs
          ? "Creas tu QR en minutos, sin mensualidades — solo paquetes prepago de minutos para atender turistas en 27 idiomas."
          : "Create your QR Code in minutes with no monthly fee — prepaid minute packs only to serve travelers in 27 languages on-site or remotely.",
      href: "/pricing",
      cta: isPt ? "Ver pacotes pré-pagos →" : isEs ? "Ver planes prepago →" : "See prepaid packs →",
    },
  ];
}

function classifyFreeSpeech(text: string, intents: IntentOutcome[]): IntentOutcome {
  const q = text.toLowerCase();
  if (/(onibus|ônibus|guia|familia|família|palestra|congresso|feira|fone|aeroporto|alto.?falante|switch|bus|tour|conference|airport|headphone)/.test(q)) {
    return intents[1]!;
  }
  if (/(cardapio|cardápio|menu|foto|placa|alergia|amendoim|taxi|táxi|cambio|câmbio|emergencia|emergência|tomada|bagagem|museu|disney|photo|allergy|exchange)/.test(q)) {
    return intents[2]!;
  }
  if (/(hotel|hostel|airbnb|pousada|quiosque|loja|restaurante|comercio|comércio|negocio|negócio|hospede|hóspede|preco|preço|plano|business|host|pricing|shop)/.test(q)) {
    return intents[3]!;
  }
  return intents[0]!;
}

function speakGuide(text: string, locale: SiteLocale) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = SPEECH_LANG[locale] ?? "pt-BR";
    u.rate = 1.0;
    window.speechSynthesis.speak(u);
  } catch {
    // ignore
  }
}

export function IntentGuideAssistant({ surface = "home_hub" }: { surface?: string }) {
  const { locale } = useI18n();
  const logEvent = useServerFn(logIntentGuideEvent);
  const intents = getIntents(locale);
  const isPt = locale === "pt-BR";
  const isEs = locale === "es";

  const [selected, setSelected] = useState<IntentOutcome | null>(null);
  const [heardText, setHeardText] = useState("");
  const [typedText, setTypedText] = useState("");
  const [showTextBox, setShowTextBox] = useState(false);
  const [listening, setListening] = useState(false);
  const [micStatus, setMicStatus] = useState("");
  const [voiceReplyOn, setVoiceReplyOn] = useState(true);
  const recRef = useRef<{ stop?: () => void } | null>(null);

  const pickIntent = (item: IntentOutcome, mode: "button" | "voice") => {
    setSelected(item);
    saveConciergeState({ profile: item.profile, minimized: false });
    if (voiceReplyOn) speakGuide(item.reply, locale);
    void logEvent({ data: { mode, intentId: item.id, locale, surface, clicked: false } }).catch(() => undefined);
  };

  const handleVoiceTap = async () => {
    if (typeof window === "undefined") return;
    if (listening && recRef.current) {
      try {
        recRef.current.stop?.();
      } catch {
        // ignore
      }
      setListening(false);
      setMicStatus("");
      return;
    }

    const SR =
      (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any })
        .SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;

    if (!SR) {
      setMicStatus(
        isPt
          ? "Este navegador não suporta ditado por voz direto — digite abaixo ou toque em um botão."
          : "Voice dictation is not supported in this browser — type below or tap a button.",
      );
      setShowTextBox(true);
      return;
    }

    setMicStatus(isPt ? "Solicitando microfone..." : "Requesting microphone...");
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
      } catch {
        setMicStatus(
          isPt
            ? "Permissão de microfone bloqueada no navegador. Libere o microfone ou digite abaixo:"
            : "Microphone permission blocked. Allow mic access or type below:",
        );
        setShowTextBox(true);
        return;
      }
    }

    try {
      const rec = new SR();
      recRef.current = rec;
      rec.lang = SPEECH_LANG[locale] ?? "pt-BR";
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      setListening(true);
      setMicStatus(isPt ? "🎙️ Ouvindo... pode falar o que precisa." : "🎙️ Listening...");

      let finalTranscript = "";
      rec.onresult = (event: {
        results?: ArrayLike<{ isFinal?: boolean; 0?: { transcript?: string } }>;
      }) => {
        const results = event.results;
        if (!results) return;
        let interim = "";
        for (let i = 0; i < results.length; i++) {
          const r = results[i];
          const txt = String(r?.[0]?.transcript ?? "").trim();
          if (r?.isFinal) finalTranscript = `${finalTranscript} ${txt}`.trim();
          else interim = txt;
        }
        const preview = finalTranscript || interim;
        if (preview) setHeardText(preview);
        if (finalTranscript) {
          setListening(false);
          setMicStatus("");
          pickIntent(classifyFreeSpeech(finalTranscript, intents), "voice");
        }
      };
      rec.onerror = () => {
        setListening(false);
        setMicStatus(
          isPt
            ? "Não foi possível captar áudio agora. Digite abaixo ou toque em um botão:"
            : "Could not capture audio right now. Type below or tap a button:",
        );
        setShowTextBox(true);
      };
      rec.onend = () => {
        setListening(false);
        if (!finalTranscript) {
          setMicStatus((prev) => (prev.startsWith("🎙️") ? "" : prev));
        }
      };
      rec.start();
    } catch {
      setListening(false);
      setShowTextBox(true);
    }
  };

  const handleTypedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = typedText.trim();
    if (!clean) return;
    setHeardText(clean);
    setMicStatus("");
    pickIntent(classifyFreeSpeech(clean, intents), "voice");
    setTypedText("");
  };

  return (
    <div className="mb-6 rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card to-emerald-500/5 p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            {isPt ? "🧭 Assistente Guiado · Sem precisar aprender menus" : isEs ? "🧭 Asistente Guiado" : "🧭 Guided Intent Assistant"}
          </p>
          <h3 className="text-base font-extrabold text-foreground sm:text-lg">
            {isPt
              ? "O que você precisa fazer agora? Toque ou fale no microfone"
              : isEs
                ? "¿Qué necesitas hacer ahora? Toca o habla al micrófono"
                : "What do you need right now? Tap a button or speak"}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowTextBox((v) => !v)}
            className="rounded-full border border-border bg-background px-3 py-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
          >
            ⌨️ {isPt ? "Digitar" : isEs ? "Escribir" : "Type"}
          </button>
          <button
            type="button"
            onClick={() => setVoiceReplyOn((v) => !v)}
            className="rounded-full border border-border bg-background px-3 py-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
          >
            {voiceReplyOn ? "🔊 Áudio guia: ON" : "🔇 Áudio guia: OFF"}
          </button>
        </div>
      </div>

      {/* Botão de Microfone estilo WhatsApp + 4 botões grandes de 1 toque */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void handleVoiceTap()}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
            listening
              ? "bg-destructive text-destructive-foreground animate-pulse"
              : "bg-primary text-primary-foreground hover:opacity-90"
          }`}
        >
          <span>{listening ? "⏹️" : "🎙️"}</span>
          <span>
            {listening
              ? isPt
                ? "Ouvindo... clique para parar"
                : "Listening..."
              : isPt
                ? "Falar o que preciso"
                : isEs
                  ? "Hablar lo que necesito"
                  : "Speak what I need"}
          </span>
        </button>

        {intents.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setHeardText("");
              setMicStatus("");
              pickIntent(item, "button");
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
              selected?.id === item.id
                ? "border-primary bg-primary/15 text-foreground"
                : "border-border bg-background text-foreground/90 hover:border-primary/40"
            }`}
          >
            <span>{item.icon}</span>
            <span>{item.title}</span>
          </button>
        ))}
      </div>

      {micStatus && (
        <p className="rounded-xl border border-primary/25 bg-background/80 px-3 py-2 text-xs text-foreground">
          {micStatus}
        </p>
      )}

      {showTextBox && (
        <form onSubmit={handleTypedSubmit} className="flex gap-2">
          <input
            type="text"
            value={typedText}
            onChange={(e) => setTypedText(e.target.value)}
            placeholder={
              isPt
                ? 'Digite o que precisa (ex.: "Tenho um Airbnb" ou "Quero ouvir o guia no ônibus")...'
                : "Type what you need..."
            }
            className="flex-1 rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-primary"
          />
          <button
            type="submit"
            className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:opacity-90"
          >
            {isPt ? "Me guiar →" : "Guide me →"}
          </button>
        </form>
      )}

      {selected && (
        <div className="rounded-xl border border-primary/25 bg-background p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            {heardText && (
              <p className="text-[11px] font-semibold text-primary">
                🎙️ &ldquo;{heardText}&rdquo;
              </p>
            )}
            <p className="text-xs sm:text-sm text-foreground leading-relaxed">{selected.reply}</p>
          </div>
          <Link
            to={selected.href as any}
            onClick={() => {
              void logEvent({
                data: {
                  mode: heardText ? "voice" : "button",
                  intentId: selected.id,
                  locale,
                  surface,
                  clicked: true,
                },
              }).catch(() => undefined);
            }}
            className="btn-base btn-primary !min-h-0 h-10 shrink-0 px-4 text-xs font-bold inline-flex items-center justify-center"
          >
            {selected.cta}
          </Link>
        </div>
      )}
    </div>
  );
}
