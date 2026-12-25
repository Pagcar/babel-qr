import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type SiteLocale = "pt-BR" | "en" | "es" | "fr" | "it" | "de" | "zh" | "ja";

/** Idiomas da interface com detecção automática do idioma nativo do navegador. */
export const SITE_LOCALES: {
  code: SiteLocale;
  short: string;
  label: string;
  flag: string;
  speechLang: string;
}[] = [
  { code: "pt-BR", short: "PT", label: "Português", flag: "🇧🇷", speechLang: "pt-BR" },
  { code: "en", short: "EN", label: "English", flag: "🇺🇸", speechLang: "en-US" },
  { code: "es", short: "ES", label: "Español", flag: "🇪🇸", speechLang: "es-ES" },
  { code: "fr", short: "FR", label: "Français", flag: "🇫🇷", speechLang: "fr-FR" },
  { code: "it", short: "IT", label: "Italiano", flag: "🇮🇹", speechLang: "it-IT" },
  { code: "de", short: "DE", label: "Deutsch", flag: "🇩🇪", speechLang: "de-DE" },
  { code: "zh", short: "中文", label: "中文 (简体)", flag: "🇨🇳", speechLang: "zh-CN" },
  { code: "ja", short: "日本語", label: "日本語", flag: "🇯🇵", speechLang: "ja-JP" },
];

const STORAGE_KEY = "tg.locale";

type Dict = Record<string, string>;

const pt: Dict = {
  "nav.airbnb": "Airbnb",
  "nav.hotels": "Hotéis",
  "nav.industries": "Segmentos",
  "nav.how": "Como funciona",
  "nav.directory": "Vitrine",
  "nav.business": "Para o seu negócio",
  "nav.travelers": "Para turistas",
  "nav.pricing": "Planos",
  "nav.installApp": "Instalar app",
  "nav.installAppMobile": "Instalar o app",
  "nav.dashboard": "Meu painel",
  "nav.login": "Entrar",
  "nav.cta": "Criar conta grátis",
  "nav.tagline": "27 Idiomas · Ecossistema ID Guardian",
  "nav.language": "Idioma",

  "hero.title": "Fale com qualquer pessoa. Em qualquer idioma.",
  "hero.subtitle":
    "Um simples QR Code transforma seu negócio em um ponto de atendimento multilíngue.",
  "hero.ctaMerchant": "CRIAR MEU QR CODE",
  "hero.ctaTourist": "SOU TURISTA",
  "hero.badge": "Um QR Code. Todos os idiomas.",

  "pitch.title": "Seu negócio não precisa falar todas as línguas do mundo.",
  "pitch.body": "Basta oferecer uma maneira para que seus clientes sejam compreendidos.",

  "demo.title": "Experimente agora",
  "demo.body": "Abra a demonstração, escolha um idioma e fale. Sem cadastro, sem cobrança.",
  "demo.cta": "EXPERIMENTE AGORA",

  "demoBlock.travelerBadge": "Você é turista?",
  "demoBlock.travelerTitle": "O atendimento pelo QR Code é 100% grátis para você.",
  "demoBlock.travelerBody": "Sem cadastro, sem baixar aplicativo, sem pagar nada. Quem usa os minutos é o estabelecimento.",
  "demoBlock.businessBadge": "Tem um negócio?",
  "demoBlock.businessTitle": "Simule uma conversa em 30 segundos, sem cadastro.",
  "demoBlock.businessBody": "Abra em dois celulares com um colega e veja o atendimento funcionando antes de criar sua conta.",
  "demoBlock.cta": "▶ Simular agora",

  "how.title": "Como funciona",
  "how.1.t": "Crie seu QR Code",
  "how.1.d": "Cadastre seu estabelecimento e gere o código em minutos.",
  "how.2.t": "Coloque no seu estabelecimento",
  "how.2.d": "Imprima e posicione na mesa, balcão ou recepção.",
  "how.3.t": "O turista escaneia",
  "how.3.d": "Sem app, sem cadastro, sem cartão.",
  "how.4.t": "O idioma é detectado",
  "how.4.d": "O celular do visitante sugere o idioma automaticamente.",
  "how.5.t": "Cada pessoa fala seu idioma",
  "how.5.d": "Você fala português, ele fala o idioma dele.",
  "how.6.t": "A tradução acontece em tempo real",
  "how.6.d": "Voz traduzida na hora, sem gravar áudio nem transcrição.",

  "segments.title": "Feito para o turismo. Pronto para qualquer negócio.",
  "segments.list":
    "Hotéis|Restaurantes|Lanchonetes|Quiosques|Comércio de praia|Ambulantes|Locadoras|Guias turísticos|Motoristas|Excursões|Museus|Eventos|Feiras|Lojas|Serviços públicos|Atendimento ao turista",

  "traveler.title": "Está viajando?",
  "traveler.body": "Não se preocupe com o idioma.",
  "traveler.steps": "ESCANEIE|FALE|OUÇA",
  "traveler.free": "Sem cadastro. Sem download obrigatório. Sem cartão. Sem cobrança.",

  "merchant.title": "Transforme seu atendimento",
  "merchant.steps": "Cadastre-se|Escolha seu plano|Pague|Crie seu QR|Imprima|Comece a atender",
  "merchant.cta": "COMEÇAR AGORA",

  "pricing.title": "Planos",
  "pricing.subtitle": "O comerciante paga. O turista nunca paga.",
  "pricing.pageTitle": "Recarga de minutos",
  "pricing.pageSubtitle":
    "Você compra minutos de tradução quando precisar. Sem assinatura, sem mensalidade e sem renovação automática. Preço na sua moeda, pague com Pix, cartão, Apple Pay ou Google Pay.",
  "pricing.freeBanner":
    "🎉 Criar conta é grátis: explore o painel e gere seu QR Code. Você só compra minutos quando for atender de verdade.",
  "pricing.translationMinutes": "minutos de tradução",
  "pricing.perMinute": "por minuto",
  "pricing.oneTime": "Pagamento único",
  "pricing.openingCheckout": "Abrindo pagamento…",
  "pricing.checkoutError": "Não foi possível abrir o pagamento.",
  "pricing.checkoutErrorRetry": "Não foi possível abrir o pagamento. Tente novamente.",
  "pricing.perMonth": "/mês",
  "pricing.minutes": "minutos por mês",
  "pricing.daily": "minutos por dia",
  "pricing.session": "min por sessão",
  "pricing.concurrent": "sessões simultâneas",
  "pricing.cta": "Comprar minutos",
  "pricing.country": "País de cobrança",
  "pricing.loading": "Carregando planos…",
  "pricing.empty": "Nenhum plano disponível para este país ainda.",

  "assistant.button": "Fale comigo no seu idioma",
  "assistant.title": "Consultor TouristTalk",
  "assistant.welcome": "Olá! Tire suas dúvidas sobre o TouristTalk no seu idioma.",
  "assistant.placeholder": "Escreva sua pergunta…",
  "assistant.reopen": "Reabrir assistente",
  "assistant.close": "Fechar",
  "assistant.send": "Enviar",

  "footer.product": "Produto",
  "footer.company": "Empresa",
  "footer.legal": "Jurídico",
  "footer.rights": "Todos os direitos reservados.",
  "footer.tagline": "Um QR Code. Todos os idiomas.",

  "banner.beta.message":
    "Ainda estamos em testes. Encontrou algo ou tem dúvidas? Envie um e-mail para",
  "banner.beta.cta": "contato@pagcar.com.br",
  "banner.beta.close": "Fechar aviso",

  "page.about.title": "Sobre o TouristTalk",
  "page.about.body":
    "TouristTalk é a plataforma de tradução em tempo real da PagCar. Nossa missão é remover a barreira do idioma do atendimento presencial — sem complexidade para o comerciante e sem nenhum atrito para o turista.",
  "page.contact.title": "Contato",
  "page.contact.body": "Fale com a nossa equipe. Respondemos em até 1 dia útil.",
  "page.privacy.title": "Privacidade",
  "page.terms.title": "Termos de uso",
};

