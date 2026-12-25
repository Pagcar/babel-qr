import { Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { track } from "@/lib/analytics";

/** Bloco único: turista não paga + simulador de 30 segundos (Home e Preços). */
export function TouristFreeDemo({ surface }: { surface: string }) {
  const { t } = useI18n();
  return (
    <section className="border-b border-border/60 bg-muted/40">
      <div className="mx-auto grid max-w-5xl gap-4 px-5 py-8 md:grid-cols-2">
        <div className="card-soft border-2 border-primary/40 p-5">
          <p className="text-xs font-bold uppercase tracking-widest text-primary">
            {t("demoBlock.travelerBadge")}
          </p>
          <p className="mt-2 text-lg font-extrabold text-foreground">
            {t("demoBlock.travelerTitle")}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("demoBlock.travelerBody")}
          </p>
        </div>
        <div className="card-soft p-5">
          <p className="text-xs font-bold uppercase tracking-widest text-primary">
            {t("demoBlock.businessBadge")}
          </p>
          <p className="mt-2 text-lg font-extrabold text-foreground">
            {t("demoBlock.businessTitle")}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("demoBlock.businessBody")}
          </p>
          <Link
            to="/demo"
            className="btn-base btn-primary mt-4 w-full"
            onClick={() => track("demo_click", { surface: `${surface}_simulator` })}
          >
            {t("demoBlock.cta")}
          </Link>
        </div>
      </div>
    </section>
  );
}
