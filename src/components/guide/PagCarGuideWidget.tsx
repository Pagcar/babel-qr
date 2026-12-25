import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import {
  DEFAULT_GUIDE_STATE,
  QUICK_HELP_ITEMS,
  TOURISTTALK_JOURNEYS,
  loadGuideState,
  saveGuideState,
  type GuideJourney,
  type GuideProgressState,
  type PainelTab,
} from "@/lib/guide/touristtalk-journeys";
import { isGuideVoiceSupported, speakGuideText, stopGuideVoice } from "@/lib/guide/voice";

export interface PagCarGuideWidgetProps {
  /** Idioma nativo do comerciante/usuário para narração por voz (ex.: pt-BR). */
  nativeLanguage?: string;
  /** Callback opcional quando o widget está montado em /painel para trocar de aba diretamente. */
  onSelectTab?: (tab: PainelTab) => void;
  /** Renderiza também o cartão inline compacto (usado em /painel). */
  showInlineCard?: boolean;
}

export function PagCarGuideWidget({
  nativeLanguage,
  onSelectTab,
  showInlineCard = false,
}: PagCarGuideWidgetProps) {
  const navigate = useNavigate();
  const { speechLang, tx } = useI18n();
  const effectiveLang = nativeLanguage || speechLang || "pt-BR";
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"journeys" | "help">("journeys");
  const [activeJourneyId, setActiveJourneyId] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [state, setState] = useState<GuideProgressState>(DEFAULT_GUIDE_STATE);
  const [speaking, setSpeaking] = useState(false);
  const [voiceAvailable, setVoiceAvailable] = useState(false);

  useEffect(() => {
    setState(loadGuideState());
    setVoiceAvailable(isGuideVoiceSupported());
    return () => stopGuideVoice();
  }, []);

  const activeJourney: GuideJourney | null =
    TOURISTTALK_JOURNEYS.find((j) => j.id === activeJourneyId) ?? null;
  const activeStep = activeJourney?.steps[stepIndex] ?? null;

  // Narração automática opcional quando o usuário avança nas etapas.
  useEffect(() => {
    if (!open || mode !== "journeys" || !activeStep) {
      stopGuideVoice();
      setSpeaking(false);
      return;
    }
    if (state.autoSpeak && voiceAvailable) {
      speakGuideText(activeStep.voiceText, effectiveLang, {
        onStart: () => setSpeaking(true),
        onEnd: () => setSpeaking(false),
        onError: () => setSpeaking(false),
      });
    } else {
      stopGuideVoice();
      setSpeaking(false);
    }
  }, [open, mode, activeStep?.id, state.autoSpeak, voiceAvailable, effectiveLang]);

  function updateState(next: GuideProgressState) {
    setState(next);
    saveGuideState(next);
  }

  function startJourney(journeyId: string) {
    stopGuideVoice();
    setSpeaking(false);
    setMode("journeys");
    setActiveJourneyId(journeyId);
    setStepIndex(0);
    setOpen(true);
  }

  function openHelp() {
    stopGuideVoice();
    setSpeaking(false);
    setMode("help");
    setActiveJourneyId(null);
    setOpen(true);
  }

  function closeDrawer() {
    stopGuideVoice();
    setSpeaking(false);
    setOpen(false);
  }

  function toggleSpeak(text: string) {
    if (speaking) {
      stopGuideVoice();
      setSpeaking(false);
      return;
    }
    speakGuideText(text, effectiveLang, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  }

  function markCompleted(journeyId: string) {
    if (state.completedJourneys.includes(journeyId)) return;
    updateState({
      ...state,
      completedJourneys: [...state.completedJourneys, journeyId],
    });
  }

  function handleAction(actionTab?: PainelTab, actionTo?: "/painel" | "/atendimento" | "/demo" | "/app" | "/pricing") {
    stopGuideVoice();
    setSpeaking(false);
    if (actionTab && onSelectTab) {
      onSelectTab(actionTab);
      setOpen(false);
      return;
    }
    if (actionTab && !onSelectTab) {
      setOpen(false);
      void navigate({ to: "/painel" });
      return;
    }
    if (actionTo) {
      setOpen(false);
      void navigate({ to: actionTo });
    }
  }

  const completedCount = state.completedJourneys.length;
  const totalJourneys = TOURISTTALK_JOURNEYS.length;

  return (
    <>
      {showInlineCard ? (
        <div className="card-soft p-5 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-primary">
                {tx(
                  `PagCar Guia · Tutorial interativo ${voiceAvailable ? "com voz" : ""}`,
                  `PagCar Guide · Interactive tutorial ${voiceAvailable ? "with voice" : ""}`,
                )}
              </p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {tx(
                  `Aprenda passo a passo a configurar seu QR Code, Vitrine e Atendimento (${completedCount}/${totalJourneys} concluídas).`,
                  `Learn step by step how to set up your QR Code, Directory and Service (${completedCount}/${totalJourneys} completed).`,
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => startJourney("conhecendo")}
                className="btn-base btn-primary px-4 py-2 text-xs"
              >
                {voiceAvailable ? tx("🔊 Iniciar Guia com Voz", "🔊 Start Voice Guide") : tx("▶ Iniciar Guia", "▶ Start Guide")}
              </button>
              <button
                type="button"
                onClick={openHelp}
                className="btn-base btn-secondary px-4 py-2 text-xs"
              >
                {tx("? Ajuda rápida", "? Quick help")}
              </button>
            </div>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {tx(
              "Para o turista é sempre grátis. Você só usa minutos quando atende. A voz do guia é gratuita e não consome minutos.",
              "Always free for travelers. You only use minutes when serving. Voice guidance is free and uses zero minutes.",
            )}
          </p>
        </div>
      ) : null}

      {/* Botão flutuante permanente de acesso rápido ao Guia e Ajuda */}
      <button
        type="button"
        onClick={() => {
          setMode("journeys");
          setOpen(true);
        }}
        aria-label="Abrir PagCar Guia e Ajuda do TouristTalk"
        className="btn-base btn-primary fixed bottom-5 right-5 z-40 rounded-full px-4 py-3 text-xs font-bold shadow-lg print:hidden"
      >
        {voiceAvailable ? tx("🔊 Guia & Ajuda", "🔊 Guide & Help") : tx("? Guia & Ajuda", "? Guide & Help")}
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 sm:items-center print:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="PagCar Guia — TouristTalk"
        >
          <div className="card-soft flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden bg-background p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-primary">
                  PagCar Guia · TouristTalk
                </p>
                <h2 className="text-lg font-extrabold">
                  {activeJourney ? `${activeJourney.number}. ${activeJourney.title}` : "Jornadas Guiadas e Ajuda"}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                className="rounded-lg px-2 py-1 text-sm font-bold text-muted-foreground hover:bg-muted"
                aria-label="Fechar guia"
              >
                ✕
              </button>
            </div>

            {/* Alternador de abas e preferência de voz */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    stopGuideVoice();
                    setSpeaking(false);
                    setMode("journeys");
                  }}
                  className={`btn-base px-3 py-1.5 text-xs ${mode === "journeys" ? "btn-primary" : "btn-secondary"}`}
                >
                  Jornadas ({completedCount}/{totalJourneys})
                </button>
                <button
                  type="button"
                  onClick={openHelp}
                  className={`btn-base px-3 py-1.5 text-xs ${mode === "help" ? "btn-primary" : "btn-secondary"}`}
                >
                  Ajuda rápida
                </button>
              </div>

              {voiceAvailable ? (
                <label className="flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={state.autoSpeak}
                    onChange={(e) => updateState({ ...state, autoSpeak: e.target.checked })}
                  />
                  {tx(`Voz automática (${effectiveLang})`, `Auto voice (${effectiveLang})`)}
                </label>
              ) : null}
            </div>

            <div className="mt-4 flex-1 overflow-y-auto pr-1">
              {mode === "help" ? (
                <div className="grid gap-3">
                  {QUICK_HELP_ITEMS.map((item) => (
                    <details key={item.id} className="rounded-xl border border-border bg-card p-3">
                      <summary className="cursor-pointer text-sm font-bold text-foreground">
                        {item.question}
                      </summary>
                      <p className="mt-2 text-sm text-muted-foreground">{item.answer}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {voiceAvailable ? (
                          <button
                            type="button"
                            onClick={() => toggleSpeak(item.voiceText)}
                            className="btn-base btn-secondary px-3 py-1 text-xs"
                          >
                            {speaking ? "⏹ Parar voz" : "🔊 Ouvir resposta"}
                          </button>
                        ) : null}
                        {item.actionLabel ? (
                          <button
                            type="button"
                            onClick={() => handleAction(item.actionTab, item.actionTo)}
                            className="btn-base btn-primary px-3 py-1 text-xs"
                          >
                            {item.actionLabel}
                          </button>
                        ) : null}
                      </div>
                    </details>
                  ))}
                </div>
              ) : activeJourney && activeStep ? (
                <div className="grid gap-4">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <button
                      type="button"
                      onClick={() => {
                        stopGuideVoice();
                        setSpeaking(false);
                        setActiveJourneyId(null);
                      }}
                      className="font-semibold text-primary underline"
                    >
                      ← Todas as jornadas
                    </button>
                    <span>
                      Etapa {stepIndex + 1} de {activeJourney.steps.length}
                    </span>
                  </div>

                  <div className="rounded-2xl border border-border bg-card p-4">
                    <h3 className="text-base font-extrabold text-foreground">{activeStep.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{activeStep.body}</p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {voiceAvailable ? (
                        <button
                          type="button"
                          onClick={() => toggleSpeak(activeStep.voiceText)}
                          className="btn-base btn-secondary px-3 py-2 text-xs"
                        >
                          {speaking ? tx("⏹ Parar narração", "⏹ Stop voice") : tx(`🔊 Ouvir em ${effectiveLang}`, `🔊 Listen in ${effectiveLang}`)}
                        </button>
                      ) : null}
                      {activeStep.actionLabel ? (
                        <button
                          type="button"
                          onClick={() => handleAction(activeStep.actionTab, activeStep.actionTo)}
                          className="btn-base btn-primary px-3 py-2 text-xs"
                        >
                          {activeStep.actionLabel}
                        </button>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      disabled={stepIndex === 0}
                      onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                      className="btn-base btn-secondary px-4 py-2 text-xs disabled:opacity-40"
                    >
                      ← Anterior
                    </button>
                    {stepIndex < activeJourney.steps.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => setStepIndex((i) => i + 1)}
                        className="btn-base btn-primary px-4 py-2 text-xs"
                      >
                        Próximo →
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          markCompleted(activeJourney.id);
                          stopGuideVoice();
                          setSpeaking(false);
                          setActiveJourneyId(null);
                        }}
                        className="btn-base btn-primary px-4 py-2 text-xs"
                      >
                        ✓ Concluir jornada
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="grid gap-2.5">
                  <p className="text-xs text-muted-foreground">
                    Escolha uma jornada abaixo. Você pode ouvir cada explicação no seu idioma nativo sem gastar minutos.
                  </p>
                  {TOURISTTALK_JOURNEYS.map((j) => {
                    const done = state.completedJourneys.includes(j.id);
                    return (
                      <button
                        key={j.id}
                        type="button"
                        onClick={() => startJourney(j.id)}
                        className="flex items-start justify-between gap-3 rounded-xl border border-border bg-card p-3 text-left transition hover:border-primary"
                      >
                        <div>
                          <p className="text-sm font-bold text-foreground">
                            {j.number}. {j.title}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">{j.summary}</p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            done ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {done ? "✓ Feita" : `${j.steps.length} etapas`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
