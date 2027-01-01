import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useI18n, type SiteLocale } from "@/lib/i18n";
import {
  DEFAULT_CONCIERGE_STATE,
  loadConciergeState,
  saveConciergeState,
  subscribeConciergeState,
  type ConciergeProfile,
  type ConciergeState,
} from "@/lib/concierge-journey";
import { logIntentGuideEvent } from "@/lib/intent-guide.functions";

interface ConciergePrompt {
  badge: string;
  message: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel?: string;
  secondaryHref?: string;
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

function speakConcierge(text: string, locale: SiteLocale) {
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

function getContextualPrompt(
  pathname: string,
  profile: ConciergeProfile,
  locale: SiteLocale,
): ConciergePrompt {
  const isPt = locale === "pt-BR";
  const isEs = locale === "es";

  if (pathname.startsWith("/ferramentas")) {
    if (profile === "business") {
      return {
        badge: isPt ? "Concierge · Negócio" : "Concierge · Business",
        message: isPt
          ? "Seus hóspedes adoram estas ferramentas grátis — e no balcão ou quarto você pode atender em 27 idiomas por QR Code sem mensalidade."
          : "Your guests love these free tools — and at reception or in-room you can serve 27 languages by QR Code with no monthly fee.",
        ctaLabel: isPt ? "Ver pacotes pré-pagos →" : "See prepaid packs →",
        ctaHref: "/pricing",
        secondaryLabel: isPt ? "Simular conversa" : "Try live demo",
        secondaryHref: "/demo",
      };
    }
    return {
      badge: isPt ? "Concierge · Viajante" : "Concierge · Traveler",
      message: isPt
        ? "Todas estas ferramentas são grátis. Na hora de conversar por voz com garçom, recepção ou motorista em 27 idiomas, teste nosso tradutor ao vivo."
        : isEs
          ? "Todas estas herramientas son gratis. Cuando necesites hablar por voz en 27 idiomas, prueba nuestro traductor en vivo."
          : "All these tools are free. Whenever you need to talk by voice in 27 languages, try our live QR translator.",
      ctaLabel: isPt ? "Testar voz grátis →" : isEs ? "Probar voz gratis →" : "Try free voice demo →",
      ctaHref: "/demo",
      secondaryLabel: isPt ? "Sala Switch 1→N" : "Switch Room 1→N",
      secondaryHref: "/switch",
    };
  }

  if (pathname.startsWith("/switch")) {
    if (profile === "business") {
      return {
        badge: isPt ? "Concierge · Guias & Eventos" : "Concierge · Tours & Events",
        message: isPt
          ? "Guias, ônibus turísticos e congressos usam a Sala Switch 1→N para transmitir em até 27 idiomas nos fones dos participantes — sem alugar rádios."
          : "Tour guides, buses and conferences use Switch Room 1→N to stream up to 27 languages to attendees' headphones with zero radio rentals.",
        ctaLabel: isPt ? "Ver pacotes de minutos →" : "See minute packs →",
        ctaHref: "/pricing",
      };
    }
    return {
      badge: isPt ? "Concierge · Família & Grupo" : "Concierge · Family & Group",
      message: isPt
        ? "Só 1 celular capta o guia ou alto-falante do aeroporto — sua família inteira escaneia o QR e ouve grátis no próprio fone, sem microfonia."
        : "Only 1 phone captures the guide or airport speaker — your whole family scans the QR and listens free in their own headphones.",
      ctaLabel: isPt ? "Ver pacotes para transmitir →" : "See packs to broadcast →",
      ctaHref: "/pricing",
      secondaryLabel: isPt ? "Ferramentas grátis" : "Free tools",
      secondaryHref: "/ferramentas",
    };
  }

  if (pathname.startsWith("/demo")) {
    return {
      badge: isPt ? "Concierge · Teste ao Vivo" : "Concierge · Live Test",
      message: isPt
        ? "Dica rápida: gere a sala, abra o QR Turista em outro celular e fale naturalmente. Gostou? Você cria o QR Code do seu negócio grátis em 2 minutos."
        : "Quick tip: start the room, open the Traveler QR on a second phone and speak naturally. Like it? Create your business QR free in 2 minutes.",
      ctaLabel: isPt ? "Criar conta grátis →" : "Create free account →",
      ctaHref: "/auth",
      secondaryLabel: isPt ? "Ver pacotes" : "See packs",
      secondaryHref: "/pricing",
    };
  }

  if (pathname.startsWith("/airbnb") || pathname.startsWith("/hoteis")) {
    return {
      badge: isPt ? "Concierge · Hospedagem" : "Concierge · Hospitality",
      message: isPt
        ? "Para Airbnb, hotéis e hostels não existe mensalidade: você coloca o QR Code no quarto ou envia antes do check-in e atende à distância em 27 idiomas."
        : "For Airbnb, hotels and hostels there is no monthly fee: place the QR in-room or share before check-in and assist guests remotely in 27 languages.",
      ctaLabel: isPt ? "Ver pacotes pré-pagos →" : "See prepaid packs →",
      ctaHref: "/pricing",
      secondaryLabel: isPt ? "Testar em 30s" : "Try in 30s",
      secondaryHref: "/demo",
    };
  }

  if (pathname.startsWith("/pricing")) {
    return {
      badge: isPt ? "Concierge · Carteira Única" : "Concierge · Single Wallet",
      message: isPt
        ? "Sem assinatura nem renovação automática: o mesmo saldo de minutos funciona no QR Code do balcão, na Sala Switch 1→N, no Interlocutor IA e na Foto Cardápio IA."
        : "No subscription or auto-renewal: one minute balance works across counter QR Code, Switch Room 1→N, AI Interlocutor and Photo Menu AI.",
      ctaLabel: isPt ? "Testar grátis antes (/demo) →" : "Try free first (/demo) →",
      ctaHref: "/demo",
    };
  }

  // Padrão para Home (/), /vitrine, /how-it-works, /solucoes
  if (profile === "business") {
    return {
      badge: isPt ? "Concierge · Seu Negócio" : "Concierge · Your Business",
      message: isPt
        ? "Acompanhando você como estabelecimento: quer simular uma conversa em 27 idiomas em 30 segundos ou já ver os pacotes pré-pagos sem mensalidade?"
        : "Guiding you as a business: want to simulate a 27-language conversation in 30 seconds or check prepaid packs with no monthly fee?",
      ctaLabel: isPt ? "Testar ao vivo (30s) →" : "Try live (30s) →",
      ctaHref: "/demo",
      secondaryLabel: isPt ? "Ver pacotes" : "See packs",
      secondaryHref: "/pricing",
    };
  }

  return {
    badge: isPt ? "Concierge · Viajante" : "Concierge · Traveler",
    message: isPt
      ? "Acompanhando você como viajante: além da tradução por QR Code (100% grátis), você tem 7 ferramentas grátis e a Sala Switch para dividir o guia no fone."
      : "Guiding you as a traveler: besides free QR translation, you get 7 free travel tools and Switch Room to share a tour guide on headphones.",
    ctaLabel: isPt ? "Abrir Ferramentas Grátis →" : "Open Free Tools →",
    ctaHref: "/ferramentas",
    secondaryLabel: isPt ? "Sala Switch 1→N" : "Switch Room 1→N",
    secondaryHref: "/switch",
  };
}

/**
 * Concierge Persistente de Jornada — acompanha o visitante discretamente de página em página,
 * memorizando o perfil (Turista vs Negócio) e atuando como vendedor consultivo sem poluir a tela.
 */
export function JourneyConcierge() {
  const { locale } = useI18n();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const logEvent = useServerFn(logIntentGuideEvent);
  const [state, setState] = useState<ConciergeState>(DEFAULT_CONCIERGE_STATE);
  const [mounted, setMounted] = useState(false);

  const isPt = locale === "pt-BR";
  const isEs = locale === "es";

  useEffect(() => {
    setMounted(true);
    setState(loadConciergeState());
    return subscribeConciergeState(setState);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    saveConciergeState({ lastPath: pathname });
  }, [mounted, pathname]);

  if (!mounted) return null;

  // Quando recolhido pelo usuário, vira um chip minúsculo e discreto no topo direito do conteúdo
  if (state.minimized) {
    return (
      <div className="border-b border-border/50 bg-muted/20">
        <div className="mx-auto flex max-w-7xl items-center justify-end px-3 py-1 sm:px-5">
          <button
            type="button"
            onClick={() => saveConciergeState({ minimized: false })}
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-background px-2.5 py-1 text-[11px] font-semibold text-primary hover:bg-primary/10 transition"
          >
            <span aria-hidden="true">🎩</span>
            <span>{isPt ? "Abrir Concierge" : isEs ? "Abrir Concierge" : "Open Concierge"}</span>
          </button>
        </div>
      </div>
    );
  }

  const chooseProfile = (profile: ConciergeProfile) => {
    saveConciergeState({ profile });
    void logEvent({
      data: {
        mode: "button",
        intentId: profile === "business" ? "concierge_business" : "concierge_tourist",
        locale,
        surface: "concierge_bar",
        clicked: false,
      },
    }).catch(() => undefined);
  };

  // Estado inicial (ainda não escolheu perfil): recepção leve em 1 linha
  if (!state.profile) {
    return (
      <div className="border-b border-primary/20 bg-gradient-to-r from-primary/10 via-background to-emerald-500/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex min-w-0 items-center gap-2 text-xs">
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm" aria-hidden="true">
              🎩
            </span>
            <p className="text-foreground font-medium">
              {isPt
                ? "Olá! Sou seu Concierge TouristTalk — vou te acompanhar na jornada. Você está:"
                : isEs
                  ? "¡Hola! Soy tu Concierge TouristTalk. ¿Cómo puedo guiarte hoy?"
                  : "Hi! I'm your TouristTalk Concierge — I'll guide you step by step. Are you:"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => chooseProfile("tourist")}
              className="rounded-full border border-primary/40 bg-background px-3 py-1 text-xs font-bold text-foreground hover:bg-primary hover:text-primary-foreground transition"
            >
              {isPt ? "🧳 Viajando / Turista" : isEs ? "🧳 Viajando / Turista" : "🧳 Traveling"}
            </button>
            <button
              type="button"
              onClick={() => chooseProfile("business")}
              className="rounded-full border border-primary/40 bg-background px-3 py-1 text-xs font-bold text-foreground hover:bg-primary hover:text-primary-foreground transition"
            >
              {isPt ? "🏨 Hotel / Airbnb / Comércio" : isEs ? "🏨 Hotel / Airbnb / Negocio" : "🏨 Business / Host"}
            </button>
            <button
              type="button"
              onClick={() => saveConciergeState({ minimized: true })}
              aria-label="Minimizar Concierge"
              className="rounded-full px-2 py-1 text-[11px] text-muted-foreground hover:bg-muted"
            >
              ✕
            </button>
          </div>
        </div>
      </div>
    );
  }

  const prompt = getContextualPrompt(pathname, state.profile, locale);

  return (
    <div className="border-b border-primary/20 bg-gradient-to-r from-primary/10 via-background to-emerald-500/10">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex w-full min-w-0 items-start gap-2 text-xs sm:w-auto sm:flex-1 sm:items-center">
          <span
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm"
            aria-hidden="true"
          >
            🎩
          </span>
          <div className="min-w-0 flex-1 leading-snug">
            <span className="mr-1.5 inline-block whitespace-nowrap rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-extrabold text-primary">
              {prompt.badge}
            </span>
            <span className="text-foreground/90">{prompt.message}</span>
          </div>
        </div>

        <div className="flex w-full flex-wrap items-center gap-1.5 sm:w-auto sm:shrink-0 sm:justify-end">
          <button
            type="button"
            onClick={() => speakConcierge(prompt.message, locale)}
            title={isPt ? "Ouvir dica do Concierge" : "Listen to Concierge tip"}
            aria-label={isPt ? "Ouvir dica do Concierge" : "Listen to Concierge tip"}
            className="rounded-full border border-border bg-background px-2 py-1 text-xs hover:border-primary/50"
          >
            🔊
          </button>

          <Link
            to={prompt.ctaHref as any}
            onClick={() => {
              void logEvent({
                data: {
                  mode: "button",
                  intentId: `concierge_cta_${prompt.ctaHref.replace(/\W+/g, "") || "home"}`,
                  locale,
                  surface: "concierge_bar",
                  clicked: true,
                },
              }).catch(() => undefined);
            }}
            className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground hover:opacity-90 transition"
          >
            {prompt.ctaLabel}
          </Link>

          {prompt.secondaryHref && prompt.secondaryLabel && (
            <Link
              to={prompt.secondaryHref as any}
              className="hidden rounded-full border border-border bg-background px-2.5 py-1 text-xs font-semibold text-foreground hover:border-primary/40 sm:inline-flex"
            >
              {prompt.secondaryLabel}
            </Link>
          )}

          <button
            type="button"
            onClick={() => saveConciergeState({ profile: null })}
            title={isPt ? "Trocar perfil" : "Switch profile"}
            className="rounded-full px-2 py-1 text-[11px] text-muted-foreground hover:bg-muted"
          >
            ⇄
          </button>

          <button
            type="button"
            onClick={() => saveConciergeState({ minimized: true })}
            aria-label="Minimizar Concierge"
            className="rounded-full px-2 py-1 text-[11px] text-muted-foreground hover:bg-muted"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