const en: Dict = {
  "nav.airbnb": "Airbnb",
  "nav.hotels": "Hotels",
  "nav.industries": "Industries",
  "nav.how": "How it works",
  "nav.directory": "Directory",
  "nav.business": "For business",
  "nav.travelers": "For travelers",
  "nav.pricing": "Pricing",
  "nav.installApp": "Install app",
  "nav.installAppMobile": "Install the app",
  "nav.dashboard": "My dashboard",
  "nav.login": "Log in",
  "nav.cta": "Create free account",
  "nav.tagline": "27 Languages · ID Guardian Ecosystem",
  "nav.language": "Language",

  "hero.title": "Speak with anyone. In any language.",
  "hero.subtitle": "One simple QR Code turns your business into a multilingual point of service.",
  "hero.ctaMerchant": "CREATE MY QR CODE",
  "hero.ctaTourist": "I'M A TRAVELER",
  "hero.badge": "One QR Code. Every language.",

  "pitch.title": "Your business doesn't need to speak every language in the world.",
  "pitch.body": "It just needs to make every customer feel understood.",

  "demo.title": "Try it now",
  "demo.body": "Open the demo, pick a language and speak. No sign-up, no charge.",
  "demo.cta": "TRY IT NOW",

  "demoBlock.travelerBadge": "Are you a traveler?",
  "demoBlock.travelerTitle": "Service through the QR Code is 100% free for you.",
  "demoBlock.travelerBody": "No sign-up, no app, nothing to pay. The business uses the minutes.",
  "demoBlock.businessBadge": "Own a business?",
  "demoBlock.businessTitle": "Simulate a conversation in 30 seconds, no sign-up.",
  "demoBlock.businessBody": "Open it on two phones with a colleague and see it working before creating an account.",
  "demoBlock.cta": "▶ Simulate now",

  "how.title": "How it works",
  "how.1.t": "Create your QR Code",
  "how.1.d": "Register your business and generate the code in minutes.",
  "how.2.t": "Place it in your venue",
  "how.2.d": "Print it and put it on the table, counter or front desk.",
  "how.3.t": "The traveler scans it",
  "how.3.d": "No app, no sign-up, no card.",
  "how.4.t": "The language is detected",
  "how.4.d": "The visitor's phone suggests the language automatically.",
  "how.5.t": "Everyone speaks their own language",
  "how.5.d": "You speak yours, they speak theirs.",
  "how.6.t": "Translation happens in real time",
  "how.6.d": "Spoken translation instantly — no audio or transcript stored.",

  "segments.title": "Built for tourism. Ready for any business.",
  "segments.list":
    "Hotels|Restaurants|Snack bars|Kiosks|Beach vendors|Street vendors|Car rentals|Tour guides|Drivers|Excursions|Museums|Events|Fairs|Shops|Public services|Tourist info",

  "traveler.title": "Traveling?",
  "traveler.body": "Don't worry about the language.",
  "traveler.steps": "SCAN|SPEAK|LISTEN",
  "traveler.free": "No sign-up. No mandatory download. No card. No charge.",

  "merchant.title": "Transform your service",
  "merchant.steps": "Sign up|Choose a plan|Pay|Create your QR|Print it|Start serving",
  "merchant.cta": "GET STARTED",

  "pricing.title": "Pricing",
  "pricing.subtitle": "Merchants pay. Travelers never do.",
  "pricing.pageTitle": "Minute top-ups",
  "pricing.pageSubtitle":
    "Buy translation minutes whenever you need them. No subscription, no monthly fee, no auto-renewal. Prices in your currency; pay by card, Apple Pay or Google Pay.",
  "pricing.freeBanner":
    "🎉 Creating an account is free: explore the dashboard and create your QR Code. Buy minutes only when you start serving guests.",
  "pricing.translationMinutes": "translation minutes",
  "pricing.perMinute": "per minute",
  "pricing.oneTime": "One-time payment",
  "pricing.openingCheckout": "Opening checkout…",
  "pricing.checkoutError": "Could not open checkout.",
  "pricing.checkoutErrorRetry": "Could not open checkout. Please try again.",
  "pricing.perMonth": "/month",
  "pricing.minutes": "minutes per month",
  "pricing.daily": "minutes per day",
  "pricing.session": "min per session",
  "pricing.concurrent": "concurrent sessions",
  "pricing.cta": "Buy minutes",
  "pricing.country": "Billing country",
  "pricing.loading": "Loading plans…",
  "pricing.empty": "No plans available for this country yet.",

  "assistant.button": "Chat with me in your language",
  "assistant.title": "TouristTalk Advisor",
  "assistant.welcome": "Hi! Ask me anything about TouristTalk in your language.",
  "assistant.placeholder": "Type your question…",
  "assistant.reopen": "Reopen assistant",
  "assistant.close": "Close",
  "assistant.send": "Send",

  "footer.product": "Product",
  "footer.company": "Company",
  "footer.legal": "Legal",
  "footer.rights": "All rights reserved.",
  "footer.tagline": "One QR Code. Every language.",

  "banner.beta.message":
    "We're still in testing. Found something or have questions? Send an email to",
  "banner.beta.cta": "contato@pagcar.com.br",
  "banner.beta.close": "Dismiss notice",

  "page.about.title": "About TouristTalk",
  "page.about.body":
    "TouristTalk is PagCar's real-time translation platform. Our mission is to remove the language barrier from in-person service — with no complexity for the merchant and zero friction for the traveler.",
  "page.contact.title": "Contact",
  "page.contact.body": "Talk to our team. We reply within one business day.",
  "page.privacy.title": "Privacy",
  "page.terms.title": "Terms of service",
};

