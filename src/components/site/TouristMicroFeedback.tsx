import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useI18n, type SiteLocale } from "@/lib/i18n";
import { submitPublicFeedback } from "@/lib/interlocutor.functions";

type ReasonKey = "how_to_use" | "trust_payment" | "audio_bug" | "price_timing";

const DISMISS_KEY = "pagcar.touristtalk.feedback.v1";

interface FeedbackCopy {
  pill: string;
  pillDone: string;
  question: string;
  thanks: string;
  notePlaceholder: string;
  noteSent: string;
  options: Array<{ id: ReasonKey; emoji: string; label: string; response: string }>;
}

function getFeedbackCopy(locale: SiteLocale): FeedbackCopy {
  if (locale === "pt-BR") {
    return {
      pill: "💬 Dúvida ou sugestão?",
      pillDone: "💬 Enviar sugestão",
      question: "O que impediu você de ativar o TouristTalk hoje?",
      thanks: "Obrigado por nos ajudar!",
      notePlaceholder: "Quer contar em 1 frase? (opcional)",
      noteSent: "✅ Comentário enviado! Obrigado.",
      options: [
        {
          id: "how_to_use",
          emoji: "🧩",
          label: "Não entendi como usar no meu negócio",
          response: "É super simples: 1) Crie seu QR Code grátis → 2) Coloque no balcão/quarto/mesa → 3) O turista aponta a câmera e vocês conversam em 27 idiomas.",
        },
        {
          id: "trust_payment",
          emoji: "🛡️",
          label: "Fiquei em dúvida se é confiável pagar",
          response: "Os pagamentos são processados via Stripe oficial ou Pix Efí, sem assinatura e sem cobrança recorrente. Fazemos parte do ecossistema PagCar / ID Guardian.",
        },
        {
          id: "audio_bug",
          emoji: "🎙️",
          label: "Tradução ou áudio falhou no celular",
          response: "Obrigado por avisar! Registramos seu aparelho para corrigir rapidamente. Dica: verifique se a permissão de microfone do navegador está liberada.",
        },
        {
          id: "price_timing",
          emoji: "⏱️",
          label: "Preço / ainda não preciso agora",
          response: "Sem problema! Você pode testar a demonstração grátis quando quiser — e nossos pacotes pré-pagos não têm mensalidade fixa.",
        },
      ],
    };
  }
  if (locale === "es") {
    return {
      pill: "💬 ¿Duda o sugerencia?",
      pillDone: "💬 Enviar sugerencia",
      question: "¿Qué te impidió activar TouristTalk hoy?",
      thanks: "¡Gracias por ayudarnos!",
      notePlaceholder: "¿Quieres contarnos en 1 frase? (opcional)",
      noteSent: "✅ ¡Comentario registrado! Gracias.",
      options: [
        {
          id: "how_to_use",
          emoji: "🧩",
          label: "No entendí cómo usarlo en mi negocio",
          response: "Muy fácil: 1) Crea tu QR gratis → 2) Colócalo en recepción/mesa/habitación → 3) El turista escanea y hablan en 27 idiomas.",
        },
        {
          id: "trust_payment",
          emoji: "🛡️",
          label: "Tenía dudas sobre la seguridad del pago",
          response: "Pagos procesados por Stripe oficial, pago único sin suscripción. Parte del ecosistema PagCar / ID Guardian.",
        },
        {
          id: "audio_bug",
          emoji: "🎙️",
          label: "El audio o traducción falló en mi móvil",
          response: "¡Gracias por avisar! Registramos tu dispositivo para revisarlo. Verifica el permiso de micrófono en tu navegador.",
        },
        {
          id: "price_timing",
          emoji: "⏱️",
          label: "Precio / aún no lo necesito",
          response: "¡Sin problema! Puedes probar la demo gratuita cuando quieras — sin cuotas mensuales.",
        },
      ],
    };
  }
  return {
    pill: "💬 Question or feedback?",
    pillDone: "💬 Send feedback",
    question: "What stopped you from activating TouristTalk today?",
    thanks: "Thank you for helping us!",
    notePlaceholder: "Want to share in 1 sentence? (optional)",
    noteSent: "✅ Feedback recorded! Thank you.",
    options: [
      {
        id: "how_to_use",
        emoji: "🧩",
        label: "Not sure how to use it in my business",
        response: "Super simple: 1) Create your free QR Code → 2) Place it at front desk/room/table → 3) Guests scan and talk across 27 languages.",
      },
      {
        id: "trust_payment",
        emoji: "🛡️",
        label: "Unsure about payment trust / security",
        response: "Payments are processed via official Stripe — one-time prepaid minutes with no subscription, backed by PagCar / ID Guardian.",
      },
      {
        id: "audio_bug",
        emoji: "🎙️",
        label: "Translation or audio didn't work well",
        response: "Thank you for flagging! We logged your browser info to fix it quickly. Tip: check that microphone permission is allowed.",
      },
      {
        id: "price_timing",
        emoji: "⏱️",
        label: "Pricing / just exploring for now",
        response: "No worries! Feel free to try our free live demo anytime — prepaid minute packs have zero monthly fees.",
      },
    ],
  };
}

