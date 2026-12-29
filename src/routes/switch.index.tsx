import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { QRCodeSVG } from "qrcode.react";
import { SitePage } from "@/components/site/SiteShell";
import { SITE_ORIGIN } from "@/lib/content/registry";
import { siteEntityGraph } from "@/lib/seo/entity";
import { useSessionHome } from "@/lib/core/navigation";
import { LANGUAGES } from "@/lib/languages";
import { supabase } from "@/integrations/supabase/client";
import { pcmToBase64Wav, startListening, type Listener } from "@/lib/pocket-capture";
import { getSwitchWalletStatus, switchBroadcastTurn } from "@/lib/switch.functions";
import { TouristMicroFeedback } from "@/components/site/TouristMicroFeedback";

const title =
  "Sala Switch 1→N (Hub de Escuta no Fone) — Ônibus, Família, Congressos e Aeroporto | TouristTalk";
const description =
  "Um único celular capta o guia, palestrante ou alto-falante e divide a tradução em tempo real para quantos fones quiser via QR Code em 27 idiomas. Grátis para quem ouve, sem microfonia e sem app.";

export const Route = createFileRoute("/switch/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_ORIGIN}/switch` },
      { property: "og:image", content: `${SITE_ORIGIN}/touristtalk-real-time-travel-translator-og.jpg` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "canonical", href: `${SITE_ORIGIN}/switch` },
      { rel: "alternate", hrefLang: "pt-BR", href: `${SITE_ORIGIN}/switch` },
      { rel: "alternate", hrefLang: "x-default", href: `${SITE_ORIGIN}/switch` },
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
              name: "TouristTalk Sala Switch 1→N",
              applicationCategory: "TravelApplication",
              operatingSystem: "Web",
              url: `${SITE_ORIGIN}/switch`,
              description,
            },
            {
              "@type": "FAQPage",
              mainEntity: [
                {
                  "@type": "Question",
                  name: "Como funciona a Sala Switch 1→N para família, ônibus turístico ou congresso?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Apenas um celular (Hub) capta o áudio do guia ou palestrante e gera um QR Code e código curto. Familiares, amigos ou plateia escaneiam sem cadastro e ouvem a tradução sincronizada nos próprios fones de ouvido em até 27 idiomas.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Quem entra apenas para ouvir paga alguma coisa?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Não. Os celulares receptores entram 100% grátis, sem cadastro e com microfone desligado. O consumo de minutos ocorre apenas no celular Hub que está transmitindo.",
                  },
                },
              ],
            },
          ],
        }),
      },
    ],
  }),
  component: SwitchHubPage,
});

interface BroadcastItem {
  id: string;
  at: string;
  original: string;
  translated: string;
  translations: Record<string, string>;
}

const DEMO_STEPS = [
  {
    icon: "🎙️",
    title: "1. Só 1 celular capta (Hub)",
    desc: "Você liga o Switch no seu celular — evita microfonia e evita gastar 4x mais minutos na mesma família.",
  },
  {
    icon: "📱",
    title: "2. Família ou grupo escaneia o QR",
    desc: "Esposa, filhos, amigos ou plateia entram grátis, sem cadastro e com microfone desligado.",
  },
  {
    icon: "🎧",
    title: "3. Cada um ouve no próprio fone",
    desc: "Todos recebem a tradução sincronizada (no mesmo idioma ou em idiomas diferentes dentre 27).",
  },
];

