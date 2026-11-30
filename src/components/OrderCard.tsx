import { Link } from "@tanstack/react-router";
import { Info, ListChecks } from "lucide-react";
import { LateTag, PriorityBadge, TypeBadge } from "@/components/Badges";
import { sectorLabel } from "@/lib/types";
import type { Ordem } from "@/lib/ordens";
import type { NaoLidas } from "@/lib/mensagens";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const prioCard: Record<Ordem["prioridade"], string> = {
  baixa:
    "bg-card-baixa hover:bg-card-baixa-hover border-prio-baixa/25 border-l-prio-baixa/70",
  media:
    "bg-card-media hover:bg-card-media-hover border-prio-media/25 border-l-prio-media/80",
  alta: "bg-card-alta hover:bg-card-alta-hover border-prio-alta/25 border-l-prio-alta/80",
  urgente:
    "bg-card-urgente hover:bg-card-urgente-hover border-prio-urgente/30 border-l-prio-urgente/90",
};

export type OrderCardProps = {
  order: Ordem;
  unread?: NaoLidas;
  etapas?: { total: number; concluidas: number; atrasada: boolean };
  createdBy?: string;
  preview?: string | null;
  date?: string;
  to?: string;
  actions?: React.ReactNode;
};

export function OrderCard({
  order,
  unread,
  etapas,
  createdBy = "—",
  preview,
  date,
  to,
  actions,
}: OrderCardProps) {
  const total = unread ? unread.total : 0;
  const temMencao = (unread?.mencoes ?? 0) > 0;
  const stepsTotal = etapas ? etapas.total : 0;
  const stepsDone = etapas ? etapas.concluidas : 0;
  const atrasada = etapas ? etapas.atrasada : false;

  return (
    <div className="relative">
      <Link
        to={to ?? "/app/ordens/$id"}
        params={{ id: order.id }}
        className={`block rounded-[10px] border border-l-[3px] p-4 shadow-card transition-colors ${prioCard[order.prioridade]}`}
      >
        <div className="flex items-start justify-between gap-3 pr-[6.5rem]">
          <h3 className="min-w-0 break-words text-[15px] font-semibold leading-snug">
            {order.titulo}
          </h3>
          {total ? (
            <span
              title={temMencao ? "Você foi mencionado" : `${total} mensagens não lidas`}
              className={`mt-0.5 inline-flex h-5 min-w-5 shrink-0 items-center justify-center gap-0.5 rounded-full px-1.5 text-[11px] font-bold ${
                temMencao
                  ? "bg-prio-urgente text-white ring-2 ring-prio-urgente/40"
                  : "bg-sector text-sector-foreground"
              }`}
            >
              {temMencao ? "@" : null}
              {total}
            </span>
          ) : null}
        </div>

        {preview ? (
          <p className="mt-1 line-clamp-1 text-[13px] text-muted-foreground">{preview}</p>
        ) : null}

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <TypeBadge type={order.tipo} />
          {atrasada ? <LateTag /> : null}
        </div>

        <div className="mt-2.5 flex items-center gap-3 text-[11.5px] text-muted-foreground">
          {stepsTotal > 0 ? (
            <span className="inline-flex items-center gap-1 font-medium">
              <ListChecks className="size-3.5" />
              {stepsDone}/{stepsTotal} etapas
            </span>
          ) : null}

          <span>por {createdBy}</span>
          {date ? <span className="ml-auto">{date}</span> : null}
        </div>
      </Link>

      <Dialog>
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <PriorityBadge priority={order.prioridade} />
          {actions}
          <DialogTrigger
            aria-label="Informações da ordem"
            className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <Info className="size-4" />
          </DialogTrigger>
        </div>
        <DialogContent className="rounded-2xl bg-card">
          <DialogHeader>
            <DialogTitle className="text-left">{order.titulo}</DialogTitle>
            <DialogDescription className="text-left">
              {sectorLabel[order.setor]} · {order.tipo}
            </DialogDescription>
          </DialogHeader>
          <dl className="space-y-2 text-sm">
            <Row label="Prioridade" value={<PriorityBadge priority={order.prioridade} />} />
            <Row label="Etapas" value={`${stepsDone} de ${stepsTotal} concluídas`} />
            <Row label="Criada por" value={createdBy} />
            <Row label="Atualizada" value={date ?? "—"} />
            <Row label="Situação" value={atrasada ? "Atrasada" : "Em dia"} />
          </dl>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border pb-2 last:border-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
