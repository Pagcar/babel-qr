/**
 * PagCar Guia — TouristTalk Jornadas Guiadas v1.
 * Mapeado 100% às telas, abas, botões e campos reais do TouristTalk (zero invenção de telas).
 * Persistência leve em localStorage — sem tabelas nem alterações no banco de dados.
 */

export type PainelTab = "qr" | "equipe" | "vitrine" | "uso" | "plano";

export interface GuideStep {
  id: string;
  title: string;
  body: string;
  voiceText: string;
  actionLabel?: string;
  actionTab?: PainelTab;
  actionTo?: "/painel" | "/atendimento" | "/demo" | "/app" | "/pricing";
}

export interface GuideJourney {
  id: string;
  number: number;
  title: string;
  summary: string;
  audience: "comerciante" | "turista" | "ambos";
  steps: GuideStep[];
}

export interface QuickHelpItem {
  id: string;
  question: string;
  answer: string;
  voiceText: string;
  actionLabel?: string;
  actionTab?: PainelTab;
  actionTo?: "/painel" | "/atendimento" | "/demo" | "/app" | "/pricing";
}

export const GUIDE_STORAGE_KEY = "touristtalk_pagcar_guia_v1";

export interface GuideProgressState {
  completedJourneys: string[];
  autoSpeak: boolean;
}

export const DEFAULT_GUIDE_STATE: GuideProgressState = {
  completedJourneys: [],
  autoSpeak: false,
};

export function loadGuideState(): GuideProgressState {
  if (typeof window === "undefined") return DEFAULT_GUIDE_STATE;
  try {
    const raw = window.localStorage.getItem(GUIDE_STORAGE_KEY);
    if (!raw) return DEFAULT_GUIDE_STATE;
    const parsed = JSON.parse(raw) as Partial<GuideProgressState>;
    return {
      completedJourneys: Array.isArray(parsed.completedJourneys)
        ? parsed.completedJourneys.filter((x): x is string => typeof x === "string")
        : [],
      autoSpeak: Boolean(parsed.autoSpeak),
    };
  } catch {
    return DEFAULT_GUIDE_STATE;
  }
}

export function saveGuideState(state: GuideProgressState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GUIDE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* modo privado / storage indisponível */
  }
}

