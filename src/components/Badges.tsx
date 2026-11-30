import { priorityLabel, type Priority } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";

const prioClass: Record<Priority, string> = {
  baixa: "bg-prio-baixa/12 text-prio-baixa ring-prio-baixa/30",
  media: "bg-prio-media/12 text-prio-media ring-prio-media/35",
  alta: "bg-prio-alta/12 text-prio-alta ring-prio-alta/35",
  urgente: "bg-prio-urgente/15 text-prio-urgente ring-prio-urgente/45",
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ring-1",
        prioClass[priority],
      )}
    >
      {priorityLabel[priority]}
    </span>
  );
}

const chipClasses = [
  "bg-chip-1/12 text-chip-1 ring-chip-1/60",
  "bg-chip-2/12 text-chip-2 ring-chip-2/60",
  "bg-chip-3/12 text-chip-3 ring-chip-3/60",
  "bg-chip-4/12 text-chip-4 ring-chip-4/60",
  "bg-chip-5/12 text-chip-5 ring-chip-5/60",
  "bg-chip-6/12 text-chip-6 ring-chip-6/60",
  "bg-chip-7/12 text-chip-7 ring-chip-7/60",
  "bg-chip-8/12 text-chip-8 ring-chip-8/60",
];

/** Cor fixa por tipo; tipos novos recebem uma cor estável via hash do nome. */
const typeChip: Record<string, number> = {
  Facial: 0,
  Câmeras: 1,
  Internet: 2,
  Catraca: 3,
  Iluminação: 4,
  Quadro: 5,
  Tomadas: 6,
  Aterramento: 7,
};

function chipFor(type: string) {
  const index =
    typeChip[type] ??
    [...type].reduce((acc, ch) => (acc + ch.charCodeAt(0)) % chipClasses.length, 0);
  return chipClasses[index];
}

export function TypeBadge({ type }: { type: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1",
        chipFor(type),
      )}
    >
      {type}
    </span>
  );
}

export function LateTag() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-prio-urgente/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-prio-urgente ring-1 ring-prio-urgente/70">
      <AlertTriangle className="size-3" />
      Atrasado
    </span>
  );
}
