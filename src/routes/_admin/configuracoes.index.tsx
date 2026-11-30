import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, ListTree, Users } from "lucide-react";

export const Route = createFileRoute("/_admin/configuracoes/")({
  head: () => ({
    meta: [
      { title: "Configurações — Youmart Administrativo" },
      { name: "description", content: "Configurações do painel administrativo do Youmart." },
      { property: "og:title", content: "Configurações — Youmart Administrativo" },
      { property: "og:description", content: "Configurações do painel administrativo do Youmart." },
    ],
  }),
  component: ConfiguracoesMenuPage,
});

function ConfiguracoesMenuPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Configurações</h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <OpcaoCard
          to="/configuracoes/colaboradores"
          icon={Users}
          titulo="Colaboradores"
          descricao="Cadastre colaboradores do PWA, gerencie PINs e compartilhe o link de instalação."
        />
        <OpcaoCard
          to="/configuracoes/servicos"
          icon={ListTree}
          titulo="Configurar ordens e serviços"
          descricao="Crie, edite e remova os tipos de serviço disponíveis para Instalação e Elétrica."
        />
      </div>
    </div>
  );
}

function OpcaoCard({
  to,
  icon: Icon,
  titulo,
  descricao,
}: {
  to: string;
  icon: React.ElementType;
  titulo: string;
  descricao: string;
}) {
  return (
    <Link
      to={to}
      className="flex items-start gap-4 rounded-2xl border border-border bg-card p-6 transition-colors hover:bg-secondary/50"
    >
      <div className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-sector-soft text-sector">
        <Icon className="size-5" />
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-semibold">{titulo}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{descricao}</p>
      </div>
      <ChevronRight className="mt-2 size-5 shrink-0 text-muted-foreground" />
    </Link>
  );
}