export const TOURISTTALK_JOURNEYS: GuideJourney[] = [
  {
    id: "conhecendo",
    number: 1,
    title: "Conhecendo o TouristTalk",
    summary: "Entenda como funciona o tradutor de voz em tempo real via QR Code.",
    audience: "ambos",
    steps: [
      {
        id: "conhecendo-1",
        title: "Bem-vindo ao TouristTalk!",
        body: "O TouristTalk permite atender turistas estrangeiros por voz em tempo real em 27 idiomas, direto pelo celular, sem aplicativo.",
        voiceText:
          "Bem-vindo ao TouristTalk! Com ele você atende turistas estrangeiros por voz em tempo real em 27 idiomas, direto pelo celular, sem precisar instalar aplicativo.",
      },
      {
        id: "conhecendo-2",
        title: "Grátis para o turista, pré-pago para o estabelecimento",
        body: "O visitante escaneia o QR Code e conversa de graça, sem cadastro. O estabelecimento usa minutos pré-pagos somente durante o atendimento.",
        voiceText:
          "Para o turista o uso é sempre gratuito e sem cadastro. O estabelecimento só consome minutos pré-pagos enquanto estiver em atendimento.",
      },
      {
        id: "conhecendo-3",
        title: "Experimente antes de operar",
        body: "Você pode simular uma conversa real em dois celulares no ambiente gratuito de demonstração antes de imprimir seus QR Codes.",
        voiceText:
          "Você pode testar agora mesmo com um colega em dois celulares usando a demonstração gratuita.",
        actionLabel: "Abrir demonstração (/demo)",
        actionTo: "/demo",
      },
    ],
  },
  {
    id: "acesso",
    number: 2,
    title: "Cadastro e acesso (Login Único)",
    summary: "Como entrar, navegar pelos painéis e sair com segurança.",
    audience: "comerciante",
    steps: [
      {
        id: "acesso-1",
        title: "Login unificado sem cadastro paralelo",
        body: "O acesso ao TouristTalk respeita o Login Único ID Guardian e o login oficial em /auth. Ao entrar, o sistema leva você automaticamente ao painel certo.",
        voiceText:
          "O TouristTalk utiliza o login oficial integrado ao ID Guardian. Assim que você entra, a plataforma direciona automaticamente para o painel do estabelecimento ou para a central de atendimento.",
      },
      {
        id: "acesso-2",
        title: "Onde encontrar cada função",
        body: "Em /app você vê seu saldo de minutos e atalhos. Em /painel você gerencia QR Codes, equipe, página na Vitrine, uso e recargas. Em /atendimento você recebe as chamadas dos turistas.",
        voiceText:
          "Na tela Início você acompanha seu saldo de minutos. No Painel do estabelecimento você configura QR Codes, equipe, Vitrine e recargas. Na Central de Atendimento você atende os turistas.",
        actionLabel: "Ir para o Painel",
        actionTo: "/painel",
      },
      {
        id: "acesso-3",
        title: "Como sair com segurança",
        body: "No canto superior direito do Painel do estabelecimento, clique em 'Sair' sempre que encerrar o expediente em um dispositivo compartilhado.",
        voiceText:
          "Para sair da sua conta, clique no botão Sair no canto superior direito do painel, especialmente se estiver em um celular ou computador compartilhado.",
      },
    ],
  },
  {
    id: "estabelecimento",
    number: 3,
    title: "Configuração do estabelecimento",
    summary: "Cadastre seu ponto de tradução e controle sua disponibilidade.",
    audience: "comerciante",
    steps: [
      {
        id: "estab-1",
        title: "Crie seu ponto de tradução",
        body: "No primeiro acesso em /painel, informe o Nome do estabelecimento, escolha a Categoria (restaurante, hotel, quiosque, loja, etc.), confirme o País de atividade e clique em 'CRIAR QR CODE PERMANENTE'.",
        voiceText:
          "No primeiro acesso ao painel, preencha o nome do estabelecimento, escolha a categoria, confirme o país de atividade e clique em Criar QR Code Permanente.",
        actionLabel: "Abrir Painel do estabelecimento",
        actionTo: "/painel",
      },
      {
        id: "estab-2",
        title: "Fique disponível para receber turistas",
        body: "Com o ponto criado, use o botão '🟢 ESTOU DISPONÍVEL' para abrir o atendimento. Quando estiver indisponível, os turistas não conseguem chamar sua equipe.",
        voiceText:
          "Depois de criar seu ponto, clique no botão Estou Disponível para liberar as chamadas dos turistas. Quando fechar o expediente, basta marcar como indisponível.",
      },
    ],
  },
  {
    id: "vitrine",
    number: 4,
    title: "Página pública na Vitrine",
    summary: "Configure como seu negócio aparece para turistas na Vitrine TouristTalk.",
    audience: "comerciante",
    steps: [
      {
        id: "vitrine-1",
        title: "Abra a aba VITRINE no painel",
        body: "Na aba VITRINE você preenche o Nome público, Segmento, Descrição, Endereço completo (país, região, cidade, bairro e endereço) e as Comodidades do estabelecimento.",
        voiceText:
          "Abra a aba Vitrine no seu painel para preencher o nome público, segmento, descrição, endereço completo e as comodidades do seu negócio.",
        actionLabel: "Ir para aba VITRINE",
        actionTab: "vitrine",
      },
      {
        id: "vitrine-2",
        title: "Adicione contatos e publique",
        body: "Informe Telefone, WhatsApp, WeChat, Site e Instagram. Depois, ative a publicação para gerar sua página pública (/t/seu-slug) visível na Vitrine TouristTalk.",
        voiceText:
          "Preencha seus canais de contato como telefone, WhatsApp, site e Instagram. Depois ative a publicação para aparecer na Vitrine do TouristTalk.",
        actionLabel: "Revisar aba VITRINE",
        actionTab: "vitrine",
      },
    ],
  },
  {
    id: "idiomas",
    number: 5,
    title: "Idiomas, equipe e atendimento por voz",
    summary: "Atenda em 27 idiomas em tempo real sem precisar traduzir textos.",
    audience: "comerciante",
    steps: [
      {
        id: "idiomas-1",
        title: "27 idiomas já vêm ativados",
        body: "Você não precisa traduzir textos manualmente. Seu idioma principal (ex.: Português) é traduzido por voz em tempo real para 27 idiomas assim que você conversa.",
        voiceText:
          "Você não precisa traduzir textos manualmente. Os 27 idiomas já vêm prontos: você fala no seu idioma nativo e o TouristTalk traduz por voz em tempo real para o turista.",
      },
      {
        id: "idiomas-2",
        title: "Convide sua equipe na aba EQUIPE",
        body: "Na aba EQUIPE você pode convidar atendentes para ajudar a responder às chamadas de cada ponto do estabelecimento.",
        voiceText:
          "Se você tem atendentes, abra a aba Equipe para convidá-los e organizar quem atende cada ponto.",
        actionLabel: "Abrir aba EQUIPE",
        actionTab: "equipe",
      },
      {
        id: "idiomas-3",
        title: "Atenda na Central de Atendimento",
        body: "Clique em '🎧 ABRIR CENTRAL DE ATENDIMENTO' (/atendimento), deixe seu status como DISPONÍVEL e clique em 'ACEITAR ATENDIMENTO' quando um turista entrar na fila.",
        voiceText:
          "Para conversar com os turistas, abra a Central de Atendimento, deixe seu status como Disponível e clique em Aceitar Atendimento assim que chegar uma chamada.",
        actionLabel: "Abrir Central (/atendimento)",
        actionTo: "/atendimento",
      },
    ],
  },
  {
    id: "qrcode",
    number: 6,
    title: "Criar e compartilhar o QR Code",
    summary: "Gere QR Codes permanentes por ponto e coloque no seu estabelecimento.",
    audience: "comerciante",
    steps: [
      {
        id: "qr-1",
        title: "Verifique seu saldo de minutos",
        body: "Para liberar QR Codes permanentes de produção, o estabelecimento precisa ter minutos disponíveis. Se necessário, recarregue na aba RECARGA (sem assinatura recorrente).",
        voiceText:
          "Para gerar QR Codes permanentes, confirme que você tem minutos disponíveis. Se precisar, basta recarregar na aba Recarga, sem assinatura mensal.",
        actionLabel: "Ver aba RECARGA",
        actionTab: "plano",
      },
      {
        id: "qr-2",
        title: "Gere um QR Code por ponto de atendimento",
        body: "Na aba QR CODE, digite o Nome do ponto (ex.: Recepção, Mesa 4, Balcão, Piscina), vincule à equipe se desejar e clique em 'GERAR QR'.",
        voiceText:
          "Na aba QR Code, digite o nome do ponto, como Recepção, Mesa ou Balcão, e clique em Gerar QR.",
        actionLabel: "Ir para aba QR CODE",
        actionTab: "qr",
      },
      {
        id: "qr-3",
        title: "Abra, imprima ou compartilhe o link",
        body: "Clique em 'ABRIR' na tabela de QR Codes para visualizar o cartão pronto para impressão, copiar o link direto ou pausar/regenerar o código quando precisar.",
        voiceText:
          "Depois de gerar, clique em Abrir para imprimir o cartão do QR Code, copiar o link direto ou pausar o ponto quando quiser.",
        actionLabel: "Ver meus QR Codes",
        actionTab: "qr",
      },
    ],
  },
  {
    id: "turista",
    number: 7,
    title: "Como o turista utiliza",
    summary: "Veja exatamente a experiência do visitante ao escanear seu QR Code.",
    audience: "turista",
    steps: [
      {
        id: "turista-1",
        title: "Câmera do celular no QR Code",
        body: "O turista aponta a câmera do próprio celular para o QR Code impresso no balcão, mesa, quarto ou crachá e abre o endereço diretamente no navegador.",
        voiceText:
          "O turista apenas aponta a câmera do celular para o seu QR Code e abre o link direto no navegador, sem baixar nenhum aplicativo.",
      },
      {
        id: "turista-2",
        title: "Idioma detectado e fila instantânea",
        body: "A tela sugere automaticamente o idioma do celular do visitante (entre 27 opções). Ele confirma o idioma e solicita atendimento com um toque.",
        voiceText:
          "A tela já identifica o idioma do celular do turista entre 27 opções. Com um toque ele chama o atendente e acompanha a fila.",
      },
      {
        id: "turista-3",
        title: "Conversa por voz traduzida em tempo real",
        body: "Assim que o atendente aceita, o microfone é liberado: o turista fala na língua dele e ouve a resposta do estabelecimento já traduzida em voz e texto.",
        voiceText:
          "Assim que sua equipe aceita na Central de Atendimento, o turista fala no idioma dele e ouve sua resposta traduzida na hora, em voz e texto.",
        actionLabel: "Testar em dois celulares (/demo)",
        actionTo: "/demo",
      },
    ],
  },
];

