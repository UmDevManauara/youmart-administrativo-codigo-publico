import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AlertTriangle, Plus, Search, Timer } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { OrderCard } from "@/components/OrderCard";
import { NovaOrdemDialog } from "@/components/NovaOrdemDialog";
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

export const Route = createFileRoute("/_authenticated/app/ordens/")({
  head: () => ({
    meta: [
      { title: "Ordens de Pedido — Youmart Administrativo" },
      {
        name: "description",
        content:
          "Lista de ordens de pedido de campo com prioridade, tipo, progresso de etapas e atrasos.",
      },
      { property: "og:title", content: "Ordens de Pedido — Youmart Administrativo" },
      {
        property: "og:description",
        content: "Acompanhe todas as ordens do setor em uma lista rápida no estilo conversas.",
      },
    ],
  }),
  component: OrdersPage,
});

function OrdersPage() {
  const { sector } = useSector();
  const { perfil } = useAuth();
  const { ordens, carregando, recarregar } = useOrdens(sector);
  const filtro = useOrdensFiltro(ordens);
  const admin = perfil?.papel === "administrador";
  const [novaOrdemAberta, setNovaOrdemAberta] = useState(false);
  const ids = ordens.map((o) => o.id);
  const naoLidas = useNaoLidas(perfil?.id, ids);
  const { porOrdem, minhas } = useEtapasOrdens(perfil?.id, ids);
  const nomesPorId = useNomesUsuarios();
  const running = minhas.emAndamento;
  const late = minhas.atrasadas;

  return (
    <AppShell>
      <div className="px-4 pt-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {sectorLabel[sector]}
        </p>
        <h1 className="mt-1 text-xl font-bold tracking-tight">Olá, {perfil?.nome ?? "colaborador"}</h1>

        <div className="mt-4 rounded-xl bg-sector-soft p-4">
          <div className="flex items-center gap-2 text-sector">
            <Timer className="size-5" />
            <span className="text-sm font-bold">Você tem {running} etapas em andamento</span>
          </div>
          <p className="mt-1 text-[12.5px] text-muted-foreground">
            Toque em uma ordem para continuar a conversa e responder etapas.
          </p>
        </div>

        {late > 0 ? (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-destructive/15 p-4 text-destructive">
            <AlertTriangle className="size-5" />
            <span className="text-sm font-bold">
              Você tem {late} etapa{late > 1 ? "s" : ""} atrasada{late > 1 ? "s" : ""}
            </span>
          </div>
        ) : null}

        <div className="mt-4 flex items-center gap-2 rounded-xl bg-card px-3 py-2.5">
          <Search className="size-4 text-muted-foreground" />
          <input
            placeholder="Buscar ordem, local ou tipo"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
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
          <div className="rounded-xl border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
            Nenhuma ordem por aqui ainda.
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtro.lista.map((o) => (
              <OrderCard
                key={o.id}
                order={o}
                unread={naoLidas[o.id] ?? { total: 0, mencoes: 0 }}
                etapas={porOrdem[o.id] ?? { total: 0, concluidas: 0, atrasada: false }}
                createdBy={(o.criado_por && nomesPorId.get(o.criado_por)) || "—"}
                actions={
                  admin ? <OrdemAcoesMenu ordem={o} onMudou={() => void recarregar()} /> : undefined
                }
              />
            ))}
          </div>
        )}
      </div>

      {admin ? (
        <>
          <button
            type="button"
            aria-label="Nova ordem"
            onClick={() => setNovaOrdemAberta(true)}
            className="fixed bottom-6 right-[max(1rem,calc(50%-15rem))] z-30 inline-flex size-14 items-center justify-center rounded-2xl bg-sector text-sector-foreground shadow-float transition-transform active:scale-95"
          >
            <Plus className="size-7" />
          </button>
          <NovaOrdemDialog
            aberto={novaOrdemAberta}
            onAberto={setNovaOrdemAberta}
            setorInicial={sector}
          />
        </>
      ) : null}
    </AppShell>
  );
}
