/**
 * Guia de Voz Dinâmico (Web Speech Synthesis nativa do navegador).
 *
 * - Custo R$ 0,00: usa exclusivamente `window.speechSynthesis` do aparelho do usuário,
 *   sem chamar Azure Speech e sem consumir minutos da conversa.
 * - Fala no idioma nativo de cada participante (`sourceLanguage`).
 * - Prioridade absoluta de áudio: `stopVoiceGuide()` cancela imediatamente qualquer
 *   instrução antes da gravação, revisão ou reprodução da tradução real.
 */

export type VoiceGuideKey =
  | "welcome_intro"
  | "incoming_call"
  | "connected_your_turn"
  | "recording_hint"
  | "draft_ready"
  | "sent_waiting"
  | "other_speaking"
  | "received_tap_to_play"
  | "idle_reminder"
  | "inactivity_warning"
  | "busy_cannot_end"
  | "ended";

type GuideDict = Record<VoiceGuideKey, string> & {
  toggleOn: string;
  toggleOff: string;
  replayIntro: string;
};

const STORAGE_KEY = "tt_voice_guide_enabled";

const GUIDES: Record<string, GuideDict> = {
  pt: {
    welcome_intro:
      "Bem-vindo ao TouristTalk! Funciona como mensagens de voz traduzidas: quando for a sua vez, toque no botão verde para falar, depois toque na seta verde para enviar e aguarde a resposta traduzida.",
    incoming_call: "Chamada recebida. Toque em aceitar para iniciar a conversa.",
    connected_your_turn: "Conectado! Agora é a sua vez. Toque no botão verde para falar.",
    recording_hint: "Gravando. Toque na seta verde para enviar, na pausa para revisar ou na lixeira para apagar.",
    draft_ready: "Gravação pronta. Toque em enviar para mandar, em ouvir para revisar ou na lixeira para apagar.",
    sent_waiting: "Enviado! Aguarde enquanto a outra pessoa ouve e responde.",
    other_speaking: "A outra pessoa está falando. Aguarde a tradução.",
    received_tap_to_play: "Chegou uma resposta traduzida! Toque no botão para ouvir.",
    idle_reminder: "É a sua vez. Toque no botão verde para começar a falar.",
    inactivity_warning: "A conversa está parada há algum tempo. Toque em continuar para não encerrar.",
    busy_cannot_end: "Há uma tradução em andamento. Aguarde concluir antes de encerrar.",
    ended: "A conversa terminou.",
    toggleOn: "Guia de voz",
    toggleOff: "Guia silenciado",
    replayIntro: "Ouvir instruções",
  },
  en: {
    welcome_intro:
      "Welcome to TouristTalk! It works like translated voice messages: when it is your turn, tap the green button to speak, then tap the green arrow to send and wait for the translated reply.",
    incoming_call: "Incoming call. Tap accept to start the conversation.",
    connected_your_turn: "Connected! It is your turn. Tap the green button to speak.",
    recording_hint: "Recording. Tap the green arrow to send, pause to review, or trash to delete.",
    draft_ready: "Recording ready. Tap send to deliver, listen to review, or trash to delete.",
    sent_waiting: "Sent! Wait while the other person listens and replies.",
    other_speaking: "The other person is speaking. Please wait for the translation.",
    received_tap_to_play: "You received a translated reply! Tap the button to listen.",
    idle_reminder: "It is your turn. Tap the green button to start speaking.",
    inactivity_warning: "The conversation has been idle for a while. Tap continue to keep it open.",
    busy_cannot_end: "A translation is in progress. Please wait for it to finish before ending.",
    ended: "The conversation has ended.",
    toggleOn: "Voice guide",
    toggleOff: "Guide muted",
    replayIntro: "Hear instructions",
  },
  es: {
    welcome_intro:
      "¡Bienvenido a TouristTalk! Funciona como mensajes de voz traducidos: cuando sea tu turno, toca el botón verde para hablar, luego la flecha verde para enviar y espera la respuesta traducida.",
    incoming_call: "Llamada entrante. Toca aceptar para iniciar la conversación.",
    connected_your_turn: "¡Conectado! Es tu turno. Toca el botón verde para hablar.",
    recording_hint: "Grabando. Toca la flecha verde para enviar, pausa para revisar o la papelera para borrar.",
    draft_ready: "Grabación lista. Toca enviar para mandar, escuchar para revisar o la papelera para borrar.",
    sent_waiting: "¡Enviado! Espera mientras la otra persona escucha y responde.",
    other_speaking: "La otra persona está hablando. Espera la traducción.",
    received_tap_to_play: "¡Llegó una respuesta traducida! Toca el botón para escuchar.",
    idle_reminder: "Es tu turno. Toca el botón verde para empezar a hablar.",
    inactivity_warning: "La conversación lleva un tiempo sin actividad. Toca continuar para no cerrarla.",
    busy_cannot_end: "Hay una traducción en curso. Espera a que termine antes de cerrar.",
    ended: "La conversación ha terminado.",
    toggleOn: "Guía de voz",
    toggleOff: "Guía silenciada",
    replayIntro: "Oír instrucciones",
  },
  fr: {
    welcome_intro:
      "Bienvenue sur TouristTalk ! Cela fonctionne par messages vocaux traduits : à votre tour, appuyez sur le bouton vert pour parler, puis sur la flèche verte pour envoyer et attendez la réponse traduite.",
    incoming_call: "Appel entrant. Appuyez sur accepter pour démarrer la conversation.",
    connected_your_turn: "Connecté ! C'est à votre tour. Appuyez sur le bouton vert pour parler.",
    recording_hint: "Enregistrement. Appuyez sur la flèche verte pour envoyer, pause pour réécouter ou corbeille pour effacer.",
    draft_ready: "Enregistrement prêt. Appuyez sur envoyer, écouter pour vérifier ou corbeille pour effacer.",
    sent_waiting: "Envoyé ! Patientez pendant que l'autre personne écoute et répond.",
    other_speaking: "L'autre personne parle. Attendez la traduction.",
    received_tap_to_play: "Une réponse traduite est arrivée ! Appuyez sur le bouton pour écouter.",
    idle_reminder: "C'est à votre tour. Appuyez sur le bouton vert pour parler.",
    inactivity_warning: "La conversation est inactive depuis un moment. Appuyez sur continuer pour ne pas la fermer.",
    busy_cannot_end: "Une traduction est en cours. Attendez la fin avant de quitter.",
    ended: "La conversation est terminée.",
    toggleOn: "Guide vocal",
    toggleOff: "Guide coupé",
    replayIntro: "Écouter les instructions",
  },
  it: {
    welcome_intro:
      "Benvenuto su TouristTalk! Funziona con messaggi vocali tradotti: quando è il tuo turno, tocca il pulsante verde per parlare, poi la freccia verde per inviare e attendi la risposta tradotta.",
    incoming_call: "Chiamata in arrivo. Tocca accetta per iniziare la conversazione.",
    connected_your_turn: "Connesso! È il tuo turno. Tocca il pulsante verde per parlare.",
    recording_hint: "Registrazione in corso. Tocca la freccia verde per inviare, pausa per riascoltare o cestino per eliminare.",
    draft_ready: "Registrazione pronta. Tocca invia, ascolta per rivedere o cestino per eliminare.",
    sent_waiting: "Inviato! Attendi mentre l'altra persona ascolta e risponde.",
    other_speaking: "L'altra persona sta parlando. Attendi la traduzione.",
    received_tap_to_play: "È arrivata una risposta tradotta! Tocca il pulsante per ascoltare.",
    idle_reminder: "È il tuo turno. Tocca il pulsante verde per iniziare a parlare.",
    inactivity_warning: "La conversazione è ferma da un po'. Tocca continua per non chiuderla.",
    busy_cannot_end: "Traduzione in corso. Attendi il completamento prima di chiudere.",
    ended: "La conversazione è terminata.",
    toggleOn: "Guida vocale",
    toggleOff: "Guida disattivata",
    replayIntro: "Ascolta istruzioni",
  },
  de: {
    welcome_intro:
      "Willkommen bei TouristTalk! Es funktioniert wie übersetzte Sprachnachrichten: Wenn Sie dran sind, tippen Sie zum Sprechen auf den grünen Knopf, dann auf den grünen Pfeil zum Senden und warten Sie auf die Antwort.",
    incoming_call: "Eingehender Anruf. Tippen Sie auf Annehmen, um das Gespräch zu starten.",
    connected_your_turn: "Verbunden! Sie sind dran. Tippen Sie auf den grünen Knopf zum Sprechen.",
    recording_hint: "Aufnahme läuft. Grüner Pfeil zum Senden, Pause zum Anhören oder Papierkorb zum Löschen.",
    draft_ready: "Aufnahme bereit. Tippen Sie auf Senden, Anhören zum Prüfen oder Papierkorb zum Löschen.",
    sent_waiting: "Gesendet! Bitte warten Sie, während die andere Person zuhört und antwortet.",
    other_speaking: "Die andere Person spricht gerade. Bitte warten Sie auf die Übersetzung.",
    received_tap_to_play: "Eine übersetzte Antwort ist da! Tippen Sie auf den Knopf zum Anhören.",
    idle_reminder: "Sie sind dran. Tippen Sie auf den grünen Knopf, um zu sprechen.",
    inactivity_warning: "Das Gespräch ist seit einiger Zeit inaktiv. Tippen Sie auf Weiter, um es offen zu halten.",
    busy_cannot_end: "Eine Übersetzung läuft noch. Bitte warten Sie bis zum Abschluss.",
    ended: "Das Gespräch wurde beendet.",
    toggleOn: "Sprachführung",
    toggleOff: "Führung stumm",
    replayIntro: "Anleitung anhören",
  },
  ja: {
    welcome_intro:
      "TouristTalkへようこそ。翻訳されたボイスメッセージのように使います。あなたの番になったら緑のボタンで話し、緑の矢印で送信して、相手の翻訳をお待ちください。",
    incoming_call: "着信があります。応答をタップして会話を始めてください。",
    connected_your_turn: "接続しました。あなたの番です。緑のボタンをタップして話してください。",
    recording_hint: "録音中。緑の矢印で送信、一時停止で確認、ゴミ箱で削除できます。",
    draft_ready: "録音完了。送信で送る、再生で確認、ゴミ箱で削除できます。",
    sent_waiting: "送信しました。相手が聞いて返信するまでお待ちください。",
    other_speaking: "相手が話しています。翻訳をお待ちください。",
    received_tap_to_play: "翻訳が届きました。ボタンをタップして聞いてください。",
    idle_reminder: "あなたの番です。緑のボタンをタップして話してください。",
    inactivity_warning: "しばらく操作がありません。続けるをタップして会話を維持してください。",
    busy_cannot_end: "翻訳が進行中です。完了してから終了してください。",
    ended: "会話が終了しました。",
    toggleOn: "音声ガイド",
    toggleOff: "ガイド消音",
    replayIntro: "説明を聞く",
  },
  zh: {
    welcome_intro:
      "欢迎使用 TouristTalk！它就像翻译语音消息：轮到您时，点击绿色按钮说话，再点击绿色箭头发送，然后等待对方的翻译回复。",
    incoming_call: "收到通话请求。点击接受即可开始对话。",
    connected_your_turn: "已连接！轮到您了。点击绿色按钮开始说话。",
    recording_hint: "正在录音。点击绿色箭头发送，暂停试听，或垃圾桶删除。",
    draft_ready: "录音完成。点击发送、试听或垃圾桶删除。",
    sent_waiting: "已发送！请等待对方收听并回复。",
    other_speaking: "对方正在说话，请等待翻译。",
    received_tap_to_play: "收到翻译回复！点击按钮收听。",
    idle_reminder: "轮到您了。点击绿色按钮开始说话。",
    inactivity_warning: "对话已静置一段时间。请点击继续以保持通话。",
    busy_cannot_end: "正在翻译中，请等待完成后再结束对话。",
    ended: "对话已结束。",
    toggleOn: "语音引导",
    toggleOff: "引导已静音",
    replayIntro: "收听说明",
  },
  ko: {
    welcome_intro:
      "TouristTalk에 오신 것을 환영합니다! 번역된 음성 메시지처럼 사용합니다. 차례가 되면 초록색 버튼을 눌러 말하고, 초록 화살표로 보낸 뒤 번역된 답변을 기다리세요.",
    incoming_call: "호출이 왔습니다. 수락을 눌러 대화를 시작하세요.",
    connected_your_turn: "연결되었습니다! 이제 말씀하실 차례입니다. 초록색 버튼을 눌러 말하세요.",
    recording_hint: "녹음 중입니다. 초록 화살표로 전송, 일시정지로 확인, 휴지통으로 삭제할 수 있습니다.",
    draft_ready: "녹음이 준비되었습니다. 전송, 듣기 또는 삭제를 선택하세요.",
    sent_waiting: "전송되었습니다! 상대방이 듣고 답할 때까지 기다려 주세요.",
    other_speaking: "상대방이 말하고 있습니다. 번역을 기다려 주세요.",
    received_tap_to_play: "번역된 답변이 도착했습니다! 버튼을 눌러 들어보세요.",
    idle_reminder: "말씀하실 차례입니다. 초록색 버튼을 눌러 시작하세요.",
    inactivity_warning: "잠시 대화가 멈춰 있습니다. 종료되지 않도록 계속하기를 눌러 주세요.",
    busy_cannot_end: "번역이 진행 중입니다. 완료된 후 종료해 주세요.",
    ended: "대화가 종료되었습니다.",
    toggleOn: "음성 안내",
    toggleOff: "안내 음소거",
    replayIntro: "안내 다시 듣기",
  },
  ar: {
    welcome_intro:
      "مرحبًا بك في TouristTalk! يعمل مثل الرسائل الصوتية المترجمة: عندما يحين دورك، اضغط على الزر الأخضر للتحدث، ثم السهم الأخضر للإرسال وانتظر الرد المترجم.",
    incoming_call: "مكالمة واردة. اضغط على قبول لبدء المحادثة.",
    connected_your_turn: "تم الاتصال! حان دورك الآن. اضغط على الزر الأخضر للتحدث.",
    recording_hint: "جارٍ التسجيل. اضغط على السهم الأخضر للإرسال، أو الإيقاف للمراجعة، أو السلة للحذف.",
    draft_ready: "التسجيل جاهز. اضغط إرسال، أو استماع للمراجعة، أو السلة للحذف.",
    sent_waiting: "تم الإرسال! انتظر بينما يستمع الطرف الآخر ويرد.",
    other_speaking: "الشخص الآخر يتحدث الآن. يرجى انتظار الترجمة.",
    received_tap_to_play: "وصل رد مترجم! اضغط على الزر للاستماع.",
    idle_reminder: "حان دورك. اضغط على الزر الأخضر لبدء التحدث.",
    inactivity_warning: "المحادثة متوقفة منذ فترة. اضغط على متابعة حتى لا تنتهي.",
    busy_cannot_end: "الترجمة قيد التنفيذ. يرجى الانتظار حتى تكتمل قبل الإنهاء.",
    ended: "انتهت المحادثة.",
    toggleOn: "دليل صوتي",
    toggleOff: "الدليل صامت",
    replayIntro: "سماع التعليمات",
  },
  ru: {
    welcome_intro:
      "Добро пожаловать в TouristTalk! Это работает как переводимые голосовые сообщения: в свою очередь нажмите зелёную кнопку, чтобы говорить, затем зелёную стрелку для отправки и дождитесь ответа.",
    incoming_call: "Входящий вызов. Нажмите «Принять», чтобы начать разговор.",
    connected_your_turn: "Подключено! Ваша очередь. Нажмите зелёную кнопку, чтобы говорить.",
    recording_hint: "Идёт запись. Зелёная стрелка — отправить, пауза — прослушать, корзина — удалить.",
    draft_ready: "Запись готова. Нажмите отправить, прослушать или корзину для удаления.",
    sent_waiting: "Отправлено! Подождите, пока собеседник прослушает и ответит.",
    other_speaking: "Собеседник говорит. Пожалуйста, дождитесь перевода.",
    received_tap_to_play: "Пришёл переведённый ответ! Нажмите кнопку, чтобы прослушать.",
    idle_reminder: "Ваша очередь. Нажмите зелёную кнопку, чтобы говорить.",
    inactivity_warning: "Разговор неактивен некоторое время. Нажмите «Продолжить», чтобы не завершать его.",
    busy_cannot_end: "Идёт перевод. Подождите завершения, прежде чем закрыть разговор.",
    ended: "Разговор завершён.",
    toggleOn: "Голосовой гид",
    toggleOff: "Гид выключен",
    replayIntro: "Прослушать инструкцию",
  },
};