const es: Dict = {
  "nav.airbnb": "Airbnb",
  "nav.hotels": "Hoteles",
  "nav.industries": "Sectores",
  "nav.how": "Cómo funciona",
  "nav.directory": "Directorio",
  "nav.business": "Para negocios",
  "nav.travelers": "Para turistas",
  "nav.pricing": "Planes",
  "nav.installApp": "Instalar app",
  "nav.installAppMobile": "Instalar la app",
  "nav.dashboard": "Mi panel",
  "nav.login": "Entrar",
  "nav.cta": "Crear cuenta gratis",
  "nav.tagline": "27 Idiomas · Ecosistema ID Guardian",
  "nav.language": "Idioma",

  "hero.title": "Habla con cualquier persona. En cualquier idioma.",
  "hero.subtitle": "Un simple código QR convierte tu negocio en un punto de atención multilingüe.",
  "hero.ctaMerchant": "CREAR MI CÓDIGO QR",
  "hero.ctaTourist": "SOY TURISTA",
  "hero.badge": "Un código QR. Todos los idiomas.",
  "pitch.title": "Tu negocio no necesita hablar todos los idiomas del mundo.",
  "pitch.body": "Solo necesita ofrecer una forma para que tus clientes sean comprendidos.",
  "demo.title": "Pruébalo ahora",
  "demo.body": "Abre la demostración, elige un idioma y habla. Sin registro, sin costo.",
  "demo.cta": "PROBAR AHORA",

  "demoBlock.travelerBadge": "¿Eres turista?",
  "demoBlock.travelerTitle": "La atención por código QR es 100% gratis para ti.",
  "demoBlock.travelerBody": "Sin registro, sin descargar app, sin pagar nada. El establecimiento usa los minutos.",
  "demoBlock.businessBadge": "¿Tienes un negocio?",
  "demoBlock.businessTitle": "Simula una conversación en 30 segundos, sin registro.",
  "demoBlock.businessBody": "Ábrelo en dos teléfonos con un colega y mira cómo funciona antes de crear tu cuenta.",
  "demoBlock.cta": "▶ Simular ahora",

  "how.title": "Cómo funciona",
  "how.1.t": "Crea tu código QR",
  "how.1.d": "Registra tu negocio y genera el código en minutos.",
  "how.2.t": "Colócalo en tu local",
  "how.2.d": "Imprímelo y ponlo en la mesa, mostrador o recepción.",
  "how.3.t": "El turista lo escanea",
  "how.3.d": "Sin app, sin registro, sin tarjeta.",
  "how.4.t": "El idioma se detecta solo",
  "how.4.d": "El teléfono del visitante sugiere el idioma automáticamente.",
  "how.5.t": "Cada persona habla su idioma",
  "how.5.d": "Tú hablas el tuyo, el cliente habla el suyo.",
  "how.6.t": "Traducción en tiempo real",
  "how.6.d": "Voz traducida al instante, sin guardar audio ni transcripción.",
  "segments.title": "Hecho para el turismo. Listo para cualquier negocio.",
  "segments.list": "Hoteles|Restaurantes|Cafeterías|Quioscos|Playas|Alquiler de autos|Guías turísticos|Conductores|Excursiones|Museos|Eventos|Ferias|Tiendas|Servicios públicos|Información turística",
  "traveler.title": "¿De viaje?",
  "traveler.body": "No te preocupes por el idioma.",
  "traveler.steps": "ESCANEA|HABLA|ESCUCHA",
  "traveler.free": "Sin registro. Sin descarga obligatoria. Sin tarjeta. Sin costo.",
  "merchant.title": "Transforma tu atención",
  "merchant.steps": "Regístrate|Elige tu paquete|Paga|Crea tu QR|Imprime|Empieza a atender",
  "merchant.cta": "EMPEZAR AHORA",

  "pricing.title": "Planes",
  "pricing.subtitle": "El comercio paga. El turista nunca paga.",
  "pricing.pageTitle": "Recarga de minutos",
  "pricing.pageSubtitle":
    "Compra minutos de traducción cuando los necesites. Sin suscripción, sin cuota mensual ni renovación automática. Precios en tu moneda; paga con tarjeta, Apple Pay o Google Pay.",
  "pricing.freeBanner":
    "🎉 Crear una cuenta es gratis: explora el panel y genera tu código QR. Solo compras minutos cuando empieces a atender.",
  "pricing.translationMinutes": "minutos de traducción",
  "pricing.perMinute": "por minuto",
  "pricing.oneTime": "Pago único",
  "pricing.openingCheckout": "Abriendo pago…",
  "pricing.checkoutError": "No se pudo abrir el pago.",
  "pricing.checkoutErrorRetry": "No se pudo abrir el pago. Inténtalo de nuevo.",
  "pricing.perMonth": "/mes",
  "pricing.minutes": "minutos por mes",
  "pricing.daily": "minutos por día",
  "pricing.session": "min por sesión",
  "pricing.concurrent": "sesiones simultáneas",
  "pricing.cta": "Comprar minutos",
  "pricing.country": "País de facturación",
  "pricing.loading": "Cargando planes…",
  "pricing.empty": "Aún no hay planes disponibles para este país.",

  "assistant.button": "Habla conmigo en tu idioma",
  "assistant.title": "Asesor TouristTalk",
  "assistant.welcome": "¡Hola! Resuelve tus dudas sobre TouristTalk en tu idioma.",
  "assistant.placeholder": "Escribe tu pregunta…",
  "assistant.reopen": "Reabrir asistente",
  "assistant.close": "Cerrar",
  "assistant.send": "Enviar",

  "footer.product": "Producto",
  "footer.company": "Empresa",
  "footer.legal": "Legal",
  "footer.rights": "Todos los derechos reservados.",
  "footer.tagline": "Un código QR. Todos los idiomas.",
  "banner.beta.message": "Seguimos mejorando. ¿Encontraste algo o tienes dudas? Escribe a",
  "banner.beta.cta": "contato@pagcar.com.br",
  "banner.beta.close": "Cerrar aviso",
  "page.about.title": "Sobre TouristTalk",
  "page.about.body": "TouristTalk es la plataforma de traducción en tiempo real de PagCar para atención presencial sin barreras de idioma.",
  "page.contact.title": "Contacto",
  "page.contact.body": "Habla con nuestro equipo. Respondemos en hasta 1 día hábil.",
  "page.privacy.title": "Privacidad",
  "page.terms.title": "Términos de uso",
};

