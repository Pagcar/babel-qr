import { useI18n } from "@/lib/i18n";
import { useEffect, useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar — TouristTalk" },
      { name: "robots", content: "noindex, nofollow" },
      {
        name: "description",
        content: "Acesse sua conta TouristTalk com Login Único ID Guardian para conversar, acompanhar minutos e administrar seus pontos.",
      },
      { property: "og:title", content: "Entrar — TouristTalk" },
      { property: "og:description", content: "Converse. Entenda. Seja entendido." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): { next?: string } => {
    const next = typeof search["next"] === "string" ? (search["next"] as string) : "";
    return next.startsWith("/") && !next.startsWith("//") ? { next } : {};
  },
  component: AuthPage,
});

function AuthPage() {
  const { tx } = useI18n();
  const navigate = useNavigate();
  const { next } = Route.useSearch();
  const go = () => navigate({ to: (next || "/app") as "/app" });
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Já autenticado ou retorno de SSO ID Guardian? Resolve sessão automaticamente.
  useEffect(() => {
    let active = true;
    const sp = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    const idgTokenHash = sp?.get("idg_token_hash") || "";
    const idgError = sp?.get("idg_error") || "";

    if (idgError) {
      setMessage(
        idgError === "email_not_verified"
          ? tx(
              "Seu e-mail no ID Guardian precisa estar verificado para entrar.",
              "Your ID Guardian email must be verified to sign in.",
            )
          : tx(
              "Não foi possível concluir o login com ID Guardian. Tente novamente.",
              "Could not complete ID Guardian sign-in. Please try again.",
            ),
      );
    }

    if (idgTokenHash) {
      setLoading(true);
      void supabase.auth
        .verifyOtp({ token_hash: idgTokenHash, type: "magiclink" })
        .then(({ error }) => {
          if (!active) return;
          if (error) {
            setMessage(
              tx(
                "Link de sessão ID Guardian expirado. Clique abaixo para entrar novamente.",
                "ID Guardian session link expired. Click below to sign in again.",
              ),
            );
            setLoading(false);
          } else {
            void go();
          }
        });
    } else {
      void supabase.auth.getSession().then(({ data }) => {
        if (active && data.session) void go();
      });
    }

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startIdGuardianLogin(e?: React.FormEvent) {
    e?.preventDefault();
    setLoading(true);
    setMessage(null);
    const params = new URLSearchParams();
    params.set("next", next || "/app");
    const clean = email.trim().toLowerCase();
    if (clean) params.set("login_hint", clean);
    window.location.href = `/api/auth/id-guardian/login?${params.toString()}`;
  }

  return (
    <main className="surface-gradient flex min-h-screen items-center justify-center px-5 py-10">
      <div className="card-soft w-full max-w-sm p-6">
        <Link to="/" className="font-display text-2xl font-extrabold tracking-tight">
          Tourist<span className="text-primary">Talk</span>
        </Link>
        <p className="mt-1 text-sm text-muted-foreground">
          {tx("Converse. Entenda. Seja entendido.", "Talk. Understand. Be understood.")}
        </p>

        <h1 className="mt-5 text-lg font-bold">{tx("Entrar ou criar conta", "Sign in or create account")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {tx(
            "Login único pelo ID Guardian: use a mesma conta da Caixinha, Vitrine de Veículos e ecossistema PagCar. Se ainda não tem conta, criamos na hora.",
            "Single sign-on via ID Guardian: use your single PagCar ecosystem account. If you don't have one yet, you can create it in seconds.",
          )}
        </p>

        <div className="mt-3 rounded-lg border border-primary/30 bg-primary/10 p-3 text-sm">
          <p className="font-semibold text-primary">
            {tx("Cadastro grátis, sem cartão", "Free sign-up, no card required")}
          </p>
          <p className="mt-1 text-muted-foreground">
            {tx(
              "O QR Code do seu comércio é liberado ao ativar um pacote de minutos. Para testar grátis sem conta, use a Demonstração de 2 minutos.",
              "Your business QR Code unlocks with a minute pack. To try free without an account, use the 2-minute Demo.",
            )}
          </p>
        </div>

        <form onSubmit={startIdGuardianLogin} className="mt-4 grid gap-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={tx("Seu e-mail (opcional)", "Your email (optional)")}
            className="min-h-14 rounded-2xl border border-input bg-background px-4 text-base"
          />
          <button type="submit" disabled={loading} className="btn-base btn-primary w-full">
            {loading
              ? tx("CONECTANDO AO ID GUARDIAN...", "CONNECTING TO ID GUARDIAN...")
              : tx("🛡️ CONTINUAR COM ID GUARDIAN", "🛡️ CONTINUE WITH ID GUARDIAN")}
          </button>
        </form>

        {message ? <p className="mt-4 text-sm font-medium text-destructive">{message}</p> : null}

        <div className="mt-5 flex flex-col gap-2 border-t border-border pt-4 text-center text-sm">
          <a
            href="https://idguardian.pagcar.com.br/auth"
            className="font-semibold text-primary hover:underline"
          >
            {tx("Esqueci minha senha (recuperar no ID Guardian)", "Forgot password (recover in ID Guardian)")}
          </a>
          <Link to="/demo" className="text-muted-foreground hover:text-foreground">
            {tx("Ou testar demonstração grátis de 2 min sem login →", "Or try free 2-min demo without login →")}
          </Link>
        </div>
      </div>
    </main>
  );
}
