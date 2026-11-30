import { useEffect, useMemo, useState } from "react";
import type { Ordem } from "@/lib/ordens";

export type AbaOrdens = "abertas" | "concluidas";

const fmtMes = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" });

export function chaveMes(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function rotuloMes(iso: string) {
  const label = fmtMes.format(new Date(iso));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export type FiltroOrdens = ReturnType<typeof useOrdensFiltro>;

/** Abas "Abertas"/"Concluídas" + sub-navegação por mês e acumulado por ano. */
export function useOrdensFiltro(ordens: Ordem[]) {
  const [aba, setAba] = useState<AbaOrdens>("abertas");
  const [sub, setSub] = useState<string>("acumulado");

  const abertas = useMemo(() => ordens.filter((o) => o.status === "aberta"), [ordens]);
  const concluidas = useMemo(
    () =>
      ordens
        .filter((o) => o.status === "concluida")
        .sort((a, b) => b.atualizado_em.localeCompare(a.atualizado_em)),
    [ordens],
  );

  const meses = useMemo(() => {
    const mapa = new Map<string, { chave: string; rotulo: string; total: number }>();
    for (const o of concluidas) {
      const chave = chaveMes(o.atualizado_em);
      const atual = mapa.get(chave);
      if (atual) atual.total += 1;
      else mapa.set(chave, { chave, rotulo: rotuloMes(o.atualizado_em), total: 1 });
    }
    return [...mapa.values()].sort((a, b) => b.chave.localeCompare(a.chave));
  }, [concluidas]);

  const anos = useMemo(() => {
    const mapa = new Map<string, number>();
    for (const o of concluidas) {
      const ano = String(new Date(o.atualizado_em).getFullYear());
      mapa.set(ano, (mapa.get(ano) ?? 0) + 1);
    }
    return [...mapa.entries()]
      .map(([ano, total]) => ({ ano, total }))
      .sort((a, b) => b.ano.localeCompare(a.ano));
  }, [concluidas]);

  // Se o mês selecionado deixar de existir, volta para "Acumulado".
  useEffect(() => {
    if (sub !== "acumulado" && !meses.some((m) => m.chave === sub)) setSub("acumulado");
  }, [meses, sub]);

  const lista = useMemo(() => {
    if (aba === "abertas") return abertas;
    if (sub === "acumulado") return concluidas;
    return concluidas.filter((o) => chaveMes(o.atualizado_em) === sub);
  }, [aba, sub, abertas, concluidas]);

  return {
    aba,
    setAba,
    sub,
    setSub,
    abertas,
    concluidas,
    meses,
    anos,
    lista,
  };
}