export function TouristMicroFeedback({ surface = "home" }: { surface?: string }) {
  const { locale } = useI18n();
  const copy = getFeedbackCopy(locale);
  const sendFb = useServerFn(submitPublicFeedback);

  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<ReasonKey | null>(null);
  const [note, setNote] = useState("");
  const [noteSent, setNoteSent] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (window.localStorage.getItem(DISMISS_KEY)) setDone(true);
    } catch {
      /* ignore */
    }
  }, []);

  const handleSelect = (reason: ReasonKey) => {
    setSelected(reason);
    void sendFb({
      data: {
        reason,
        locale,
        surface,
        userAgent: typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 140) : "",
      },
    }).catch(() => undefined);
    try {
      window.localStorage.setItem(DISMISS_KEY, reason);
      setDone(true);
    } catch {
      /* ignore */
    }
  };

  const handleNote = () => {
    const clean = note.trim().slice(0, 280);
    if (!clean || !selected) return;
    void sendFb({
      data: {
        reason: selected,
        note: clean,
        locale,
        surface,
      },
    }).catch(() => undefined);
    setNoteSent(true);
    setNote("");
  };

  if (!open) { const fullLabel = done ? copy.pillDone : copy.pill; const textOnly = fullLabel.replace(/^💬\s*/, "");
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={fullLabel} title={fullLabel} className="fixed bottom-4 left-4 z-30 inline-flex items-center gap-1.5 rounded-full border border-border bg-card/95 px-3 py-2 text-xs font-semibold text-foreground shadow-lg backdrop-blur hover:border-primary/50 hover:text-primary transition sm:px-3.5"
      >
        <span aria-hidden="true">💬</span><span className="hidden sm:inline">{textOnly}</span>
      </button>
    );
  }

  const chosen = copy.options.find((o) => o.id === selected);

  return (
    <div className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-sm rounded-2xl border border-primary/35 bg-card/95 p-4 shadow-2xl backdrop-blur sm:left-4 sm:right-auto sm:mx-0">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-bold text-foreground">
          {selected ? copy.thanks : copy.question}
        </p>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="rounded-lg px-1.5 py-0.5 text-xs text-muted-foreground hover:bg-muted"
        >
          ✕
        </button>
      </div>

      {!selected ? (
        <div className="mt-3 grid gap-1.5">
          {copy.options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelect(opt.id)}
              className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-left text-xs font-medium text-foreground hover:border-primary/50 hover:bg-primary/5 transition"
            >
              <span>{opt.emoji}</span>
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-3 space-y-2.5 text-xs">
          {chosen && (
            <p className="rounded-xl border border-primary/25 bg-primary/5 p-3 leading-relaxed text-foreground">
              {chosen.response}
            </p>
          )}
          {!noteSent ? (
            <div className="flex gap-1.5">
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={280}
                placeholder={copy.notePlaceholder}
                className="flex-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-primary"
              />
              <button
                type="button"
                disabled={!note.trim()}
                onClick={handleNote}
                className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-40"
              >
                →
              </button>
            </div>
          ) : (
            <p className="text-[11px] font-semibold text-primary">{copy.noteSent}</p>
          )}
        </div>
      )}
    </div>
  );
}