const fr: Dict = {
  "nav.airbnb": "Airbnb",
  "nav.hotels": "Hôtels",
  "nav.industries": "Secteurs",
  "nav.how": "Comment ça marche",
  "nav.directory": "Annuaire",
  "nav.business": "Pour les pros",
  "nav.travelers": "Pour les voyageurs",
  "nav.pricing": "Tarifs",
  "nav.installApp": "Installer l'app",
  "nav.installAppMobile": "Installer l'application",
  "nav.dashboard": "Mon tableau",
  "nav.login": "Connexion",
  "nav.cta": "Créer un compte gratuit",
  "nav.tagline": "27 Langues · Écosystème ID Guardian",
  "nav.language": "Langue",

  "hero.title": "Parlez à tout le monde. Dans toutes les langues.",
  "hero.subtitle": "Un simple QR Code transforme votre établissement en point d'accueil multilingue.",
  "hero.ctaMerchant": "CRÉER MON QR CODE",
  "hero.ctaTourist": "JE SUIS VOYAGEUR",
  "hero.badge": "Un QR Code. Toutes les langues.",
  "pitch.title": "Votre équipe n'a pas besoin de parler toutes les langues.",
  "pitch.body": "Il suffit d'offrir un moyen simple pour comprendre chaque client.",
  "demo.title": "Essayez maintenant",
  "demo.body": "Ouvrez la démo, choisissez une langue et parlez. Sans inscription, sans frais.",
  "demo.cta": "ESSAYER MAINTENANT",

  "demoBlock.travelerBadge": "Vous êtes voyageur ?",
  "demoBlock.travelerTitle": "L'accueil par QR Code est 100 % gratuit pour vous.",
  "demoBlock.travelerBody": "Sans inscription, sans application, rien à payer. C'est l'établissement qui utilise les minutes.",
  "demoBlock.businessBadge": "Vous avez un établissement ?",
  "demoBlock.businessTitle": "Simulez une conversation en 30 secondes, sans inscription.",
  "demoBlock.businessBody": "Ouvrez-le sur deux téléphones avec un collègue et testez en direct avant de créer votre compte.",
  "demoBlock.cta": "▶ Simuler maintenant",

  "how.title": "Comment ça marche",
  "how.1.t": "Créez votre QR Code",
  "how.1.d": "Inscrivez votre établissement et générez le code en quelques minutes.",
  "how.2.t": "Placez-le sur place",
  "how.2.d": "Imprimez-le et posez-le sur la table, le comptoir ou la réception.",
  "how.3.t": "Le voyageur scanne",
  "how.3.d": "Sans app, sans inscription, sans carte.",
  "how.4.t": "Langue détectée",
  "how.4.d": "Le téléphone du visiteur propose automatiquement sa langue.",
  "how.5.t": "Chacun parle sa langue",
  "how.5.d": "Vous parlez la vôtre, il parle la sienne.",
  "how.6.t": "Traduction en temps réel",
  "how.6.d": "Voix traduite instantanément, sans enregistrement ni stockage.",
  "segments.title": "Conçu pour le tourisme. Prêt pour tout commerce.",
  "segments.list": "Hôtels|Restaurants|Cafés|Kiosques|Plages|Locations|Guides|Chauffeurs|Excursions|Musées|Événements|Salons|Boutiques|Services publics|Office de tourisme",
  "traveler.title": "En voyage ?",
  "traveler.body": "Ne vous souciez plus de la langue.",
  "traveler.steps": "SCANNEZ|PARLEZ|ÉCOUTEZ",
  "traveler.free": "Sans inscription. Sans téléchargement. Sans carte. Gratuit.",
  "merchant.title": "Transformez votre accueil",
  "merchant.steps": "Inscrivez-vous|Choisissez un pack|Payez|Créez votre QR|Imprimez|Accueillez",
  "merchant.cta": "COMMENCER",

  "pricing.title": "Tarifs",
  "pricing.subtitle": "L'établissement paie. Le voyageur ne paie jamais.",
  "pricing.pageTitle": "Recharge de minutes",
  "pricing.pageSubtitle":
    "Achetez des minutes de traduction quand vous en avez besoin. Sans abonnement, sans frais mensuels et sans renouvellement automatique. Prix dans votre devise ; payez par carte, Apple Pay ou Google Pay.",
  "pricing.freeBanner":
    "🎉 La création de compte est gratuite : explorez le tableau de bord et générez votre QR Code. Achetez des minutes uniquement quand vous accueillez vos clients.",
  "pricing.translationMinutes": "minutes de traduction",
  "pricing.perMinute": "par minute",
  "pricing.oneTime": "Paiement unique",
  "pricing.openingCheckout": "Ouverture du paiement…",
  "pricing.checkoutError": "Impossible d'ouvrir le paiement.",
  "pricing.checkoutErrorRetry": "Impossible d'ouvrir le paiement. Veuillez réessayer.",
  "pricing.perMonth": "/mois",
  "pricing.minutes": "minutes par mois",
  "pricing.daily": "minutes par jour",
  "pricing.session": "min par session",
  "pricing.concurrent": "sessions simultanées",
  "pricing.cta": "Acheter des minutes",
  "pricing.country": "Pays de facturation",
  "pricing.loading": "Chargement des offres…",
  "pricing.empty": "Aucune offre disponible pour ce pays pour le moment.",

  "assistant.button": "Parlez-moi dans votre langue",
  "assistant.title": "Conseiller TouristTalk",
  "assistant.welcome": "Bonjour ! Posez vos questions sur TouristTalk dans votre langue.",
  "assistant.placeholder": "Écrivez votre question…",
  "assistant.reopen": "Rouvrir l'assistant",
  "assistant.close": "Fermer",
  "assistant.send": "Envoyer",

  "footer.product": "Produit",
  "footer.company": "Entreprise",
  "footer.legal": "Légal",
  "footer.rights": "Tous droits réservés.",
  "footer.tagline": "Un QR Code. Toutes les langues.",
  "banner.beta.message": "Une question ou un retour ? Écrivez-nous à",
  "banner.beta.cta": "contato@pagcar.com.br",
  "banner.beta.close": "Fermer",
  "page.about.title": "À propos de TouristTalk",
  "page.about.body": "TouristTalk est la plateforme de traduction vocale en temps réel de PagCar.",
  "page.contact.title": "Contact",
  "page.contact.body": "Contactez notre équipe. Réponse sous 1 jour ouvré.",
  "page.privacy.title": "Confidentialité",
  "page.terms.title": "Conditions d'utilisation",
};

