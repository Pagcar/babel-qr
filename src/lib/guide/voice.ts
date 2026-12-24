/**
 * Síntese de voz nativa do navegador para o PagCar Guia (custo zero, sem consumo de minutos).
 * Degrada silenciosamente caso o navegador não suporte SpeechSynthesis.
 */

export function isGuideVoiceSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.speechSynthesis !== "undefined" &&
    typeof SpeechSynthesisUtterance !== "undefined"
  );
}

export function stopGuideVoice(): void {
  if (!isGuideVoiceSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    /* silencioso */
  }
}

function pickVoice(lang: string): SpeechSynthesisVoice | null {
  if (!isGuideVoiceSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const target = lang.toLowerCase();
  const base = target.split("-")[0] ?? target;
  return (
    voices.find((v) => v.lang.toLowerCase() === target) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(`${base}-`) || v.lang.toLowerCase() === base) ??
    null
  );
}

export function speakGuideText(
  text: string,
  lang = "pt-BR",
  callbacks?: { onStart?: () => void; onEnd?: () => void; onError?: () => void },
): boolean {
  if (!isGuideVoiceSupported() || !text.trim()) return false;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang || "pt-BR";
    utterance.rate = 1;
    const voice = pickVoice(utterance.lang);
    if (voice) utterance.voice = voice;
    utterance.onstart = () => callbacks?.onStart?.();
    utterance.onend = () => callbacks?.onEnd?.();
    utterance.onerror = () => callbacks?.onError?.();
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    callbacks?.onError?.();
    return false;
  }
}
