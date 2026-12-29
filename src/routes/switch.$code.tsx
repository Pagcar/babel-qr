import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { SitePage } from "@/components/site/SiteShell";
import { LANGUAGES } from "@/lib/languages";
import { supabase } from "@/integrations/supabase/client";
import { TouristMicroFeedback } from "@/components/site/TouristMicroFeedback";

export const Route = createFileRoute("/switch/$code")({
  head: ({ params }) => ({
    meta: [
      { title: `Receptor Sala ${params.code.toUpperCase()} — TouristTalk Switch 1→N` },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: SwitchReceiverPage,
});

interface IncomingSpeech {
  id: string;
  at: string;
  original: string;
  translated: string;
  translations?: Record<string, string>;
  sourceLang?: string;
}

function speakLocal(text: string, lang: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = 0.98;
    window.speechSynthesis.speak(u);
  } catch {
    // ignore
  }
}

function SwitchReceiverPage() {
  const { code } = Route.useParams();
  const roomCode = code.toUpperCase();
  const enabledLangs = useMemo(() => LANGUAGES.filter((l) => l.enabled), []);

  const [myLang, setMyLang] = useState("pt-BR");
  const [audioOn, setAudioOn] = useState(true);
  const [connected, setConnected] = useState(false);
  const [wakeLocked, setWakeLocked] = useState(false);
  const [pocketMode, setPocketMode] = useState(false);
  const [messages, setMessages] = useState<IncomingSpeech[]>([]);

  const myLangRef = useRef(myLang);
  const audioOnRef = useRef(audioOn);
  const wakeRef = useRef<{ release: () => Promise<void> } | null>(null);

  useEffect(() => {
    myLangRef.current = myLang;
  }, [myLang]);
  useEffect(() => {
    audioOnRef.current = audioOn;
  }, [audioOn]);

  // Wake Lock para não apagar a tela enquanto ouve no fone
  const toggleWakeLock = async () => {
    if (wakeLocked) {
      try {
        await wakeRef.current?.release();
      } catch {
        // ignore
      }
      wakeRef.current = null;
      setWakeLocked(false);
      return;
    }
    try {
      const nav = navigator as Navigator & {
        wakeLock?: { request: (type: "screen") => Promise<{ release: () => Promise<void> }> };
      };
      if (nav.wakeLock) {
        wakeRef.current = await nav.wakeLock.request("screen");
        setWakeLocked(true);
      }
    } catch {
      setWakeLocked(false);
    }
  };

  useEffect(() => {
    const listenerId = `listener-${Math.random().toString(36).slice(2, 10)}`;
    const ch = supabase.channel(`switch:${roomCode}`, {
      config: { broadcast: { self: false }, presence: { key: listenerId } },
    });

    ch.on("broadcast", { event: "speech" }, ({ payload }) => {
      const p = payload as IncomingSpeech;
      if (!p?.id) return;
      const chosenLang = myLangRef.current;
      const localized =
        p.translations?.[chosenLang] || p.translated || p.original || "";
      const enriched: IncomingSpeech = { ...p, translated: localized };
      setMessages((prev) => [enriched, ...prev].slice(0, 30));
      if (audioOnRef.current && localized) {
        speakLocal(localized, chosenLang);
      }
    });

    ch.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        setConnected(true);
        void ch.track({ role: "listener", lang: myLang });
      }
    });

    return () => {
      setConnected(false);
      void supabase.removeChannel(ch);
      void wakeRef.current?.release().catch(() => undefined);
    };
  }, [roomCode, myLang]);

  return (
    <SitePage>
      {pocketMode && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black px-6 text-center text-white">
          <p className="text-xs uppercase tracking-widest text-emerald-400">
            🌙 Modo Bolso · Receptor de Fone
          </p>
          <p className="mt-3 text-lg font-bold">🎧 Ouvindo Sala {roomCode}</p>
          <p className="mt-1 text-xs text-white/60">
            {audioOn ? "Áudio automático ligado no fone" : "Áudio pausado"}
          </p>
          <button
            type="button"
            onClick={() => setPocketMode(false)}
            className="mt-8 rounded-full border border-white/30 px-6 py-3 text-sm font-bold text-white"
          >
            Sair do Modo Bolso
          </button>
        </div>
      )}

      <div className="mx-auto max-w-2xl px-4 py-8 space-y-5">
        <section className="rounded-3xl border border-primary/25 bg-card p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700">
              {connected ? "🟢 Conectado à Sala" : "⏳ Conectando..."} · {roomCode}
            </span>
            <span className="text-[11px] font-semibold text-muted-foreground">
              100% Grátis · Microfone desligado
            </span>
          </div>

          <h1 className="font-display text-xl font-extrabold">
            🎧 Receptor de Fone — Sala Switch {roomCode}
          </h1>
          <p className="text-xs text-muted-foreground">
            Escolha o seu idioma abaixo, coloque o fone de ouvido e acompanhe em tempo real. Você pode pausar só o seu fone ou clicar em <strong>Ouvir de novo</strong> em qualquer frase.
          </p>

          <div>
            <label className="text-xs font-bold text-muted-foreground">Seu idioma no fone (27 idiomas)</label>
            <select
              value={myLang}
              onChange={(e) => setMyLang(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            >
              {enabledLangs.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !audioOn;
                setAudioOn(next);
                if (next) speakLocal("Áudio no fone ativado.", myLang);
              }}
              className={`rounded-xl px-4 py-2 text-xs font-bold ${
                audioOn
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-background text-muted-foreground"
              }`}
            >
              {audioOn ? "🔊 Fone: Ligado (Tocar ao vivo)" : "🔇 Pausado só no meu fone"}
            </button>

            <button
              type="button"
              onClick={toggleWakeLock}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                wakeLocked
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700"
                  : "border-border bg-background"
              }`}
            >
              {wakeLocked ? "🔒 Tela acesa: ON" : "🔒 Manter tela acesa"}
            </button>

            <button
              type="button"
              onClick={() => setPocketMode(true)}
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold"
            >
              🌙 Modo Bolso
            </button>
          </div>
        </section>

        {/* Feed em tempo real do Receptor */}
        <section className="space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
            Tradução ao vivo ({messages.length})
          </p>
          {messages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-6 text-center space-y-2">
              <p className="text-sm font-bold">Aguardando o celular Hub falar ou captar o guia…</p>
              <p className="text-xs text-muted-foreground">
                Assim que o celular principal captar uma frase, o texto aparece aqui em letras legíveis e toca no seu fone.
              </p>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>{m.at}</span>
                  <button
                    type="button"
                    onClick={() => speakLocal(m.translated, myLang)}
                    className="font-bold text-primary hover:underline"
                  >
                    🔊 Ouvir de novo
                  </button>
                </div>
                <p className="text-base font-extrabold leading-snug text-foreground">{m.translated}</p>
                {m.original && m.original !== m.translated && (
                  <p className="text-xs text-muted-foreground">Original: {m.original}</p>
                )}
              </div>
            ))
          )}
        </section>

        {/* CTAs Cruzados */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-muted/30 p-4 text-xs">
          <span className="text-muted-foreground">
            Gostou? Conheça todas as ferramentas grátis do viajante.
          </span>
          <div className="flex flex-wrap gap-2">
            <Link to="/ferramentas" className="font-bold text-primary hover:underline">
              🧰 Ferramentas Grátis →
            </Link>
            <Link to="/switch" className="font-bold text-primary hover:underline">
              📡 Criar minha Sala Switch →
            </Link>
          </div>
        </section>
      </div>

      <TouristMicroFeedback surface="switch_receiver" />
    </SitePage>
  );
}