const it: Dict = {
  "nav.airbnb": "Airbnb",
  "nav.hotels": "Hotel",
  "nav.industries": "Settori",
  "nav.how": "Come funziona",
  "nav.directory": "Vetrina",
  "nav.business": "Per le aziende",
  "nav.travelers": "Per i viaggiatori",
  "nav.pricing": "Prezzi",
  "nav.installApp": "Installa app",
  "nav.installAppMobile": "Installa l'app",
  "nav.dashboard": "Il mio pannello",
  "nav.login": "Accedi",
  "nav.cta": "Crea account gratis",
  "nav.tagline": "27 Lingue · Ecosistema ID Guardian",
  "nav.language": "Lingua",

  "hero.title": "Parla con chiunque. In qualsiasi lingua.",
  "hero.subtitle": "Un semplice QR Code trasforma la tua attività in un punto di accoglienza multilingue.",
  "hero.ctaMerchant": "CREA IL MIO QR CODE",
  "hero.ctaTourist": "SONO UN VIAGGIATORE",
  "hero.badge": "Un QR Code. Tutte le lingue.",
  "pitch.title": "La tua attività non deve parlare tutte le lingue del mondo.",
  "pitch.body": "Basta offrire un modo semplice per capire ogni cliente.",
  "demo.title": "Provalo ora",
  "demo.body": "Apri la demo, scegli una lingua e parla. Senza registrazione, senza costi.",
  "demo.cta": "PROVA ORA",

  "demoBlock.travelerBadge": "Sei un viaggiatore?",
  "demoBlock.travelerTitle": "L'assistenza tramite QR Code è gratis al 100% per te.",
  "demoBlock.travelerBody": "Senza registrazione, senza app, nulla da pagare. I minuti sono a carico dell'attività.",
  "demoBlock.businessBadge": "Hai un'attività?",
  "demoBlock.businessTitle": "Simula una conversazione in 30 secondi, senza registrazione.",
  "demoBlock.businessBody": "Aprilo su due telefoni con un collega e provalo dal vivo prima di creare un account.",
  "demoBlock.cta": "▶ Simula ora",

  "how.title": "Come funziona",
  "how.1.t": "Crea il tuo QR Code",
  "how.1.d": "Registra la tua attività e genera il codice in pochi minuti.",
  "how.2.t": "Posizionalo nel locale",
  "how.2.d": "Stampalo e mettilo sul tavolo, bancone o reception.",
  "how.3.t": "Il turista scansiona",
  "how.3.d": "Senza app, senza registrazione, senza carta.",
  "how.4.t": "Lingua rilevata",
  "how.4.d": "Il telefono del visitatore suggerisce automaticamente la lingua.",
  "how.5.t": "Ognuno parla la propria lingua",
  "how.5.d": "Tu parli la tua, l'ospite parla la sua.",
  "how.6.t": "Traduzione in tempo reale",
  "how.6.d": "Voce tradotta all'istante, senza salvare audio o trascrizioni.",
  "segments.title": "Pensato per il turismo. Pronto per ogni attività.",
  "segments.list": "Hotel|Ristoranti|Bar|Chioschi|Spiagge|Noleggi|Guide|Autisti|Escursioni|Musei|Eventi|Fiere|Negozi|Servizi pubblici|Info turistiche",
  "traveler.title": "In viaggio?",
  "traveler.body": "Non preoccuparti della lingua.",
  "traveler.steps": "SCANSIONA|PARLA|ASCOLTA",
  "traveler.free": "Senza registrazione. Senza download. Senza carta. Gratis.",
  "merchant.title": "Trasforma l'accoglienza",
  "merchant.steps": "Registrati|Scegli il pacchetto|Paga|Crea il QR|Stampa|Inizia",
  "merchant.cta": "INIZIA ORA",

  "pricing.title": "Prezzi",
  "pricing.subtitle": "Paga l'attività. Il turista non paga mai.",
  "pricing.pageTitle": "Ricarica minuti",
  "pricing.pageSubtitle":
    "Acquista minuti di traduzione quando ti servono. Nessun abbonamento, nessun canone mensile e nessun rinnovo automatico. Prezzi nella tua valuta; paga con carta, Apple Pay o Google Pay.",
  "pricing.freeBanner":
    "🎉 Creare un account è gratuito: esplora la dashboard e genera il tuo QR Code. Acquista minuti solo quando inizi ad accogliere gli ospiti.",
  "pricing.translationMinutes": "minuti di traduzione",
  "pricing.perMinute": "al minuto",
  "pricing.oneTime": "Pagamento unico",
  "pricing.openingCheckout": "Apertura pagamento…",
  "pricing.checkoutError": "Impossibile aprire il pagamento.",
  "pricing.checkoutErrorRetry": "Impossibile aprire il pagamento. Riprova.",
  "pricing.perMonth": "/mese",
  "pricing.minutes": "minuti al mese",
  "pricing.daily": "minuti al giorno",
  "pricing.session": "min per sessione",
  "pricing.concurrent": "sessioni simultanee",
  "pricing.cta": "Acquista minuti",
  "pricing.country": "Paese di fatturazione",
  "pricing.loading": "Caricamento piani…",
  "pricing.empty": "Nessun piano disponibile per questo paese.",

  "assistant.button": "Parla con me nella tua lingua",
  "assistant.title": "Consulente TouristTalk",
  "assistant.welcome": "Ciao! Fai domande su TouristTalk nella tua lingua.",
  "assistant.placeholder": "Scrivi la tua domanda…",
  "assistant.reopen": "Riapri assistente",
  "assistant.close": "Chiudi",
  "assistant.send": "Invia",

  "footer.product": "Prodotto",
  "footer.company": "Azienda",
  "footer.legal": "Legale",
  "footer.rights": "Tutti i diritti riservati.",
  "footer.tagline": "Un QR Code. Tutte le lingue.",
  "banner.beta.message": "Domande o feedback? Scrivici a",
  "banner.beta.cta": "contato@pagcar.com.br",
  "banner.beta.close": "Chiudi",
  "page.about.title": "Chi siamo",
  "page.about.body": "TouristTalk è la piattaforma di traduzione vocale in tempo reale di PagCar.",
  "page.contact.title": "Contatti",
  "page.contact.body": "Contatta il nostro team. Rispondiamo entro 1 giorno lavorativo.",
  "page.privacy.title": "Privacy",
  "page.terms.title": "Termini di utilizzo",
};