function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function speakText(text: string, lang: string) {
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

function SwitchHubPage() {
  const navigate = useNavigate();
  const { authenticated } = useSessionHome();
  const turnFn = useServerFn(switchBroadcastTurn); const walletFn = useServerFn(getSwitchWalletStatus);

  const [preset, setPreset] = useState<"tour" | "airport" | "meeting">("tour");
  const [sourceLang, setSourceLang] = useState("en-US");
  const [myLang, setMyLang] = useState("pt-BR");
  const [joinCode, setJoinCode] = useState("");
  const [roomCode, setRoomCode] = useState<string>("");
  const [demoStep, setDemoStep] = useState(0);

  // Estado transmissão ao vivo
  const [live, setLive] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [remainingMin, setRemainingMin] = useState<number | null>(null); const [walletChecked, setWalletChecked] = useState(false);
  const [autoSpeakHost, setAutoSpeakHost] = useState(true);
  const [pocketMode, setPocketMode] = useState(false);
  const [wakeLocked, setWakeLocked] = useState(false);
  const [feed, setFeed] = useState<BroadcastItem[]>([]);
  const [listenerLangs, setListenerLangs] = useState<string[]>([]);

  const listenerRef = useRef<Listener | null>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);
  const listenerLangsRef = useRef<string[]>([]);

  useEffect(() => {
    listenerLangsRef.current = listenerLangs;
  }, [listenerLangs]); useEffect(() => { if (!authenticated) { setRemainingMin(null); setWalletChecked(true); return; } setWalletChecked(false); void walletFn().then((res) => { setRemainingMin(res.remainingMinutes); }).catch(() => { setRemainingMin(0); }).finally(() => setWalletChecked(true)); }, [authenticated, walletFn]);

  // Preset via query (?preset=airport)
  useEffect(() => {
    if (typeof window === "undefined") return;
    setRoomCode((prev) => prev || generateRoomCode()); const p = new URLSearchParams(window.location.search).get("preset");
    if (p === "airport") setPreset("airport");
    else if (p === "meeting") setPreset("meeting");
  }, []);

  // Animação suave dos 3 passos autoexplicativos
  useEffect(() => {
    const id = window.setInterval(() => setDemoStep((s) => (s + 1) % DEMO_STEPS.length), 3600);
    return () => window.clearInterval(id);
  }, []);

  const enabledLangs = useMemo(() => LANGUAGES.filter((l) => l.enabled), []);
  const shareUrl = `${SITE_ORIGIN}/switch/${roomCode}`;

  const requestWakeLock = async () => {
    try {
      const nav = navigator as Navigator & {
        wakeLock?: { request: (type: "screen") => Promise<{ release: () => Promise<void> }> };
      };
      if (nav.wakeLock) {
        wakeLockRef.current = await nav.wakeLock.request("screen");
        setWakeLocked(true);
      }
    } catch {
      setWakeLocked(false);
    }
  };

  const releaseWakeLock = async () => {
    try {
      await wakeLockRef.current?.release();
    } catch {
      // ignore
    }
    wakeLockRef.current = null;
    setWakeLocked(false);
  };

  // Canal Supabase Realtime da Sala Switch (Presença + Broadcast)
  useEffect(() => {
    if (!roomCode) return; const ch = supabase.channel(`switch:${roomCode}`, {
      config: { broadcast: { self: false }, presence: { key: `host-${roomCode}` } },
    });

    ch.on("presence", { event: "sync" }, () => {
      const state = ch.presenceState() as Record<string, Array<{ role?: string; lang?: string }>>;
      const langs: string[] = [];
      for (const entries of Object.values(state)) {
        for (const e of entries) {
          if (e.role === "listener" && e.lang) langs.push(e.lang);
        }
      }
      setListenerLangs(langs);
    });

    ch.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        void ch.track({ role: "host", lang: myLang, preset });
      }
    });

    channelRef.current = ch;
    return () => {
      void supabase.removeChannel(ch);
      channelRef.current = null;
    };
  }, [roomCode, myLang, preset]);

  const stopHub = () => {
    listenerRef.current?.stop();
    listenerRef.current = null;
    setLive(false);
    setSpeaking(false);
    void releaseWakeLock();
  };

  useEffect(() => () => stopHub(), []);

  const startHub = async () => {
    if (!authenticated) {
      setError("Entre na sua conta gratuita para iniciar o Hub Switch e usar seu saldo de minutos."); return; } if (remainingMin !== null && remainingMin <= 0) { setError("Seu saldo de minutos está zerado. Ative um pacote em /pricing antes de transmitir no Switch.");
      return;
    }
    setError("");
    try {
      await requestWakeLock();
      const listener = await startListening(
        async (seg) => {
          setBusy(true);
          try {
            const wavBase64 = await pcmToBase64Wav(seg.pcm);
            const utteranceId = `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
            const res = await turnFn({
              data: {
                utteranceId,
                wavBase64,
                durationMs: seg.durationMs,
                sourceLang,
                primaryTargetLang: myLang,
                extraTargetLangs: listenerLangsRef.current,
                preset,
              },
            });
            setRemainingMin(Math.ceil((res.remainingSeconds ?? 0) / 60));
            if (res.status === "ok") {
              const item: BroadcastItem = {
                id: utteranceId,
                at: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
                original: res.original,
                translated: res.primaryTranslated,
                translations: res.translations,
              };
              setFeed((prev) => [item, ...prev].slice(0, 20));
              await channelRef.current?.send({
                type: "broadcast",
                event: "speech",
                payload: {
                  ...item,
                  sourceLang,
                  preset,
                },
              });
              if (autoSpeakHost) {
                speakText(res.primaryTranslated, myLang);
              }
            }
          } catch (err) {
            setError(err instanceof Error ? err.message : "Não foi possível traduzir o trecho agora.");
          } finally {
            setBusy(false);
          }
        },
        (isSpeaking) => setSpeaking(isSpeaking),
      );
      listenerRef.current = listener;
      setLive(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Permita o acesso ao microfone no navegador para iniciar a Sala Switch.",
      );
      void releaseWakeLock();
    }
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = joinCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (clean.length < 4) return;
    void navigate({ to: "/switch/$code", params: { code: clean } });
  };

  const uniqueListenerLangs = Array.from(new Set(listenerLangs));

  return (
    <SitePage>
      {/* Modo Bolso (tela escura para economizar bateria no bolso ouvindo no fone) */}
      {pocketMode && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black px-6 text-center text-white">
          <p className="text-xs uppercase tracking-widest text-emerald-400">
            🌙 Modo Bolso Ativo · Tela Acesa
          </p>
          <p className="mt-3 text-lg font-bold">
            {live ? "🎙️ Hub Switch transmitindo ao vivo" : "Sala pronta"}
          </p>
          <p className="mt-1 text-xs text-white/60">
            Sala {roomCode} · {listenerLangs.length} ouvinte(s) conectado(s)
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

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
        {/* Cabeçalho + Explicativo Animado com Áudio */}
        <section className="rounded-3xl border border-primary/25 bg-gradient-to-br from-primary/10 via-background to-emerald-500/10 p-5 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-bold text-primary">
              📡 Sala Switch 1→N · Hub de Escuta no Fone
            </span>
            <button
              type="button"
              onClick={() =>
                speakText(
                  "A Sala Switch funciona como um divisor de fones de ouvido. Um único celular capta o guia turístico, palestrante ou alto-falante do aeroporto e gera um QR Code. Sua família, amigos ou plateia escaneiam grátis, sem cadastro e sem microfone aberto, e cada um ouve a tradução sincronizada no próprio fone de ouvido em até 27 idiomas.",
                  "pt-BR",
                )
              }
              className="rounded-full border border-primary/30 bg-background px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary/10"
            >
              🔊 Ouvir explicação (20s)
            </button>
          </div>

          <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            1 celular capta o guia · quantos fones quiser ouvem no próprio idioma
          </h1>
          <p className="text-sm text-muted-foreground max-w-3xl">
            Ideal para <strong>família em ônibus turístico, passeios na Disney, congressos, feiras e avisos de aeroporto</strong>.
            Evita microfonia, evita gastar minutos em vários aparelhos e funciona 100% grátis para quem só entra para ouvir.
          </p>

          {/* Mini-animação autoexplicativa de 3 passos */}
          <div className="grid gap-2.5 sm:grid-cols-3 pt-1">
            {DEMO_STEPS.map((s, idx) => (
              <div
                key={s.title}
                onClick={() => setDemoStep(idx)}
                className={`cursor-pointer rounded-2xl border p-3.5 transition-all ${
                  demoStep === idx
                    ? "border-primary bg-background shadow-md scale-[1.01]"
                    : "border-border/60 bg-background/60 opacity-80"
                }`}
              >
                <p className="text-sm font-extrabold text-foreground">
                  {s.icon} {s.title}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Bloco Duplo: Entrar em uma Sala (Receptor Grátis) vs Criar Minha Sala (Hub) */}
        <section className="grid gap-5 lg:grid-cols-12">
          {/* Coluna Esquerda: Criar e Transmitir (Hub 1→N) */}
          <div className="lg:col-span-7 rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold">🎙️ Criar Minha Sala Switch (Hub)</h2>
                <p className="text-xs text-muted-foreground">
                  Seu celular capta o som e distribui para todos os fones conectados.
                </p>
              </div>
              {remainingMin !== null && (
                <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700">
                  Saldo: ~{remainingMin} min
                </span>
              )}
            </div>

            {/* Presets de situação */}
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "tour", label: "🚌 Ônibus / Guia / Parque" },
                  { id: "airport", label: "✈️ Alto-falante Aeroporto" },
                  { id: "meeting", label: "🏛️ Congresso / Feira" },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPreset(p.id)}
                  className={`rounded-xl border px-2.5 py-2 text-xs font-bold transition ${
                    preset === p.id
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold text-muted-foreground">
                  Idioma que o guia / alto-falante fala
                </label>
                <select
                  value={sourceLang}
                  onChange={(e) => setSourceLang(e.target.value)}
                  disabled={live}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
                >
                  {enabledLangs.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.flag} {l.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-muted-foreground">
                  Seu idioma no fone (Hub)
                </label>
                <select
                  value={myLang}
                  onChange={(e) => setMyLang(e.target.value)}
                  disabled={live}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
                >
                  {enabledLangs.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.flag} {l.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Controles de áudio, tela acesa e modo bolso */}
            <div className="flex flex-wrap items-center gap-2">
              {!live ? ( !authenticated ? ( <Link to="/auth" className="btn-base btn-primary !min-h-0 h-11 px-5 text-sm font-bold inline-flex items-center">🔒 Entrar para iniciar Sala Switch</Link> ) : walletChecked && (remainingMin ?? 0) <= 0 ? ( <Link to="/pricing" className="btn-base btn-primary !min-h-0 h-11 px-5 text-sm font-bold inline-flex items-center">⏱️ Ativar minutos para transmitir</Link> ) : ( <button type="button" disabled={!walletChecked} onClick={startHub} className="btn-base btn-primary !min-h-0 h-11 px-5 text-sm font-bold disabled:opacity-60">{!walletChecked ? "Verificando saldo..." : preset === "airport" ? "✈️ Ouvir Alto-falante Agora" : "🎙️ Iniciar Sala Switch Agora"}</button> ) ) : (
                <button
                  type="button"
                  onClick={stopHub}
                  className="rounded-xl bg-destructive px-5 py-2.5 text-sm font-bold text-destructive-foreground"
                >
                  ⏹️ Parar Transmissão
                </button>
              )}

              <button
                type="button"
                onClick={() => setAutoSpeakHost((v) => !v)}
                className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold"
              >
                {autoSpeakHost ? "🔊 Fone Hub: Ligado" : "🔇 Fone Hub: Só texto"}
              </button>

              <button
                type="button"
                onClick={() => setPocketMode(true)}
                className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold"
              >
                🌙 Modo Bolso
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>
                Status:{" "}
                <strong className={live ? "text-emerald-600" : ""}>
                  {live ? (speaking ? "🎙️ Captando fala..." : "🟢 Ouvindo ambiente") : "Parado"}
                </strong>
              </span>
              {busy && <span className="text-primary font-semibold">· Traduzindo e distribuindo...</span>}
              {wakeLocked && <span className="text-emerald-700 font-semibold">· 🔒 Tela sempre acesa</span>}
            </div>

            {!authenticated && (
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs space-y-2">
                <p className="font-bold text-amber-900 dark:text-amber-200">
                  Para transmitir como Hub, entre na sua conta (usa seu saldo único de minutos).
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link to="/auth" className="rounded-lg bg-primary px-3 py-1.5 font-bold text-primary-foreground">
                    Entrar ou criar conta grátis →
                  </Link>
                  <Link to="/pricing" className="rounded-lg border border-border bg-background px-3 py-1.5 font-semibold">
                    Ver pacotes de minutos
                  </Link>
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                {error}
              </div>
            )}

            {/* Histórico ao vivo no Hub */}
            <div className="space-y-2 pt-2">
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Últimas falas traduzidas ({feed.length})
              </p>
              {feed.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border p-4 text-xs text-muted-foreground">
                  Assim que você iniciar o Switch, cada frase captada do guia ou alto-falante aparece aqui e toca automaticamente nos fones conectados.
                </p>
              ) : (
                <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                  {feed.map((item) => (
                    <div key={item.id} className="rounded-xl border border-border bg-muted/30 p-3 space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>{item.at}</span>
                        <button
                          type="button"
                          onClick={() => speakText(item.translated, myLang)}
                          className="font-bold text-primary hover:underline"
                        >
                          🔊 Ouvir de novo
                        </button>
                      </div>
                      <p className="text-sm font-bold text-foreground">{item.translated}</p>
                      <p className="text-xs text-muted-foreground">Original: {item.original}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Coluna Direita: QR Code para Família/Grupo + Entrar como Receptor */}
          <div className="lg:col-span-5 space-y-5">
            {/* QR Code da Sala Atual */}
            <div className="rounded-3xl border border-primary/25 bg-card p-5 shadow-sm text-center space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-primary">📱 Compartilhe com a família / grupo</span>
                <button
                  type="button"
                  disabled={live}
                  onClick={() => setRoomCode(generateRoomCode())}
                  className="text-[11px] font-semibold text-muted-foreground hover:text-foreground disabled:opacity-40"
                >
                  ↻ Novo código
                </button>
              </div>

              <div className="mx-auto inline-flex rounded-2xl border border-border bg-white p-3.5 shadow-sm">
                {roomCode ? <QRCodeSVG value={shareUrl} size={168} level="M" /> : <div className="h-[168px] w-[168px] animate-pulse rounded-xl bg-muted/40" />}
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Código curto da sala</p>
                <p className="font-mono text-2xl font-extrabold tracking-widest text-foreground">{roomCode || "------"}</p>
              </div>

              <div className="rounded-xl bg-muted/50 p-2.5 text-xs">
                <p className="font-bold text-foreground">
                  🎧 {listenerLangs.length} celular(es) receptor(es) conectado(s)
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {uniqueListenerLangs.length > 0
                    ? `Idiomas ouvindo agora: ${uniqueListenerLangs.join(", ")}`
                    : "Mostre este QR Code para quem vai ouvir grátis no fone."}
                </p>
              </div>

              <Link
                to="/switch/$code"
                params={{ code: roomCode }}
                className="inline-block text-xs font-bold text-primary hover:underline"
              >
                Abrir tela de Receptor desta sala →
              </Link>
            </div>

            {/* Entrar em uma sala existente como Receptor (100% Grátis) */}
            <form
              onSubmit={handleJoin}
              className="rounded-3xl border border-border bg-card p-5 shadow-sm space-y-3"
            >
              <h2 className="text-base font-extrabold">🎧 Entrar para Ouvir (Receptor Grátis)</h2>
              <p className="text-xs text-muted-foreground">
                Recebeu um código de sala do guia ou familiar? Digite abaixo — <strong>sem cadastro e sem microfone</strong>.
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="Ex.: A8K4P2"
                  maxLength={10}
                  className="flex-1 rounded-xl border border-border bg-background px-3 py-2 font-mono text-sm uppercase"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
                >
                  Entrar
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* CTAs Cruzados entre Subpáginas (SEO + Engajamento) */}
        <section className="grid gap-3 sm:grid-cols-3">
          <Link
            to="/ferramentas"
            className="rounded-2xl border border-border bg-card p-4 hover:border-primary/40 transition"
          >
            <p className="text-sm font-extrabold">🧰 Ferramentas Globais Grátis</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Cartão de Alergia, Táxi, Câmbio + IOF, Emergência, Tomadas e Foto Cardápio / Guia Visual IA.
            </p>
            <span className="mt-2 inline-block text-xs font-bold text-primary">Abrir ferramentas →</span>
          </Link>
          <Link
            to="/demo"
            className="rounded-2xl border border-border bg-card p-4 hover:border-primary/40 transition"
          >
            <p className="text-sm font-extrabold">💬 Tradução por QR Code (Balcão)</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Conversa bidirecional em 27 idiomas para hotéis, Airbnb, quiosques, lojas e restaurantes.
            </p>
            <span className="mt-2 inline-block text-xs font-bold text-primary">Testar ao vivo →</span>
          </Link>
          <Link
            to="/pricing"
            className="rounded-2xl border border-border bg-card p-4 hover:border-primary/40 transition"
          >
            <p className="text-sm font-extrabold">⏱️ Carteira Única de Minutos</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Sem mensalidade: os mesmos minutos valem para QR Code, Switch 1→N, Interlocutor IA e Foto IA.
            </p>
            <span className="mt-2 inline-block text-xs font-bold text-primary">Ver pacotes →</span>
          </Link>
        </section>
      </div>

      <TouristMicroFeedback surface="switch_hub" />
    </SitePage>
  );
}
