import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Sector } from "@/lib/types";

export type Ordem = {
  id: string;
  titulo: string;
  setor: Sector;
  tipo: string;
  prioridade: "baixa" | "media" | "alta" | "urgente";
  status: "aberta" | "concluida";
  criado_por: string | null;
  criado_em: string;
  atualizado_em: string;
};

const CAMPOS = "id, titulo, setor, tipo, prioridade, status, criado_por, criado_em, atualizado_em";

export async function listarOrdens(): Promise<Ordem[]> {
  const { data, error } = await supabase.from("ordens").select(CAMPOS).order("atualizado_em", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Ordem[];
}

export async function buscarOrdem(id: string): Promise<Ordem | null> {
  const { data, error } = await supabase.from("ordens").select(CAMPOS).eq("id", id).maybeSingle();
  if (error) throw error;
  return (data as Ordem | null) ?? null;
}

export async function criarOrdem(input: {
  titulo: string;
  setor: Sector;
  tipo: string;
  prioridade: Ordem["prioridade"];
  usuarioId: string;
}): Promise<Ordem> {
  const { data, error } = await supabase
    .from("ordens")
    .insert({
      titulo: input.titulo.trim(),
      setor: input.setor,
      tipo: input.tipo.trim(),
      prioridade: input.prioridade,
      criado_por: input.usuarioId,
    })
    .select(CAMPOS)
    .single();
  if (error) throw error;
  return data as Ordem;
}

export async function atualizarOrdem(
  id: string,
  campos: Partial<Pick<Ordem, "titulo" | "setor" | "tipo" | "prioridade" | "status">>,
): Promise<Ordem> {
  const payload = { ...campos };
  if (payload.titulo) payload.titulo = payload.titulo.trim();
  if (payload.tipo) payload.tipo = payload.tipo.trim();
  const { data, error } = await supabase.from("ordens").update(payload).eq("id", id).select(CAMPOS).single();
  if (error) throw error;
  return data as Ordem;
}

export async function excluirOrdem(id: string) {
  const { error } = await supabase.from("ordens").delete().eq("id", id);
  if (error) throw error;
}

/** Lista de ordens em tempo real, filtrada por setor. */
export function useOrdens(setor?: Sector) {
  const [ordens, setOrdens] = useState<Ordem[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const recarregar = useCallback(async () => {
    try {
      setErro(null);
      const lista = await listarOrdens();
      setOrdens(setor ? lista.filter((o) => o.setor === setor) : lista);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar ordens");
    } finally {
      setCarregando(false);
    }
  }, [setor]);

  useEffect(() => {
    setCarregando(true);
    void recarregar();
    const canal = supabase
      .channel("ordens-lista")
      .on("postgres_changes", { event: "*", schema: "public", table: "ordens" }, () => {
        void recarregar();
      })
      .subscribe();
    return () => {
      void supabase.removeChannel(canal);
    };
  }, [recarregar]);

  return { ordens, carregando, erro, recarregar };
}
