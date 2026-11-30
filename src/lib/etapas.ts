import { supabase } from "@/integrations/supabase/client";

export type EtapaStatus = "pendente" | "respondida" | "atrasada" | "finalizada";

export type Etapa = {
  id: string;
  ordem_pedido_id: string;
  criado_por: string;
  responsavel_id: string;
  descricao: string;
  prazo: string;
  status: EtapaStatus;
  respondida_em: string | null;
  mensagem_resposta_id: string | null;
  criado_em: string;
};

const CAMPOS =
  "id, ordem_pedido_id, criado_por, responsavel_id, descricao, prazo, status, respondida_em, mensagem_resposta_id, criado_em";

/** Etapa pendente cujo prazo já passou conta como atrasada mesmo antes do job rodar. */
export function statusEfetivo(etapa: Etapa): EtapaStatus {
  if (etapa.status === "pendente" && new Date(etapa.prazo).getTime() < Date.now()) {
    return "atrasada";
  }
  return etapa.status;
}

export function emAberto(etapa: Etapa) {
  const s = statusEfetivo(etapa);
  return s === "pendente" || s === "atrasada";
}

/** Banner neutro de "Etapa respondida" some do destaque fixo após 2 dias. */
const JANELA_RESPONDIDA_MS = 2 * 24 * 60 * 60 * 1000;

export function respondidaRecente(etapa: Etapa) {
  if (etapa.status !== "respondida" || !etapa.respondida_em) return false;
  return Date.now() - new Date(etapa.respondida_em).getTime() < JANELA_RESPONDIDA_MS;
}

/** Só uma etapa fica em destaque por Ordem: a aberta mais recente, senão a respondida recente. */
export function etapaEmDestaque(etapas: Etapa[]): Etapa | null {
  const abertas = etapas.filter(emAberto);
  if (abertas.length > 0) {
    return abertas.reduce((a, b) =>
      new Date(a.criado_em) > new Date(b.criado_em) ? a : b,
    );
  }
  const recentes = etapas.filter(respondidaRecente);
  if (recentes.length === 0) return null;
  return recentes.reduce((a, b) =>
    new Date(a.respondida_em!) > new Date(b.respondida_em!) ? a : b,
  );
}

export function progresso(etapas: Etapa[]) {
  const total = etapas.length;
  const concluidas = etapas.filter((e) => {
    const s = statusEfetivo(e);
    return s === "respondida" || s === "finalizada";
  }).length;
  const atrasada = etapas.some((e) => statusEfetivo(e) === "atrasada");
  return { total, concluidas, atrasada };
}

export async function listarEtapas(ordemId: string): Promise<Etapa[]> {
  const { data, error } = await supabase
    .from("etapas")
    .select(CAMPOS)
    .eq("ordem_pedido_id", ordemId)
    .order("criado_em", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Etapa[];
}

export async function listarEtapasDasOrdens(ordemIds: string[]): Promise<Etapa[]> {
  if (ordemIds.length === 0) return [];
  const { data, error } = await supabase
    .from("etapas")
    .select(CAMPOS)
    .in("ordem_pedido_id", ordemIds)
    .order("criado_em", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Etapa[];
}

export async function listarMinhasEtapas(usuarioId: string): Promise<Etapa[]> {
  const { data, error } = await supabase
    .from("etapas")
    .select(CAMPOS)
    .eq("responsavel_id", usuarioId);
  if (error) throw error;
  return (data ?? []) as Etapa[];
}

export async function criarEtapa(input: {
  ordemId: string;
  criadoPor: string;
  responsavelId: string;
  descricao: string;
  prazo: string;
}): Promise<Etapa> {
  const { data, error } = await supabase
    .from("etapas")
    .insert({
      ordem_pedido_id: input.ordemId,
      criado_por: input.criadoPor,
      responsavel_id: input.responsavelId,
      descricao: input.descricao.trim(),
      prazo: new Date(input.prazo).toISOString(),
    })
    .select(CAMPOS)
    .single();
  if (error) throw error;
  return data as Etapa;
}

export async function atualizarEtapa(
  id: string,
  campos: Partial<Pick<Etapa, "descricao" | "prazo" | "responsavel_id" | "status">>,
): Promise<Etapa> {
  const payload = { ...campos };
  if (payload.prazo) payload.prazo = new Date(payload.prazo).toISOString();
  const { data, error } = await supabase
    .from("etapas")
    .update(payload)
    .eq("id", id)
    .select(CAMPOS)
    .single();
  if (error) throw error;
  return data as Etapa;
}

export async function excluirEtapa(id: string) {
  const { error } = await supabase.from("etapas").delete().eq("id", id);
  if (error) throw error;
}

/** Vincula a mensagem enviada pelo responsável à etapa em aberto. */
export async function responderEtapa(etapaId: string, mensagemId: string): Promise<Etapa> {
  const { data, error } = await supabase
    .from("etapas")
    .update({
      status: "respondida",
      respondida_em: new Date().toISOString(),
      mensagem_resposta_id: mensagemId,
    })
    .eq("id", etapaId)
    .select(CAMPOS)
    .single();
  if (error) throw error;
  return data as Etapa;
}

/** Sincroniza no banco as etapas cujo prazo venceu (as que o usuário pode atualizar). */
export async function sincronizarAtrasadas(etapas: Etapa[]) {
  const vencidas = etapas.filter(
    (e) => e.status === "pendente" && new Date(e.prazo).getTime() < Date.now(),
  );
  if (vencidas.length === 0) return;
  await supabase
    .from("etapas")
    .update({ status: "atrasada" })
    .in(
      "id",
      vencidas.map((e) => e.id),
    );
}

export function formatarPrazo(prazo: string) {
  const d = new Date(prazo);
  const hoje = new Date();
  const dia = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((dia(d) - dia(hoje)) / 86_400_000);
  const hora = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  if (diff === 0) return `hoje, ${hora}`;
  if (diff === 1) return `amanhã, ${hora}`;
  if (diff === -1) return `ontem, ${hora}`;
  return `${d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}, ${hora}`;
}

export function paraInputLocal(iso: string) {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
