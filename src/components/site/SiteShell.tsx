import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown, Globe } from "lucide-react";
import { SITE_LOCALES, useI18n } from "@/lib/i18n";
import { NICHES } from "@/lib/niches";
import { track } from "@/lib/analytics";
import { InstallButton } from "@/components/pwa/InstallPwa";
import { SalesAssistant } from "@/components/site/SalesAssistant";
import { JourneyConcierge } from "@/components/site/JourneyConcierge";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useSessionHome } from "@/lib/core/navigation";

const NICHE_EN: Record<string, string> = {
  airbnb: "Airbnb & vacation rentals",
  hoteis: "Hotels & guesthouses",
  restaurantes: "Restaurants",
  quiosques: "Kiosks & beach vendors",
  receptivos: "Tours & local operators",
  transporte: "Transport & drivers",
  lojas: "Shops & retail",
  eventos: "Events",
};

function LocaleSwitch() {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = SITE_LOCALES.find((l) => l.code === locale) ?? SITE_LOCALES[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t("nav.language")}: ${current.label}`}
        className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full border border-border bg-background px-2 sm:px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
      >
        <Globe className="hidden h-3.5 w-3.5 text-primary sm:inline-block" aria-hidden="true" />
        <span aria-hidden="true">{current.flag}</span>
        <span>{current.short}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t("nav.language")}
          className="absolute right-0 mt-2 w-44 overflow-hidden rounded-xl border border-border bg-background p-1 shadow-xl z-50"
        >
          {SITE_LOCALES.map((l) => {
            const active = locale === l.code;
            return (
              <li key={l.code} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => {
                    setLocale(l.code);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground font-semibold"
                      : "text-foreground hover:bg-muted"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span aria-hidden="true">{l.flag}</span>
                    <span>{l.label}</span>
                  </span>
                  <span className={`text-[11px] ${active ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                    {l.short}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function SiteHeader() {
  const { t, tx } = useI18n();
  const [open, setOpen] = useState(false);
  const [bizOpen, setBizOpen] = useState(false);
  const bizRef = useRef<HTMLDivElement>(null);
  const { authenticated } = useSessionHome();

  useEffect(() => {
    if (!bizOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (bizRef.current && !bizRef.current.contains(e.target as Node)) setBizOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBizOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [bizOpen]);

  const businessLinks = [
    { to: "/airbnb", label: t("nav.airbnb") },
    { to: "/hoteis", label: t("nav.hotels") },
    { to: "/solucoes", label: t("nav.industries") },
  ] as const;

  const primaryLinks = [
    { to: "/ferramentas", label: tx("Ferramentas", "Tools") },
    { to: "/how-it-works", label: t("nav.how") },
    { to: "/vitrine", label: t("nav.directory") },
    { to: "/pricing", label: t("nav.pricing") },
  ] as const;

  const mobileLinks = [...businessLinks, ...primaryLinks] as const;

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-5 sm:py-3">
        <Link to="/" className="flex min-w-0 shrink items-center gap-2 font-display text-base font-extrabold tracking-tight sm:shrink-0 sm:gap-2.5 sm:text-lg">
          <span className="brand-gradient inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm text-primary-foreground shadow-sm">
            TT
          </span>
          <span className="flex min-w-0 flex-col leading-none">
            <span className="truncate">
              Tourist<span className="text-primary">Talk</span>
            </span>
            <span className="hidden text-[10px] font-semibold tracking-wide text-muted-foreground sm:block">
              {t("nav.tagline")}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex" aria-label="Main">
          <div ref={bizRef} className="relative">
            <button
              type="button"
              onClick={() => setBizOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={bizOpen}
              className="inline-flex items-center gap-1 whitespace-nowrap text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <span>{tx("Para negócios", "For business")}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${bizOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
            {bizOpen && (
              <div
                role="menu"
                className="absolute left-0 mt-2 w-48 overflow-hidden rounded-xl border border-border bg-background p-1 shadow-xl z-50"
              >
                {businessLinks.map((b) => (
                  <Link
                    key={b.to}
                    to={b.to}
                    role="menuitem"
                    onClick={() => setBizOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted"
                  >
                    {b.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {primaryLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="whitespace-nowrap text-sm text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "whitespace-nowrap text-sm font-semibold text-foreground" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <InstallButton
            surface="header"
            label={t("nav.installApp")}
            className="btn-base btn-secondary hidden whitespace-nowrap px-3 py-2 text-sm xl:inline-flex"
          />
          <LocaleSwitch />
          {authenticated ? (
            <Link
              to="/app"
              className="btn-base btn-primary hidden !min-h-0 h-9 shrink-0 whitespace-nowrap px-4 py-0 text-sm sm:inline-flex"
            >
              {t("nav.dashboard")}
            </Link>
          ) : (
            <>
              <Link
                to="/auth"
                className="hidden shrink-0 whitespace-nowrap px-2 py-2 text-sm font-medium text-foreground/90 hover:text-foreground sm:inline-flex"
              >
                {t("nav.login")}
              </Link>
              <Link
                to="/auth"
                className="btn-base btn-primary hidden !min-h-0 h-9 shrink-0 whitespace-nowrap px-4 py-0 text-sm md:inline-flex"
              >
                {t("nav.cta")}
              </Link>
            </>
          )}
          <button
            type="button"
            className="rounded-md border border-border px-3 py-2 text-sm lg:hidden"
            aria-expanded={open}
            aria-label="Menu"
            onClick={() => setOpen((v) => !v)}
          >
            ☰
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-border/60 px-5 py-3 lg:hidden" aria-label="Mobile">
          <ul className="grid gap-3">
            {mobileLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} onClick={() => setOpen(false)} className="block text-base">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                to={authenticated ? "/app" : "/auth"}
                onClick={() => setOpen(false)}
                className="btn-base btn-primary w-full"
              >
                {authenticated ? t("nav.dashboard") : t("nav.cta")}
              </Link>
            </li>
            <li>
              <InstallButton surface="mobile_menu" label={t("nav.installAppMobile")} className="btn-base btn-secondary w-full" />
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

const PAGCAR_SERVICES = [
  { pt: "ID Guardian by PagCar (Identidade & QR Access)", en: "ID Guardian by PagCar (Digital Identity & QR Access)", url: "https://id-guardian.abacatedossantos.workers.dev/" },
  { pt: "PagCar (site oficial)", en: "PagCar (official site)", url: "https://pagcar.com.br/" },
  { pt: "Caixinha PagCar", en: "Caixinha PagCar (tips)", url: "https://caixinha.pagcar.com.br/" },
  { pt: "Vaquinha Online Pix", en: "Vaquinha Online Pix (crowdfunding)", url: "https://vaquinhaonlinepix.com.br/" },
  { pt: "Escala 5x2 Comércio", en: "Escala 5x2 (work schedules)", url: "https://escala5x2comercio.com.br/" },
  { pt: "Vitrine de Veículos PagCar", en: "PagCar Vehicle Showcase", url: "https://veiculos.pagcar.com.br/" },
];

export function SiteFooter() {
  const { t, tx } = useI18n();
  return (
    <footer className="border-t border-border/60 bg-muted/30">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:grid-cols-2 md:grid-cols-5">
        <div>
          <p className="font-display text-lg font-extrabold">
            Tourist<span className="text-primary">Talk</span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">{t("footer.tagline")}</p>
        </div>
        <div>
          <p className="text-sm font-semibold">{t("footer.product")}</p>
          <ul className="mt-3 grid gap-2 text-sm text-muted-foreground">
            <li><Link to="/how-it-works">{t("nav.how")}</Link></li>
            <li><Link to="/pricing">{t("nav.pricing")}</Link></li>
            <li><Link to="/vitrine">{tx("Vitrine", "Directory")}</Link></li>
            <li><Link to="/modo-viagem">{tx("Modo Viagem e offline", "Travel & offline mode")}</Link></li>
            <li><Link to="/demo">{t("demo.title")}</Link></li>
            <li><Link to="/auth">{t("nav.cta")}</Link></li>
            <li><Link to="/for-travelers">{t("nav.travelers")}</Link></li>
            <li><Link to="/comunicar">Como se comunicar em viagem (PT)</Link></li>
            <li>
              <Link to="/communicate" hrefLang="en">
                How to communicate abroad (EN)
              </Link>
            </li>
            <li>
              <Link to="/comunicarse" hrefLang="es">
                Cómo comunicarse de viaje (ES)
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold">{tx("Segmentos", "Industries")}</p>
          <ul className="mt-3 grid gap-2 text-sm text-muted-foreground">
            {NICHES.map((n) => (
              <li key={n.slug}>
                <Link
                  to={n.route}
                  onClick={() => track("segment_click", { segment: n.slug, from: "footer" })}
                >
                  {tx(n.title, NICHE_EN[n.slug] ?? n.title)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold">{tx("Destinos e situações", "Destinations & situations")}</p>
          <ul className="mt-3 grid gap-2 text-sm text-muted-foreground">
            <li>
              <Link to="/$locale/$" params={{ locale: "pt-br", _splat: "paises/brasil" }}>
                Brasil
              </Link>
            </li>
            <li>
              <Link
                to="/$locale/$"
                params={{ locale: "pt-br", _splat: "paises/brasil/rio-de-janeiro" }}
              >
                Rio de Janeiro
              </Link>
            </li>
            <li>
              <Link
                to="/$locale/$"
                params={{ locale: "pt-br", _splat: "paises/brasil/foz-do-iguacu" }}
              >
                Foz do Iguaçu
              </Link>
            </li>
            <li>
              <Link to="/$locale/$" params={{ locale: "en", _splat: "countries/brazil" }} hrefLang="en">
                Brazil (English)
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold">{t("footer.company")}</p>
          <ul className="mt-3 grid gap-2 text-sm text-muted-foreground">
            <li><Link to="/about">{t("page.about.title")}</Link></li>
            <li><Link to="/contact">{t("page.contact.title")}</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">{t("footer.legal")}</p>
          <ul className="mt-3 grid gap-2 text-sm text-muted-foreground">
            <li><Link to="/privacy">{t("page.privacy.title")}</Link></li>
            <li><Link to="/terms">{t("page.terms.title")}</Link></li>
          </ul>
        </div>
      </div>
      <div className="mx-auto max-w-6xl border-t border-border/60 px-5 py-6">
        <p className="text-sm font-semibold">{tx("Ecossistema PagCar", "PagCar Ecosystem")}</p>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
          {PAGCAR_SERVICES.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
                {tx(s.pt, s.en)}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">
          {tx(
            "TouristTalk é uma solução de atendimento multilíngue desenvolvida pela PagCar.",
            "TouristTalk is a multilingual guest service solution developed by PagCar.",
          )}
        </p>
      </div>
      <p className="px-5 pb-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} PagCar · TouristTalk. {t("footer.rights")}
      </p>
    </footer>
  );
}

export function SitePage({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-background">
      <SiteHeader />
      <JourneyConcierge />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <ErrorBoundary
        name="sales-assistant"
        fallback={(reset) => (
          <button
            type="button"
            onClick={reset}
            className="fixed bottom-5 right-5 z-50 rounded-full border border-border bg-background px-4 py-3 text-sm shadow-lg"
          >
            {t("assistant.reopen")}
          </button>
        )}
      >
        <SalesAssistant />
      </ErrorBoundary>
    </div>
  );
}

export function PageIntro({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <section className="surface-gradient border-b border-border/60">
      <div className="mx-auto max-w-4xl px-5 py-14">
        <h1 className="text-3xl font-extrabold sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-3 text-lg text-muted-foreground">{subtitle}</p>}
      </div>
    </section>
  );
}
