import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowRight, Check, CircleAlert, RotateCcw } from "lucide-react";

import { AuthActions } from "@/components/auth-actions";
import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable-client";

const TITLE = "Rumo à Posse — Planeje seus estudos para concursos";
const DESCRIPTION =
  "Organize editais, revisões, questões e materiais de estudo para concursos públicos em um só lugar.";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { error?: string; error_description?: string } => {
    const error = search["error"];
    const description = search["error_description"];
    return {
      ...(typeof error === "string" ? { error } : {}),
      ...(typeof description === "string" ? { error_description: description } : {}),
    };
  },
  beforeLoad: ({ context, search }) => {
    if (context.session && !search.error) throw redirect({ to: "/hoje" });
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const CYCLES = [
  { when: "24h", label: "1ª revisão" },
  { when: "7 dias", label: "2ª revisão" },
  { when: "15 dias", label: "3ª revisão" },
  { when: "30 dias", label: "4ª revisão" },
];

function Index() {
  const { error, error_description: description } = Route.useSearch();
  const { data: session } = lovable.auth.useSession();

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-5 sm:px-8">
      <header className="flex h-18 items-center justify-between gap-3">
        <Brand />
        <ThemeToggle />
      </header>

      <main className="grid flex-1 items-center gap-12 py-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div>
          {error && (
            <div
              role="alert"
              className="mb-8 flex gap-3 rounded-lg border border-destructive/40 bg-card p-4 text-sm"
            >
              <CircleAlert aria-hidden="true" className="size-5 shrink-0 text-destructive" />
              <div>
                <p className="font-semibold">
                  {error === "access_denied"
                    ? "O acesso desta conta não foi permitido."
                    : "Não foi possível concluir o acesso. Tente novamente."}
                </p>
                {description && <p className="mt-1 text-muted-foreground">Detalhe: {description}</p>}
              </div>
            </div>
          )}

          <h1 className="text-4xl leading-[1.05] font-extrabold sm:text-6xl">
            Um tópico por vez, <span className="text-primary">até a posse.</span>
          </h1>
          <p className="mt-5 mb-8 max-w-lg text-lg leading-relaxed text-muted-foreground">
            Seu plano de estudos para concursos públicos: editais, revisões, questões e materiais
            em um só lugar.
          </p>

          {session ? (
            <Button asChild size="lg" className="h-12 px-8 text-base font-semibold">
              <Link to="/hoje">
                Continuar estudando
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          ) : (
            <AuthActions />
          )}
        </div>

        <section
          aria-labelledby="ciclo"
          className="rounded-3xl bg-sidebar p-6 text-sidebar-foreground sm:p-8"
        >
          <h2 id="ciclo" className="text-xl font-bold text-sidebar-accent-foreground">
            Concluiu um tópico? As revisões já ficam marcadas.
          </h2>
          <div className="mt-6 flex items-center gap-3 rounded-lg bg-success-soft p-4 text-success">
            <Check aria-hidden="true" className="size-5 shrink-0" />
            <p className="text-sm font-bold">Tópico concluído</p>
          </div>
          <ol className="mt-3 space-y-3">
            {CYCLES.map((cycle, index) => (
              <li
                key={cycle.when}
                className="flex items-center gap-3 rounded-lg bg-review-soft p-4 text-review"
                style={{ marginLeft: `${(index + 1) * 0.75}rem` }}
              >
                <RotateCcw aria-hidden="true" className="size-4 shrink-0" />
                <span className="flex-1 text-sm font-semibold">{cycle.label}</span>
                <span className="font-display text-lg font-bold">{cycle.when}</span>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
}
