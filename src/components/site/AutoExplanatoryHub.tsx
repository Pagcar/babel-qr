import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useI18n, type SiteLocale } from "@/lib/i18n"; import { IntentGuideAssistant } from "@/components/site/IntentGuideAssistant";

type RoleTab = "tourist" | "business";

interface FeatureItem {
  id: string;
  icon: string;
  title: string;
  shortDesc: string;
  animSteps: [string, string, string];
  voiceText: string;
  ctaHref: string;
  ctaLabel: string;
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

function getCopy(locale: SiteLocale) {
  const isPt = locale === "pt-BR";
  const isEs = locale === "es";

  const heading = isPt
    ? "Toque em um ícone e veja como funciona em 3 segundos"
    : isEs
      ? "Toca un ícono y mira cómo funciona en 3 segundos"
      : "Tap any icon to see how it works in 3 seconds";

  const subheading = isPt
    ? "Sem poluição visual — escolha seu perfil e clique para ver a animação discreta ou ouvir no seu idioma."
    : isEs
      ? "Sin saturar la pantalla — elige tu perfil para ver la animación o escuchar en tu idioma."
      : "Clean and simple — pick your profile to preview the mini-animation or listen in your language.";

  const touristTab = isPt ? "🧳 Sou Turista" : isEs ? "🧳 Soy Turista" : "🧳 I'm a Traveler";
  const businessTab = isPt
    ? "🏪 Comerciante · Hotéis · Hostels · Airbnb · Quiosques"
    : isEs
      ? "🏪 Comercios · Hoteles · Hostels · Airbnb · Quioscos"
      : "🏪 Business · Hotels · Hostels · Airbnb · Kiosks";

  const listenLabel = isPt ? "Ouvir no meu idioma" : isEs ? "Escuchar en mi idioma" : "Listen in my language";
  const stopLabel = isPt ? "Parar áudio" : isEs ? "Detener audio" : "Stop audio";

  const touristItems: FeatureItem[] = [
    {
      id: "scan-qr",
      icon: "📱",
      title: isPt ? "Escanear QR Code (100% grátis)" : isEs ? "Escanear QR (100% gratis)" : "Scan QR Code (100% free)",
      shortDesc: isPt
        ? "Aponte a câmera no balcão, mesa, quarto de hotel, hostel ou quiosque. Sem app e sem cadastro."
        : "Point your camera at the counter, hotel room, hostel or beach kiosk. No app, no sign-up.",
      animSteps: isPt
        ? ["📷 Aponta a câmera", "🌍 Escolhe seu idioma", "🗣️ Fala e ouve na hora"]
        : ["📷 Scan QR Code", "🌍 Pick your language", "🗣️ Speak & hear live"],
      voiceText: isPt
        ? "Como turista, você não paga nada e não precisa baixar aplicativo. Basta apontar a câmera para o QR Code do local, escolher seu idioma e conversar por voz em tempo real."
        : "As a traveler, TouristTalk is completely free with no app to download. Just scan the venue QR Code, choose your language, and talk by voice in real time.",
      ctaHref: "/demo",
      ctaLabel: isPt ? "Testar demonstração grátis" : "Try free demo",
    },
    {
      id: "remote-stay",
      icon: "🏨",
      title: isPt ? "Hotéis, Hostels e Airbnb à distância" : "Hotels, Hostels & Airbnb remotely",
      shortDesc: isPt
        ? "Fale com a recepção ou anfitrião direto do quarto ou antes do check-in, mesmo longe um do outro."
        : "Message or talk to the front desk or Airbnb host right from your room — even remotely.",
      animSteps: isPt
        ? ["🛏️ QR no quarto/Airbnb", "📲 Chama o anfitrião", "✅ Resposta no seu idioma"]
        : ["🛏️ Room/Airbnb QR", "📲 Calls the host", "✅ Reply in your language"],
      voiceText: isPt
        ? "Em hotéis, hostels ou imóveis de Airbnb, você pode escanear o QR Code no quarto e conversar com a recepção ou anfitrião à distância, cada um no seu idioma."
        : "In hotels, hostels or Airbnb stays, scan the QR Code in your room to talk to reception or your host remotely, each in your own language.",
      ctaHref: "/hoteis",
      ctaLabel: isPt ? "Ver para hospedagem" : "See for stays",
    },
    {
      id: "ai-interlocutor",
      icon: "✨",
      title: isPt ? "Modo Interlocutor IA (Contexto)" : "AI Interlocutor Mode (Context)",
      shortDesc: isPt
        ? "Entende alergias, preços, passeios e evita mal-entendidos culturais nos 27 idiomas."
        : "Understands allergies, pricing, tours and avoids cultural misunderstandings across 27 languages.",
      animSteps: isPt
        ? ["🧠 Entende a intenção", "💬 Evita mal-entendidos", "⚡ 3 respostas em 1 toque"]
        : ["🧠 Understands intent", "💬 Clarifies doubts", "⚡ 3 one-tap replies"],
      voiceText: isPt
        ? "Com o Modo Interlocutor IA opcional, a inteligência entende o contexto da conversa entre você e o estabelecimento, evitando traduções robóticas ou mal-entendidos."
        : "With optional AI Interlocutor Mode, AI understands the real context between you and the business, avoiding robotic literal translations.",
      ctaHref: "/demo",
      ctaLabel: isPt ? "Ver como funciona" : "See how it works",
    },
  ];

  const businessItems: FeatureItem[] = [
    {
      id: "hotels-hostels",
      icon: "🛎️",
      title: isPt ? "Hotéis, Hostels e Pousadas" : "Hotels, Hostels & Inns",
      shortDesc: isPt
        ? "Recepção, quartos, café da manhã e concierge atendendo hóspedes de qualquer país sem filas."
        : "Front desk, rooms and concierge serving international guests with zero language barriers.",
      animSteps: isPt
        ? ["🏨 QR na recepção/quarto", "🔔 Equipe recebe chamado", "🌐 Atende em 27 idiomas"]
        : ["🏨 Front-desk/room QR", "🔔 Staff accepts call", "🌐 Serves 27 languages"],
      voiceText: isPt
        ? "Para hotéis, hostels e pousadas, coloque o QR Code na recepção e nos quartos. Sua equipe atende hóspedes estrangeiros no celular ou computador, presencialmente ou à distância."
        : "For hotels, hostels and inns, place QR Codes at reception and in rooms so your team can assist international guests on-site or remotely.",
      ctaHref: "/hoteis",
      ctaLabel: isPt ? "Ver solução para hotéis" : "See hotels solution",
    },
    {
      id: "airbnb-remote",
      icon: "🏠",
      title: isPt ? "Airbnb e Temporada (Presencial ou Remoto)" : "Airbnb & Rentals (On-site or Remote)",
      shortDesc: isPt
        ? "Atenda hóspedes mesmo estando longe do imóvel e combine com ID Guardian para check-in seguro."
        : "Assist guests from anywhere and combine with ID Guardian for safer check-in.",
      animSteps: isPt
        ? ["🔑 Link/QR no imóvel", "📍 Você atende de longe", "🛡️ + Camada ID Guardian"]
        : ["🔑 QR inside rental", "📍 Host replies remotely", "🛡️ + ID Guardian layer"],
      voiceText: isPt
        ? "No Airbnb e aluguel por temporada, você atende seu hóspede estrangeiro mesmo estando longe do imóvel, usando apenas o seu celular e o mesmo saldo de minutos."
        : "For Airbnb and vacation rentals, support foreign guests even when you are away from the property, right from your phone.",
      ctaHref: "/airbnb",
      ctaLabel: isPt ? "Ver para Airbnb" : "See for Airbnb",
    },
    {
      id: "kiosks-retail",
      icon: "🏖️",
      title: isPt ? "Quiosques, Restaurantes e Lojas" : "Kiosks, Restaurants & Shops",
      shortDesc: isPt
        ? "Atenda turistas na praia, balcão ou mesa explicando cardápio, preços e pagamento em segundos."
        : "Serve tourists at beach kiosks, tables or counters explaining menus and prices in seconds.",
      animSteps: isPt
        ? ["🏖️ Placa QR no quiosque", "🍽️ Turista faz o pedido", "💳 Fecha a venda fácil"]
        : ["🏖️ Kiosk QR stand", "🍽️ Guest orders easily", "💳 Faster checkout"],
      voiceText: isPt
        ? "Em quiosques de praia, restaurantes e lojas, basta deixar a plaquinha com o QR Code no balcão. O turista escaneia, faz o pedido no idioma dele e você ouve em português."
        : "At beach kiosks, restaurants and shops, just place your QR Code at the counter. Tourists scan and order in their language while you hear in yours.",
      ctaHref: "/quiosques",
      ctaLabel: isPt ? "Ver para quiosques" : "See for kiosks",
    },
    {
      id: "ai-module-biz",
      icon: "✨",
      title: isPt ? "Interlocutor IA + Mesmo Plano de Minutos" : "AI Interlocutor + Same Minute Balance",
      shortDesc: isPt
        ? "Ative ou desative o bloco inteligente quando quiser, usando o mesmo pacote pré-pago sem mensalidade."
        : "Toggle the AI context module on or off anytime using your existing prepaid minute pack.",
      animSteps: isPt
        ? ["🎛️ Liga/desliga no painel", "✨ IA facilita a conversa", "⏱️ Mesmo saldo de minutos"]
        : ["🎛️ Toggle in dashboard", "✨ AI smooths conversation", "⏱️ Same minute balance"],
      voiceText: isPt
        ? "Todos os recursos usam o mesmo pacote de minutos pré-pagos, sem mensalidade fixa. Você ativa o Modo Interlocutor IA só quando precisar, direto no seu painel."
        : "Every feature uses your same prepaid minute balance with no monthly subscription. Toggle AI Interlocutor Mode on only when you need it.",
      ctaHref: "/pricing",
      ctaLabel: isPt ? "Ver pacotes de minutos" : "See minute packs",
    },
  ];

  return { heading, subheading, touristTab, businessTab, listenLabel, stopLabel, touristItems, businessItems };
}

export function AutoExplanatoryHub() {
  const { locale } = useI18n();
  const copy = getCopy(locale);
  const [role, setRole] = useState<RoleTab>("business");
  const items = role === "tourist" ? copy.touristItems : copy.businessItems;
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const activeItem = items.find((i) => i.id === activeId) ?? items[0]!;

  const handleTabChange = (next: RoleTab) => {
    setRole(next);
    const nextList = next === "tourist" ? copy.touristItems : copy.businessItems;
    setActiveId(nextList[0]?.id ?? "");
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
    }
  };

