import { supabase } from "@/integrations/supabase/client";
import { comprimir, kindOf } from "@/lib/media";

export const BUCKET_MIDIA = "ordens-midia";

export type TipoMensagem = "texto" | "imagem" | "video" | "arquivo";

export type Mensagem = {
  id: string;
  ordem_pedido_id: string;
  usuario_id: string;
  tipo: TipoMensagem;
  conteudo: string | null;
  url_midia: string | null;
  mencoes: string[];
  criado_em: string;
};

export type Participante = {
  id: string;
  nome: string;
  login: string;
  setor: "instalacao" | "eletrica" | null;
};

export async function listarMensagens(ordemId: string): Promise<Mensagem[]> {
  const { data, error } = await supabase
    .from("mensagens")
    .select("id, ordem_pedido_id, usuario_id, tipo, conteudo, url_midia, mencoes, criado_em")
    .eq("ordem_pedido_id", ordemId)
    .order("criado_em", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Mensagem[];
}

export async function listarUsuarios(): Promise<Participante[]> {
  const { data, error } = await supabase
    .from("usuarios")
    .select("id, nome, login, setor")
    .order("nome");
  if (error) throw error;
  return (data ?? []) as Participante[];
}

export async function enviarMensagem(input: {
  ordemId: string;
  usuarioId: string;
  conteudo: string;
  mencoes?: string[];
  arquivo?: File | null;
}): Promise<Mensagem> {
  let tipo: TipoMensagem = "texto";
  let urlMidia: string | null = null;

  if (input.arquivo) {
    tipo = kindOf(input.arquivo);
    const comprimido = await comprimir(input.arquivo);
    const caminho = `${input.ordemId}/${input.usuarioId}/${Date.now()}-${sanitizar(comprimido.name)}`;
    const { error: upErro } = await supabase.storage
      .from(BUCKET_MIDIA)
      .upload(caminho, comprimido, { contentType: comprimido.type, upsert: false });
    if (upErro) throw upErro;
    urlMidia = caminho;
  }

  const { data, error } = await supabase
    .from("mensagens")
    .insert({
      ordem_pedido_id: input.ordemId,
      usuario_id: input.usuarioId,
      tipo,
      conteudo: input.conteudo.trim() || null,
      url_midia: urlMidia,
      mencoes: input.mencoes ?? [],
    })
    .select("id, ordem_pedido_id, usuario_id, tipo, conteudo, url_midia, mencoes, criado_em")
    .single();
  if (error) throw error;
  return data as Mensagem;
}

/** O bucket é privado: a mídia é lida por URL assinada temporária. */
export async function urlAssinada(caminho: string, segundos = 3600) {
  const { data } = await supabase.storage.from(BUCKET_MIDIA).createSignedUrl(caminho, segundos);
  return data?.signedUrl ?? null;
}

export async function marcarComoLida(ordemId: string, usuarioId: string) {
  await supabase
    .from("leituras_ordem")
    .upsert(
      { ordem_pedido_id: ordemId, usuario_id: usuarioId, lido_em: new Date().toISOString() },
      { onConflict: "usuario_id,ordem_pedido_id" },
    );
}

export type NaoLidas = { total: number; mencoes: number };

/** Conta mensagens de outras pessoas criadas após a última leitura de cada ordem. */
export async function contarNaoLidas(
  usuarioId: string,
  ordemIds: string[],
): Promise<Record<string, NaoLidas>> {
  if (ordemIds.length === 0) return {};

  const [{ data: leituras }, { data: msgs }] = await Promise.all([
    supabase
      .from("leituras_ordem")
      .select("ordem_pedido_id, lido_em")
      .eq("usuario_id", usuarioId)
      .in("ordem_pedido_id", ordemIds),
    supabase
      .from("mensagens")
      .select("ordem_pedido_id, usuario_id, mencoes, criado_em")
      .in("ordem_pedido_id", ordemIds),
  ]);

  const lidoEm = new Map<string, number>();
  for (const l of leituras ?? []) lidoEm.set(l.ordem_pedido_id, new Date(l.lido_em).getTime());

  const resultado: Record<string, NaoLidas> = {};
  for (const m of msgs ?? []) {
    if (m.usuario_id === usuarioId) continue;
    const corte = lidoEm.get(m.ordem_pedido_id) ?? 0;
    if (new Date(m.criado_em).getTime() <= corte) continue;
    const atual = resultado[m.ordem_pedido_id] ?? { total: 0, mencoes: 0 };
    atual.total += 1;
    if ((m.mencoes ?? []).includes(usuarioId)) atual.mencoes += 1;
    resultado[m.ordem_pedido_id] = atual;
  }
  return resultado;
}

function sanitizar(nome: string) {
  return nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9.\-_]/g, "_")
    .slice(-60);
}

const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

export function rotuloDia(iso: string) {
  const d = new Date(iso);
  const hoje = new Date();
  const dia = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((dia(hoje) - dia(d)) / 86_400_000);
  if (diff === 0) return "Hoje";
  if (diff === 1) return "Ontem";
  if (diff < 7) return DIAS[d.getDay()]!;
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function hora(iso: string) {
  return new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}