const de: Dict = {
  "nav.airbnb": "Airbnb",
  "nav.hotels": "Hotels",
  "nav.industries": "Branchen",
  "nav.how": "So funktioniert's",
  "nav.directory": "Verzeichnis",
  "nav.business": "Für Unternehmen",
  "nav.travelers": "Für Reisende",
  "nav.pricing": "Preise",
  "nav.installApp": "App installieren",
  "nav.installAppMobile": "App installieren",
  "nav.dashboard": "Mein Dashboard",
  "nav.login": "Anmelden",
  "nav.cta": "Kostenloses Konto",
  "nav.tagline": "27 Sprachen · ID Guardian Ökosystem",
  "nav.language": "Sprache",

  "hero.title": "Sprechen Sie mit jedem. In jeder Sprache.",
  "hero.subtitle": "Ein einfacher QR-Code macht Ihr Geschäft zu einem mehrsprachigen Servicepunkt.",
  "hero.ctaMerchant": "MEINEN QR-CODE ERSTELLEN",
  "hero.ctaTourist": "ICH BIN REISENDER",
  "hero.badge": "Ein QR-Code. Alle Sprachen.",
  "pitch.title": "Ihr Team muss nicht jede Sprache der Welt sprechen.",
  "pitch.body": "Es reicht ein einfacher Weg, damit jeder Gast verstanden wird.",
  "demo.title": "Jetzt testen",
  "demo.body": "Demo öffnen, Sprache wählen und sprechen. Ohne Anmeldung, kostenlos.",
  "demo.cta": "JETZT TESTEN",

  "demoBlock.travelerBadge": "Sind Sie Reisender?",
  "demoBlock.travelerTitle": "Der Service per QR-Code ist für Sie 100 % kostenlos.",
  "demoBlock.travelerBody": "Ohne Anmeldung, ohne App, ohne Kosten. Das Geschäft nutzt die Minuten.",
  "demoBlock.businessBadge": "Haben Sie ein Geschäft?",
  "demoBlock.businessTitle": "Testen Sie ein Gespräch in 30 Sekunden, ohne Anmeldung.",
  "demoBlock.businessBody": "Öffnen Sie die Demo auf zwei Smartphones mit einem Kollegen, bevor Sie ein Konto anlegen.",
  "demoBlock.cta": "▶ Jetzt simulieren",

  "how.title": "So funktioniert's",
  "how.1.t": "QR-Code erstellen",
  "how.1.d": "Geschäft anlegen und Code in wenigen Minuten erzeugen.",
  "how.2.t": "Vor Ort platzieren",
  "how.2.d": "Ausdrucken und an Tisch, Theke oder Rezeption aufstellen.",
  "how.3.t": "Gast scannt den Code",
  "how.3.d": "Keine App, keine Anmeldung, keine Karte.",
  "how.4.t": "Sprache wird erkannt",
  "how.4.d": "Das Smartphone des Gastes schlägt automatisch seine Sprache vor.",
  "how.5.t": "Jeder spricht seine Sprache",
  "how.5.d": "Sie sprechen Ihre, der Gast spricht seine.",
  "how.6.t": "Echtzeit-Übersetzung",
  "how.6.d": "Sofortige Sprachübersetzung ohne Speicherung von Audio oder Text.",
  "segments.title": "Für den Tourismus gemacht. Bereit für jedes Geschäft.",
  "segments.list": "Hotels|Restaurants|Cafés|Kioske|Strände|Autovermietung|Reiseführer|Fahrer|Ausflüge|Museen|Events|Messen|Geschäfte|Öffentliche Dienste|Touristeninfo",
  "traveler.title": "Auf Reisen?",
  "traveler.body": "Keine Sorge wegen der Sprache.",
  "traveler.steps": "SCANNEN|SPRECHEN|HÖREN",
  "traveler.free": "Ohne Anmeldung. Ohne App-Download. Ohne Karte. Kostenlos.",
  "merchant.title": "Service neu gedacht",
  "merchant.steps": "Anmelden|Paket wählen|Bezahlen|QR erstellen|Drucken|Starten",
  "merchant.cta": "JETZT STARTEN",

  "pricing.title": "Preise",
  "pricing.subtitle": "Das Geschäft zahlt. Reisende zahlen nie.",
  "pricing.pageTitle": "Minuten aufladen",
  "pricing.pageSubtitle":
    "Kaufen Sie Übersetzungsminuten nach Bedarf. Kein Abo, keine monatliche Gebühr, keine automatische Verlängerung. Preise in Ihrer Währung; Zahlung per Karte, Apple Pay oder Google Pay.",
  "pricing.freeBanner":
    "🎉 Kostenlose Registrierung ohne Karte: Testen Sie das Dashboard und erstellen Sie Ihren QR-Code. Kaufen Sie Minuten erst, wenn Sie Gäste bedienen.",
  "pricing.translationMinutes": "Übersetzungsminuten",
  "pricing.perMinute": "pro Minute",
  "pricing.oneTime": "Einmalzahlung",
  "pricing.openingCheckout": "Zahlung wird geöffnet…",
  "pricing.checkoutError": "Zahlung konnte nicht geöffnet werden.",
  "pricing.checkoutErrorRetry": "Zahlung konnte nicht geöffnet werden. Bitte erneut versuchen.",
  "pricing.perMonth": "/Monat",
  "pricing.minutes": "Minuten pro Monat",
  "pricing.daily": "Minuten pro Tag",
  "pricing.session": "Min pro Sitzung",
  "pricing.concurrent": "gleichzeitige Sitzungen",
  "pricing.cta": "Minuten kaufen",
  "pricing.country": "Abrechnungsland",
  "pricing.loading": "Pakete werden geladen…",
  "pricing.empty": "Noch keine Pakete für dieses Land verfügbar.",

  "assistant.button": "Sprich mit mir in deiner Sprache",
  "assistant.title": "TouristTalk Berater",
  "assistant.welcome": "Hallo! Stellen Sie Ihre Fragen zu TouristTalk in Ihrer Sprache.",
  "assistant.placeholder": "Schreiben Sie Ihre Frage…",
  "assistant.reopen": "Assistent wieder öffnen",
  "assistant.close": "Schließen",
  "assistant.send": "Senden",

  "footer.product": "Produkt",
  "footer.company": "Unternehmen",
  "footer.legal": "Rechtliches",
  "footer.rights": "Alle Rechte vorbehalten.",
  "footer.tagline": "Ein QR-Code. Alle Sprachen.",
  "banner.beta.message": "Fragen oder Feedback? Schreiben Sie an",
  "banner.beta.cta": "contato@pagcar.com.br",
  "banner.beta.close": "Schließen",
  "page.about.title": "Über TouristTalk",
  "page.about.body": "TouristTalk ist die Echtzeit-Sprachübersetzungsplattform von PagCar.",
  "page.contact.title": "Kontakt",
  "page.contact.body": "Schreiben Sie unserem Team. Antwort innerhalb eines Werktags.",
  "page.privacy.title": "Datenschutz",
  "page.terms.title": "Nutzungsbedingungen",
};