  const toggleSpeak = (item: FeatureItem) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speakingId === item.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(item.voiceText);
    u.lang = SPEECH_LANG[locale] ?? "pt-BR";
    u.rate = 1.0;
    u.onend = () => setSpeakingId(null);
    u.onerror = () => setSpeakingId(null);
    setSpeakingId(item.id);
    window.speechSynthesis.speak(u);
  };

  return (
    <section className="border-b border-border bg-background py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-5"><IntentGuideAssistant surface="home_hub" />
        <div className="text-center">
          <h2 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            {copy.heading}
          </h2>
          <p className="mx-auto mt-1.5 max-w-2xl text-xs text-muted-foreground sm:text-sm">
            {copy.subheading}
          </p>

          <div className="mt-5 inline-flex flex-wrap justify-center gap-2 rounded-2xl border border-border bg-muted/40 p-1.5">
            <button
              type="button"
              onClick={() => handleTabChange("tourist")}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                role === "tourist"
                  ? "bg-primary text-primary-foreground shadow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {copy.touristTab}
            </button>
            <button
              type="button"
              onClick={() => handleTabChange("business")}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                role === "business"
                  ? "bg-primary text-primary-foreground shadow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {copy.businessTab}
            </button>
          </div>
        </div>

        {/* Ícones compactos autoexplicativos */}
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {items.map((item) => {
            const selected = item.id === activeItem.id;
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setActiveId(item.id)}
                onClick={() => setActiveId(item.id)}
                className={`flex flex-col items-center gap-1.5 rounded-2xl border p-3.5 text-center transition ${
                  selected
                    ? "border-primary bg-primary/10 text-foreground shadow-sm"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                <span className="text-2xl" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="text-xs font-bold leading-snug">{item.title}</span>
              </button>
            );
          })}
        </div>

        {/* Mini-card animado discreto + botão opcional Ouvir no meu idioma */}
        <div className="mt-4 rounded-2xl border border-primary/30 bg-card p-5 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-xl" aria-hidden="true">
                  {activeItem.icon}
                </span>
                <h3 className="text-sm font-extrabold text-foreground sm:text-base">
                  {activeItem.title}
                </h3>
              </div>
              <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {activeItem.shortDesc}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              <button
                type="button"
                onClick={() => toggleSpeak(activeItem)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-primary/40 bg-primary/10 px-3.5 py-2 text-xs font-bold text-primary hover:bg-primary/20"
              >
                <span>{speakingId === activeItem.id ? "⏹️" : "🔊"}</span>
                <span>{speakingId === activeItem.id ? copy.stopLabel : copy.listenLabel}</span>
              </button>
              <Link
                to={activeItem.ctaHref as any}
                className="inline-flex items-center rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground hover:opacity-90"
              >
                {activeItem.ctaLabel} →
              </Link>
            </div>
          </div>

          {/* Mini-fluxo animado em 3 passos (0 MB de vídeo) */}
          <div className="mt-4 grid grid-cols-1 gap-2 border-t border-border/70 pt-3 sm:grid-cols-3">
            {activeItem.animSteps.map((step, idx) => (
              <div
                key={step}
                className="flex items-center gap-2 rounded-xl bg-muted/40 px-3 py-2 text-xs font-semibold text-foreground"
              >
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[10px] font-bold text-primary animate-pulse">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
