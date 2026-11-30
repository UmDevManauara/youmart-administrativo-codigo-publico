import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  listarEtapasDasOrdens,
  progresso,
  sincronizarAtrasadas,
  statusEfetivo,
  type Etapa,
} from "@/lib/etapas";

export type ResumoOrdem = { total: number; concluidas: number; atrasada: boolean };

/** Etapas de várias ordens + resumo por ordem e contadores do usuário logado. */
export function useEtapasOrdens(usuarioId: string | undefined, ordemIds: string[]) {
  const [etapas, setEtapas] = useState<Etapa[]>([]);
  const chave = ordemIds.join(",");

  const recarregar = useCallback(async () => {
    const ids = chave ? chave.split(",") : [];
    try {
      const lista = await listarEtapasDasOrdens(ids);
      setEtapas(lista);
      // Verificação de prazo vencido também no carregamento da tela.
      await sincronizarAtrasadas(lista);
    } catch {
      // contadores são informativos
    }
  }, [chave]);

  useEffect(() => {
    void recarregar();
    const canal = supabase
      .channel("etapas-lista")
      .on("postgres_changes", { event: "*", schema: "public", table: "etapas" }, () => {
        void recarregar();
      })
      .subscribe();
    return () => {
      void supabase.removeChannel(canal);
    };
  }, [recarregar]);

  const porOrdem = useMemo(() => {
    const mapa: Record<string, ResumoOrdem> = {};
    for (const id of chave ? chave.split(",") : []) {
      const daOrdem = etapas.filter((e) => e.ordem_pedido_id === id);
      const { total, concluidas, atrasada } = progresso(daOrdem);
      mapa[id] = { total, concluidas, atrasada };
    }
    return mapa;
  }, [etapas, chave]);

  const minhas = useMemo(() => {
    const minhasEtapas = etapas.filter((e) => e.responsavel_id === usuarioId);
    const emAndamento = minhasEtapas.filter((e) => {
      const s = statusEfetivo(e);
      return s === "pendente" || s === "respondida" || s === "atrasada";
    }).length;
    const atrasadas = minhasEtapas.filter((e) => statusEfetivo(e) === "atrasada").length;
    return { emAndamento, atrasadas };
  }, [etapas, usuarioId]);

  return { etapas, porOrdem, minhas, recarregar };
}
