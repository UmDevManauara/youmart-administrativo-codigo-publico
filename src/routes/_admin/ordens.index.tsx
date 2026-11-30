import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Search, Timer, AlertTriangle } from "lucide-react";
import { OrderCard } from "@/components/OrderCard";
import { useSector } from "@/lib/sector";
import { useOrdens } from "@/lib/ordens";
import { useOrdensFiltro } from "@/lib/ordensFiltro";
import { OrdensTabs } from "@/components/OrdensTabs";
import { OrdemAcoesMenu } from "@/components/OrdemAcoesMenu";
import { useAuth } from "@/lib/auth";
import { useNaoLidas } from "@/lib/useNaoLidas";
import { useEtapasOrdens } from "@/lib/useEtapasOrdens";
import { useNomesUsuarios } from "@/lib/useNomesUsuarios";
import { sectorLabel } from "@/lib/types";
import { SectorToggle } from "@/components/SectorToggle";

export const Route = createFileRoute("/_admin/ordens/")({
  head: () => ({
    meta: [
      { title: "Ordens de Serviço — Youmart Administrativo" },
      {
        name: "description",
        content: "Lista de ordens de serviço para gestão administrativa.",
      },
      { property: "og:title", content: "Ordens de Serviço — Youmart Administrativo" },
      { property: "og:description", content: "Gestão administrativa das ordens de serviço." },
    ],
  }),
  component: AdminOrdersPage,
});

function AdminOrdersPage() {
  const { sector, setSector } = useSector();
  const { perfil } = useAuth();
  const { ordens, carregando, recarregar } = useOrdens(sector);
  const filtro = useOrdensFiltro(ordens);
  const ids = ordens.map((o) => o.id);
  const naoLidas = useNaoLidas(perfil?.id, ids);
  const { porOrdem, minhas } = useEtapasOrdens(perfil?.id, ids);
  const nomesPorId = useNomesUsuarios();
  const running = minhas.emAndamento;
  const late = minhas.atrasadas;

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Ordens de Serviço</h1>
          <p className="text-sm text-muted-foreground">Gerencie as ordens do setor {sectorLabel[sector]}</p>
        </div>
        <SectorToggle />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-sector">
            <Timer className="size-5" />
            <span className="text-sm font-bold">{running} etapas em andamento</span>
          </div>
        </div>
        {late > 0 ? (
          <div className="rounded-2xl border border-destructive/50 bg-destructive/10 p-4 text-destructive">
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-5" />
              <span className="text-sm font-bold">
                {late} etapa{late > 1 ? "s" : ""} atrasada{late > 1 ? "s" : ""}
              </span>
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-6 flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5">
        <Search className="size-4 text-muted-foreground" />
        <input
          placeholder="Buscar ordem, local ou tipo"
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <Link
          to="/ordens/nova"
          className="inline-flex items-center gap-1 rounded-lg bg-sector px-3 py-1.5 text-xs font-semibold text-sector-foreground"
        >
          <Plus className="size-3.5" />
          Nova
        </Link>
      </div>

      <OrdensTabs filtro={filtro} />

      <div className="mb-2 mt-6 flex items-baseline justify-between">
        <h2 className="text-sm font-semibold text-muted-foreground">
          {filtro.aba === "abertas" ? "Ordens abertas" : "Ordens concluídas"}
        </h2>
        <span className="text-xs font-semibold text-muted-foreground">
          {filtro.lista.length} em {sectorLabel[sector]}
        </span>
      </div>

      {carregando ? (
        <div className="py-12 text-center text-sm text-muted-foreground">Carregando ordens...</div>
      ) : filtro.lista.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
          Nenhuma ordem por aqui ainda. Crie a primeira em “Nova”.
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {filtro.lista.map((o) => (
            <OrderCard
              key={o.id}
              order={o}
              to="/ordens/$id"
              unread={naoLidas[o.id] ?? { total: 0, mencoes: 0 }}
              etapas={porOrdem[o.id] ?? { total: 0, concluidas: 0, atrasada: false }}
              createdBy={(o.criado_por && nomesPorId.get(o.criado_por)) || "—"}
              actions={<OrdemAcoesMenu ordem={o} onMudou={() => void recarregar()} />}
            />
          ))}
        </div>
      )}
    </div>
  );
}