const zh: Dict = {
  "nav.airbnb": "Airbnb",
  "nav.hotels": "酒店",
  "nav.industries": "行业方案",
  "nav.how": "工作原理",
  "nav.directory": "商家目录",
  "nav.business": "商家服务",
  "nav.travelers": "游客专区",
  "nav.pricing": "套餐价格",
  "nav.installApp": "安装应用",
  "nav.installAppMobile": "安装应用",
  "nav.dashboard": "我的后台",
  "nav.login": "登录",
  "nav.cta": "免费注册",
  "nav.tagline": "27种语言 · ID Guardian 生态",
  "nav.language": "语言",

  "hero.title": "与任何人无障碍对话，支持任意语言。",
  "hero.subtitle": "一个二维码，让您的门店立即支持多语言接待。",
  "hero.ctaMerchant": "创建我的二维码",
  "hero.ctaTourist": "我是游客",
  "hero.badge": "一个二维码，畅通全球语言。",
  "pitch.title": "您的团队无需精通世界所有语言。",
  "pitch.body": "只需提供简单的方式，让每位顾客都能被听懂。",
  "demo.title": "立即体验",
  "demo.body": "打开演示，选择语言即可开口对话。无需注册，完全免费。",
  "demo.cta": "立即体验",

  "demoBlock.travelerBadge": "您是游客吗？",
  "demoBlock.travelerTitle": "扫码使用翻译服务对游客 100% 免费。",
  "demoBlock.travelerBody": "无需注册，无需下载应用，无需付费。通话分钟数由商家承担。",
  "demoBlock.businessBadge": "您是商家吗？",
  "demoBlock.businessTitle": "30秒模拟真实对话，无需注册。",
  "demoBlock.businessBody": "用两部手机与同事一起测试，先体验效果再创建账号。",
  "demoBlock.cta": "▶ 立即模拟",

  "how.title": "工作原理",
  "how.1.t": "生成专属二维码",
  "how.1.d": "几分钟内完成商家登记并生成二维码。",
  "how.2.t": "摆放在店内",
  "how.2.d": "打印并放置在餐桌、收银台或前台。",
  "how.3.t": "游客扫码",
  "how.3.d": "无需应用、无需注册、无需银行卡。",
  "how.4.t": "自动识别语言",
  "how.4.d": "系统根据游客手机自动推荐母语。",
  "how.5.t": "各自说母语",
  "how.5.d": "您说您的语言，顾客说他的语言。",
  "how.6.t": "实时语音翻译",
  "how.6.d": "即时同声传译，不保存录音和文字记录。",
  "segments.title": "专为旅游打造，适用于各类门店。",
  "segments.list": "酒店|餐厅|咖啡馆|海滩摊位|租车|导游|司机|旅行团|博物馆|活动展会|商店|公共服务|游客中心",
  "traveler.title": "正在旅行？",
  "traveler.body": "不用担心语言障碍。",
  "traveler.steps": "扫码|说话|收听",
  "traveler.free": "无需注册。无需下载。无需银行卡。完全免费。",
  "merchant.title": "升级您的接待体验",
  "merchant.steps": "注册|选择分钟包|支付|生成二维码|打印|开始接待",
  "merchant.cta": "立即开始",

  "pricing.title": "套餐价格",
  "pricing.subtitle": "商家按需付费，游客永远免费。",
  "pricing.pageTitle": "翻译分钟充值",
  "pricing.pageSubtitle":
    "按需购买翻译分钟数。无订阅、无月费、无自动续费。按当地货币计价，支持银行卡、Apple Pay 或 Google Pay。",
  "pricing.freeBanner":
    "🎉 免费注册账号：先体验后台并生成您的二维码，真正开始接待游客时再购买分钟数。",
  "pricing.translationMinutes": "分钟翻译时长",
  "pricing.perMinute": "每分钟",
  "pricing.oneTime": "一次性付款",
  "pricing.openingCheckout": "正在打开支付页面…",
  "pricing.checkoutError": "无法打开支付页面。",
  "pricing.checkoutErrorRetry": "无法打开支付页面，请重试。",
  "pricing.perMonth": "/月",
  "pricing.minutes": "分钟/月",
  "pricing.daily": "分钟/天",
  "pricing.session": "分钟/次",
  "pricing.concurrent": "同时在线会话",
  "pricing.cta": "购买分钟",
  "pricing.country": "计费国家/地区",
  "pricing.loading": "正在加载套餐…",
  "pricing.empty": "该国家/地区暂无可用套餐。",

  "assistant.button": "用您的语言咨询我",
  "assistant.title": "TouristTalk 顾问",
  "assistant.welcome": "您好！欢迎用您的语言咨询关于 TouristTalk 的任何问题。",
  "assistant.placeholder": "请输入您的问题…",
  "assistant.reopen": "重新打开助手",
  "assistant.close": "关闭",
  "assistant.send": "发送",

  "footer.product": "产品",
  "footer.company": "公司",
  "footer.legal": "法律条款",
  "footer.rights": "保留所有权利。",
  "footer.tagline": "一个二维码，畅通全球语言。",
  "banner.beta.message": "如有问题或建议，请发邮件至",
  "banner.beta.cta": "contato@pagcar.com.br",
  "banner.beta.close": "关闭提示",
  "page.about.title": "关于 TouristTalk",
  "page.about.body": "TouristTalk 是 PagCar 打造的实时语音翻译平台，帮助线下服务消除语言障碍。",
  "page.contact.title": "联系我们",
  "page.contact.body": "联系我们的团队，我们将在 1 个工作日内回复。",
  "page.privacy.title": "隐私政策",
  "page.terms.title": "使用条款",
};

