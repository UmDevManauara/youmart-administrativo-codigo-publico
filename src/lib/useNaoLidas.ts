import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { contarNaoLidas, type NaoLidas } from "@/lib/mensagens";

/** Contadores de mensagens não lidas por ordem, atualizados em tempo real. */
export function useNaoLidas(usuarioId: string | undefined, ordemIds: string[]) {
  const [mapa, setMapa] = useState<Record<string, NaoLidas>>({});
  const chave = ordemIds.join(",");

  const recarregar = useCallback(async () => {
    if (!usuarioId) return;
    try {
      setMapa(await contarNaoLidas(usuarioId, chave ? chave.split(",") : []));
    } catch {
      // silencioso: o contador é informativo
    }
  }, [usuarioId, chave]);

  useEffect(() => {
    void recarregar();
    if (!usuarioId) return;
    const canal = supabase
      .channel("nao-lidas")
      .on("postgres_changes", { event: "*", schema: "public", table: "mensagens" }, () => {
        void recarregar();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "leituras_ordem" }, () => {
        void recarregar();
      })
      .subscribe();
    return () => {
      void supabase.removeChannel(canal);
    };
  }, [usuarioId, recarregar]);

  return mapa;
}
