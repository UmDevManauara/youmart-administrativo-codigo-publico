import { supabase } from "@/integrations/supabase/client";
import type { Sector } from "@/lib/types";

export type TipoServico = {
  id: string;
  setor: Sector;
  nome: string;
  criado_em: string;
};

const CAMPOS = "id, setor, nome, criado_em";

export async function listarTiposServico(): Promise<TipoServico[]> {
  const { data, error } = await supabase.from("tipos_servico").select(CAMPOS).order("nome");
  if (error) throw error;
  return (data ?? []) as TipoServico[];
}

export async function criarTipoServico(input: { setor: Sector; nome: string }): Promise<TipoServico> {
  const { data, error } = await supabase
    .from("tipos_servico")
    .insert({ setor: input.setor, nome: input.nome.trim() })
    .select(CAMPOS)
    .single();
  if (error) throw error;
  return data as TipoServico;
}

export async function atualizarTipoServico(id: string, nome: string): Promise<TipoServico> {
  const { data, error } = await supabase
    .from("tipos_servico")
    .update({ nome: nome.trim() })
    .eq("id", id)
    .select(CAMPOS)
    .single();
  if (error) throw error;
  return data as TipoServico;
}

export async function excluirTipoServico(id: string) {
  const { error } = await supabase.from("tipos_servico").delete().eq("id", id);
  if (error) throw error;
}
