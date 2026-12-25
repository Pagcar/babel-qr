import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type SiteLocale = "pt-BR" | "en" | "es" | "fr" | "it" | "de";

/** Idiomas da interface com detecção automática do idioma nativo do navegador. */
export const SITE_LOCALES: { code: SiteLocale; label: string; flag: string; speechLang: string }[] = [
  { code: "pt-BR", label: "Português", flag: "🇧🇷", speechLang: "pt-BR" },
  { code: "en", label: "English", flag: "🇺🇸", speechLang: "en-US" },
  { code: "es", label: "Español", flag: "🇪🇸", speechLang: "es-ES" },
  { code: "fr", label: "Français", flag: "🇫🇷", speechLang: "fr-FR" },
  { code: "it", label: "Italiano", flag: "🇮🇹", speechLang: "it-IT" },
  { code: "de", label: "Deutsch", flag: "🇩🇪", speechLang: "de-DE" },
];

const STORAGE_KEY = "tg.locale";

type Dict = Record<string, string>;

const pt: Dict = {
  "nav.how": "Como funciona",
  "nav.business": "Para o seu negócio",
  "nav.travelers": "Para turistas",
  "nav.pricing": "Planos",
  "nav.login": "Entrar",
  "nav.cta": "Criar conta grátis",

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
  "pricing.perMonth": "/mês",
  "pricing.minutes": "minutos por mês",
  "pricing.daily": "minutos por dia",
  "pricing.session": "min por sessão",
  "pricing.concurrent": "sessões simultâneas",
  "pricing.cta": "Comprar minutos",
  "pricing.country": "País de cobrança",
  "pricing.loading": "Carregando planos…",
  "pricing.empty": "Nenhum plano disponível para este país ainda.",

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
  "nav.how": "How it works",
  "nav.business": "For business",
  "nav.travelers": "For travelers",
  "nav.pricing": "Pricing",
  "nav.login": "Log in",
  "nav.cta": "Create free account",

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
  "pricing.perMonth": "/month",
  "pricing.minutes": "minutes per month",
  "pricing.daily": "minutes per day",
  "pricing.session": "min per session",
  "pricing.concurrent": "concurrent sessions",
  "pricing.cta": "Buy minutes",
  "pricing.country": "Billing country",
  "pricing.loading": "Loading plans…",
  "pricing.empty": "No plans available for this country yet.",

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
  "nav.how": "Cómo funciona",
  "nav.business": "Para negocios",
  "nav.travelers": "Para turistas",
  "nav.pricing": "Planes",
  "nav.login": "Entrar",
  "nav.cta": "Crear cuenta gratis",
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
  "pricing.perMonth": "/mes",
  "pricing.minutes": "minutos por mes",
  "pricing.daily": "minutos por día",
  "pricing.session": "min por sesión",
  "pricing.concurrent": "sesiones simultáneas",
  "pricing.cta": "Comprar minutos",
  "pricing.country": "País de facturación",
  "pricing.loading": "Cargando planes…",
  "pricing.empty": "Aún no hay planes disponibles para este país.",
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
  "nav.how": "Comment ça marche",
  "nav.business": "Pour les pros",
  "nav.travelers": "Pour les voyageurs",
  "nav.pricing": "Tarifs",
  "nav.login": "Connexion",
  "nav.cta": "Créer un compte gratuit",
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
  "pricing.perMonth": "/mois",
  "pricing.minutes": "minutes par mois",
  "pricing.daily": "minutes par jour",
  "pricing.session": "min par session",
  "pricing.concurrent": "sessions simultanées",
  "pricing.cta": "Acheter des minutes",
  "pricing.country": "Pays de facturation",
  "pricing.loading": "Chargement des offres…",
  "pricing.empty": "Aucune offre disponible pour ce pays pour le moment.",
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
  "nav.how": "Come funziona",
  "nav.business": "Per le aziende",
  "nav.travelers": "Per i viaggiatori",
  "nav.pricing": "Prezzi",
  "nav.login": "Accedi",
  "nav.cta": "Crea account gratis",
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
  "pricing.perMonth": "/mese",
  "pricing.minutes": "minuti al mese",
  "pricing.daily": "minuti al giorno",
  "pricing.session": "min per sessione",
  "pricing.concurrent": "sessioni simultanee",
  "pricing.cta": "Acquista minuti",
  "pricing.country": "Paese di fatturazione",
  "pricing.loading": "Caricamento piani…",
  "pricing.empty": "Nessun piano disponibile per questo paese.",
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
  "nav.how": "So funktioniert's",
  "nav.business": "Für Unternehmen",
  "nav.travelers": "Für Reisende",
  "nav.pricing": "Preise",
  "nav.login": "Anmelden",
  "nav.cta": "Kostenloses Konto",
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
  "pricing.perMonth": "/Monat",
  "pricing.minutes": "Minuten pro Monat",
  "pricing.daily": "Minuten pro Tag",
  "pricing.session": "Min pro Sitzung",
  "pricing.concurrent": "gleichzeitige Sitzungen",
  "pricing.cta": "Minuten kaufen",
  "pricing.country": "Abrechnungsland",
  "pricing.loading": "Pakete werden geladen…",
  "pricing.empty": "Noch keine Pakete für dieses Land verfügbar.",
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

const DICTS: Record<SiteLocale, Dict> = { "pt-BR": pt, en, es, fr, it, de };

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