export const QUICK_HELP_ITEMS: QuickHelpItem[] = [
  {
    id: "help-como-funciona",
    question: "Como funciona o TouristTalk?",
    answer:
      "O turista escaneia o QR Code do seu estabelecimento, escolhe o idioma e fala com sua equipe por voz em tempo real (27 idiomas). Para o turista é 100% grátis; você só usa minutos quando atende.",
    voiceText:
      "O turista escaneia o QR Code, escolhe o idioma e conversa por voz em tempo real com sua equipe. É grátis para o turista e você só usa minutos durante o atendimento.",
  },
  {
    id: "help-qr-code",
    question: "Como gerar e imprimir meu QR Code?",
    answer:
      "No Painel do estabelecimento, abra a aba QR CODE, informe o nome do ponto (ex.: Recepção ou Balcão) e clique em GERAR QR. Depois clique em ABRIR para imprimir ou copiar o link.",
    voiceText:
      "No painel, abra a aba QR Code, digite o nome do ponto e clique em Gerar QR. Depois clique em Abrir para imprimir ou copiar o link.",
    actionLabel: "Abrir aba QR CODE",
    actionTab: "qr",
  },
  {
    id: "help-atender",
    question: "Como ficar disponível e atender um turista?",
    answer:
      "Ative '🟢 ESTOU DISPONÍVEL' no painel e abra a Central de Atendimento (/atendimento). Deixe seu status como DISPONÍVEL e clique em ACEITAR ATENDIMENTO quando um visitante chamar.",
    voiceText:
      "Ative Estou Disponível no painel e abra a Central de Atendimento. Deixe seu status disponível e clique em Aceitar Atendimento quando chegar uma chamada.",
    actionLabel: "Abrir Central",
    actionTo: "/atendimento",
  },
  {
    id: "help-vitrine",
    question: "Como configurar minha página na Vitrine?",
    answer:
      "Abra a aba VITRINE no painel, preencha nome público, segmento, descrição, endereço, contatos (WhatsApp, telefone, site, Instagram) e ative a publicação para gerar seu link /t/seu-slug.",
    voiceText:
      "Abra a aba Vitrine no painel, preencha descrição, endereço e contatos, e ative a publicação para aparecer na Vitrine do TouristTalk.",
    actionLabel: "Abrir aba VITRINE",
    actionTab: "vitrine",
  },
  {
    id: "help-recarga",
    question: "Como recarregar minutos?",
    answer:
      "Abra a aba RECARGA no painel, escolha o pacote de minutos desejado e conclua o pagamento via Pix ou cartão. Não há mensalidade nem renovação automática.",
    voiceText:
      "Abra a aba Recarga no painel e escolha seu pacote de minutos. O saldo entra automaticamente após a confirmação do pagamento, sem assinatura mensal.",
    actionLabel: "Abrir aba RECARGA",
    actionTab: "plano",
  },
  {
    id: "help-demo",
    question: "Posso testar antes com um colega?",
    answer:
      "Sim! Acesse /demo em dois celulares (um como comerciante e outro como turista) e teste a tradução de voz gratuita de 2 minutos sem gastar seus minutos.",
    voiceText:
      "Sim! Acesse a página de demonstração em dois celulares com um colega para testar a tradução de voz gratuitamente por 2 minutos.",
    actionLabel: "Abrir demonstração",
    actionTo: "/demo",
  },
];