function baseLang(locale: string): string {
  return (locale || "en").trim().toLowerCase().split(/[-_]/)[0] || "en";
}

function dictFor(locale: string): GuideDict {
  return GUIDES[baseLang(locale)] ?? GUIDES.en;
}

export function getVoiceGuideText(key: VoiceGuideKey, locale: string): string {
  return dictFor(locale)[key];
}

export function getVoiceGuideToggleLabel(locale: string, enabled: boolean): string {
  const d = dictFor(locale);
  return enabled ? d.toggleOn : d.toggleOff;
}

export function getVoiceGuideReplayLabel(locale: string): string {
  return dictFor(locale).replayIntro;
}

export function loadVoiceGuideEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return true;
    return raw !== "0" && raw !== "false";
  } catch {
    return true;
  }
}

export function saveVoiceGuideEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
  } catch {
    /* modo privado / storage bloqueado */
  }
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
}

let lastSpokenKey: string | null = null;
let lastSpokenAt = 0;

/**
 * Cancela imediatamente qualquer instrução de voz em andamento.
 * Deve ser chamado antes de gravar, revisar áudio ou tocar tradução real.
 */
export function stopVoiceGuide(): void {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    /* silencioso */
  }
}

function pickVoice(locale: string): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;
    const norm = locale.trim().toLowerCase();
    const base = baseLang(locale);
    return (
      voices.find((v) => v.lang.toLowerCase() === norm && v.localService) ??
      voices.find((v) => v.lang.toLowerCase() === norm) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(`${base}-`) && v.localService) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(`${base}-`)) ??
      voices.find((v) => baseLang(v.lang) === base) ??
      null
    );
  } catch {
    return null;
  }
}

/**
 * Fala uma instrução curta no idioma nativo do usuário usando a síntese
 * nativa do aparelho. Nunca fala `recording_hint` (para não vazar no microfone).
 */
export function speakVoiceGuide(key: VoiceGuideKey, locale: string, enabled: boolean, force = false): void {
  if (!enabled || key === "recording_hint" || !isSpeechSynthesisSupported()) return;
  const now = Date.now();
  if (!force && lastSpokenKey === key && now - lastSpokenAt < 3500) return;

  const text = getVoiceGuideText(key, locale);
  if (!text) return;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale || "en-US";
    utterance.rate = 1.02;
    utterance.pitch = 1.0;
    utterance.volume = 0.95;
    const voice = pickVoice(locale);
    if (voice) utterance.voice = voice;
    lastSpokenKey = key;
    lastSpokenAt = now;
    window.speechSynthesis.speak(utterance);
  } catch {
    /* navegadores sem síntese ativa seguem só com texto */
  }
}
