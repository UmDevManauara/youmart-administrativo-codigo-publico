import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_admin/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Youmart Administrativo" },
      { name: "description", content: "Painel administrativo do Youmart." },
      { property: "og:title", content: "Dashboard — Youmart Administrativo" },
      { property: "og:description", content: "Painel administrativo do Youmart." },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-2 text-muted-foreground">Estrutura inicial reservada para o dashboard.</p>
      <div className="mt-6 rounded-2xl border border-border bg-card p-8">
        <p className="text-sm text-muted-foreground">
          Conteúdo completo virá em um próximo prompt.
        </p>
      </div>
    </div>
  );
}