const ja: Dict = {
  "nav.airbnb": "Airbnb",
  "nav.hotels": "ホテル",
  "nav.industries": "業種別",
  "nav.how": "使い方",
  "nav.directory": "加盟店一覧",
  "nav.business": "事業者向け",
  "nav.travelers": "旅行者向け",
  "nav.pricing": "料金プラン",
  "nav.installApp": "アプリ追加",
  "nav.installAppMobile": "アプリをインストール",
  "nav.dashboard": "管理画面",
  "nav.login": "ログイン",
  "nav.cta": "無料アカウント作成",
  "nav.tagline": "27言語対応 · ID Guardian エコシステム",
  "nav.language": "言語",

  "hero.title": "誰とでも、どんな言語でも会話できる。",
  "hero.subtitle": "QRコード1つで、お店が多言語対応の接客窓口に変わります。",
  "hero.ctaMerchant": "QRコードを作成",
  "hero.ctaTourist": "旅行者の方はこちら",
  "hero.badge": "QRコード1つで、すべての言語へ。",
  "pitch.title": "スタッフが世界中の言語を話せる必要はありません。",
  "pitch.body": "お客様に伝わるシンプルな仕組みを用意するだけです。",
  "demo.title": "今すぐ体験",
  "demo.body": "デモを開き、言語を選んで話すだけ。登録不要・無料。",
  "demo.cta": "今すぐ体験",

  "demoBlock.travelerBadge": "旅行者の方ですか？",
  "demoBlock.travelerTitle": "QRコードからの通訳サービスは100%無料です。",
  "demoBlock.travelerBody": "登録不要・アプリ不要・料金不要。通話分数はお店側が負担します。",
  "demoBlock.businessBadge": "店舗・施設をお持ちですか？",
  "demoBlock.businessTitle": "登録不要で30秒の会話シミュレーション。",
  "demoBlock.businessBody": "同僚と2台のスマホで開き、アカウント作成前に実際の動作を体験できます。",
  "demoBlock.cta": "▶ 今すぐ試す",

  "how.title": "使い方",
  "how.1.t": "QRコードを作成",
  "how.1.d": "数分で店舗を登録し、専用QRコードを発行します。",
  "how.2.t": "店頭に設置",
  "how.2.d": "印刷してテーブル・カウンター・フロントに置くだけ。",
  "how.3.t": "お客様がスキャン",
  "how.3.d": "アプリ不要・登録不要・カード不要。",
  "how.4.t": "言語を自動認識",
  "how.4.d": "お客様のスマホ設定から母国語を自動で提案します。",
  "how.5.t": "お互い母国語で会話",
  "how.5.d": "スタッフもお客様も自分の言語のまま話せます。",
  "how.6.t": "リアルタイム音声翻訳",
  "how.6.d": "音声を即座に翻訳。音声や文字記録は保存しません。",
  "segments.title": "観光業のために設計。あらゆる店舗に対応。",
  "segments.list": "ホテル|レストラン|カフェ|売店|レンタカー|ガイド|ドライバー|ツアー|美術館|イベント|ショップ|公共サービス|観光案内",
  "traveler.title": "ご旅行中ですか？",
  "traveler.body": "言葉の心配はもう不要です。",
  "traveler.steps": "スキャン|話す|聞く",
  "traveler.free": "登録不要。アプリ不要。カード不要。完全無料。",
  "merchant.title": "インバウンド接客をアップグレード",
  "merchant.steps": "登録|パック選択|決済|QR作成|印刷|接客開始",
  "merchant.cta": "今すぐ始める",

  "pricing.title": "料金プラン",
  "pricing.subtitle": "お支払いは事業者のみ。旅行者はずっと無料です。",
  "pricing.pageTitle": "通話分数のチャージ",
  "pricing.pageSubtitle":
    "必要なときに必要な分だけ翻訳分数を購入できます。月額費用・サブスク・自動更新なし。現地通貨対応、カード・Apple Pay・Google Payでお支払いいただけます。",
  "pricing.freeBanner":
    "🎉 アカウント作成は無料：管理画面とQRコード作成を無料でお試しいただけます。実際の接客を始める際にご購入ください。",
  "pricing.translationMinutes": "分の翻訳時間",
  "pricing.perMinute": "/ 分",
  "pricing.oneTime": "買い切り（都度払い）",
  "pricing.openingCheckout": "決済画面を開いています…",
  "pricing.checkoutError": "決済画面を開けませんでした。",
  "pricing.checkoutErrorRetry": "決済画面を開けませんでした。もう一度お試しください。",
  "pricing.perMonth": "/月",
  "pricing.minutes": "分/月",
  "pricing.daily": "分/日",
  "pricing.session": "分/回",
  "pricing.concurrent": "同時セッション",
  "pricing.cta": "分数を購入",
  "pricing.country": "請求国",
  "pricing.loading": "プランを読み込み中…",
  "pricing.empty": "この国のプランはまだありません。",

  "assistant.button": "あなたの言語で相談する",
  "assistant.title": "TouristTalk アドバイザー",
  "assistant.welcome": "こんにちは！TouristTalkについてご希望の言語でお気軽にご質問ください。",
  "assistant.placeholder": "質問を入力してください…",
  "assistant.reopen": "アシスタントを再度開く",
  "assistant.close": "閉じる",
  "assistant.send": "送信",

  "footer.product": "製品",
  "footer.company": "企業情報",
  "footer.legal": "法的情報",
  "footer.rights": "All rights reserved.",
  "footer.tagline": "QRコード1つで、すべての言語へ。",
  "banner.beta.message": "ご質問・ご意見はこちらまで：",
  "banner.beta.cta": "contato@pagcar.com.br",
  "banner.beta.close": "閉じる",
  "page.about.title": "TouristTalkについて",
  "page.about.body": "TouristTalkは、対面接客の言葉の壁をなくすPagCarのリアルタイム音声翻訳プラットフォームです。",
  "page.contact.title": "お問い合わせ",
  "page.contact.body": "チームへのお問い合わせ。1営業日以内にご返信します。",
  "page.privacy.title": "プライバシー",
  "page.terms.title": "利用規約",
};

const DICTS: Record<SiteLocale, Dict> = { "pt-BR": pt, en, es, fr, it, de, zh, ja };

export function detectLocale(): SiteLocale {
  if (typeof navigator === "undefined") return "pt-BR";
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const raw of langs) {
    const l = (raw || "").toLowerCase();
    if (l.startsWith("pt")) return "pt-BR";
    if (l.startsWith("es")) return "es";
    if (l.startsWith("fr")) return "fr";
    if (l.startsWith("it")) return "it";
    if (l.startsWith("de")) return "de";
    if (l.startsWith("zh")) return "zh";
    if (l.startsWith("ja")) return "ja";
    if (l.startsWith("en")) return "en";
  }
  return "en";
}

interface I18nValue {
  locale: SiteLocale;
  speechLang: string;
  setLocale: (l: SiteLocale) => void;
  t: (key: string) => string;
  list: (key: string) => string[];
  /** Texto inline: devolve `pt` para pt-BR e `en` para os demais idiomas (compatível com telas existentes). */
  tx: (pt: string, en: string) => string;
  /** Texto inline multi-idioma com fallback automático para inglês e português. */
  txMap: (map: Partial<Record<SiteLocale, string>> & { "pt-BR": string; en: string }) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  // SSR renders pt-BR; o idioma real é aplicado após hidratação para evitar mismatch.
  const [locale, setLocaleState] = useState<SiteLocale>("pt-BR");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY) as SiteLocale | null;
    const next = stored && DICTS[stored] ? stored : detectLocale();
    setLocaleState(next);
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((l: SiteLocale) => {
    setLocaleState(l);
    try {
      window.localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* storage indisponível */
    }
  }, []);

  const value = useMemo<I18nValue>(() => {
    const dict = DICTS[locale] ?? pt;
    const t = (key: string) => dict[key] ?? DICTS["en"][key] ?? DICTS["pt-BR"][key] ?? key;
    const speechLang = SITE_LOCALES.find((x) => x.code === locale)?.speechLang ?? "pt-BR";
    return {
      locale,
      speechLang,
      setLocale,
      t,
      list: (key: string) => t(key).split("|"),
      tx: (ptText: string, enText: string) => (locale === "pt-BR" ? ptText : enText),
      txMap: (map) => map[locale] ?? map.en ?? map["pt-BR"],
    };
  }, [locale, setLocale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n precisa estar dentro de I18nProvider");
  return ctx;
}
