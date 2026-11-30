import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2,
  MoreVertical,
  Paperclip,
  Pencil,
  Send,
  Trash2,
  Video,
  X,
} from "lucide-react";
import { PriorityBadge, TypeBadge } from "@/components/Badges";
import { Midia } from "@/components/Midia";
import { EtapaDialog, type ValoresEtapa } from "@/components/EtapaDialog";
import {
  enviarMensagem,
  hora,
  listarMensagens,
  listarUsuarios,
  marcarComoLida,
  rotuloDia,
  type Mensagem,
  type Participante,
} from "@/lib/mensagens";
import {
  atualizarEtapa,
  criarEtapa,
  emAberto,
  etapaEmDestaque,
  excluirEtapa,
  formatarPrazo,
  listarEtapas,
  responderEtapa,
  sincronizarAtrasadas,
  statusEfetivo,
  type Etapa,
} from "@/lib/etapas";
import { atualizarOrdem, buscarOrdem, excluirOrdem, type Ordem } from "@/lib/ordens";
import { ordemQueryKeys, ORDEM_STALE_TIME, STALE_TIME_USUARIOS } from "@/lib/ordemQueries";
import { OrdemFormDialog } from "@/components/OrdemFormDialog";
import { formatarTamanho, kindOf } from "@/lib/media";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { sectorLabel } from "@/lib/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function OrdemChat({ id, backTo = "/app/ordens" }: { id: string; backTo?: string }) {
  const { perfil } = useAuth();
  const admin = perfil?.papel === "administrador";

  const queryClient = useQueryClient();

  const ordemQuery = useQuery({
    queryKey: ordemQueryKeys.ordem(id),
    queryFn: () => buscarOrdem(id),
    staleTime: ORDEM_STALE_TIME,
  });
  const mensagensQuery = useQuery({
    queryKey: ordemQueryKeys.mensagens(id),
    queryFn: () => listarMensagens(id),
    staleTime: ORDEM_STALE_TIME,
  });
  const etapasQuery = useQuery({
    queryKey: ordemQueryKeys.etapas(id),
    queryFn: () => listarEtapas(id),
    staleTime: ORDEM_STALE_TIME,
  });
  const usuariosQuery = useQuery({
    queryKey: ordemQueryKeys.usuarios(),
    queryFn: listarUsuarios,
    staleTime: STALE_TIME_USUARIOS,
  });

  const order = ordemQuery.data ?? null;
  const mensagens = useMemo(() => mensagensQuery.data ?? [], [mensagensQuery.data]);
  const etapas = useMemo(() => etapasQuery.data ?? [], [etapasQuery.data]);
  const usuarios = useMemo(() => usuariosQuery.data ?? [], [usuariosQuery.data]);
  const carregando = mensagensQuery.isPending || etapasQuery.isPending || usuariosQuery.isPending;
  const erro = mensagensQuery.isError || etapasQuery.isError ? "Não foi possível carregar a conversa." : null;

  const [dialogAberto, setDialogAberto] = useState(false);
  const [etapaEmEdicao, setEtapaEmEdicao] = useState<Etapa | null>(null);
  const [editandoOrdem, setEditandoOrdem] = useState(false);
  const fimRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLInputElement>(null);

  const nomePorId = useMemo(() => {
    const m = new Map<string, string>();
    for (const u of usuarios) m.set(u.id, u.nome);
    return m;
  }, [usuarios]);

  const recarregarEtapas = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ordemQueryKeys.etapas(id) });
  }, [id, queryClient]);

  // Sincroniza etapas vencidas com o banco uma vez por carregamento; se algo mudou, recarrega.
  useEffect(() => {
    if (!etapasQuery.data) return;
    const vencidas = etapasQuery.data.some(
      (e) => e.status === "pendente" && new Date(e.prazo).getTime() < Date.now(),
    );
    if (!vencidas) return;
    void sincronizarAtrasadas(etapasQuery.data).then(() => {
      void queryClient.invalidateQueries({ queryKey: ordemQueryKeys.etapas(id) });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [etapasQuery.dataUpdatedAt]);

  useEffect(() => {
    const canal = supabase
      .channel(`ordem-${id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "mensagens",
          filter: `ordem_pedido_id=eq.${id}`,
        },
        (payload) => {
          const nova = payload.new as Mensagem;
          queryClient.setQueryData(ordemQueryKeys.mensagens(id), (ant: Mensagem[] | undefined) =>
            ant?.some((m) => m.id === nova.id) ? ant : [...(ant ?? []), nova],
          );
        },
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "etapas",
          filter: `ordem_pedido_id=eq.${id}`,
        },
        () => {
          void queryClient.invalidateQueries({ queryKey: ordemQueryKeys.etapas(id) });
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "ordens",
          filter: `id=eq.${id}`,
        },
        (payload) => {
          queryClient.setQueryData(ordemQueryKeys.ordem(id), payload.new as Ordem);
        },
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(canal);
    };
  }, [id, queryClient]);

  useEffect(() => {
    if (!perfil) return;
    void marcarComoLida(id, perfil.id);
  }, [id, perfil, mensagens.length]);

  useEffect(() => {
    fimRef.current?.scrollIntoView({ block: "end" });
  }, [mensagens.length]);

  const destaque = useMemo(() => etapaEmDestaque(etapas), [etapas]);
  const etapaAberta = useMemo(() => etapas.find(emAberto) ?? null, [etapas]);
  const minhaEtapaAberta =
    etapaAberta && etapaAberta.responsavel_id === perfil?.id ? etapaAberta : null;

  const linhas = useMemo(() => montarTimeline(mensagens, etapas), [mensagens, etapas]);

  const irPara = useCallback((etapa: Etapa) => {
    const alvo = etapa.mensagem_resposta_id
      ? document.getElementById(`msg-${etapa.mensagem_resposta_id}`)
      : document.getElementById(`etapa-${etapa.id}`);
    alvo?.scrollIntoView({ behavior: "smooth", block: "center" });
    alvo?.classList.add("ring-2", "ring-sector");
    window.setTimeout(() => alvo?.classList.remove("ring-2", "ring-sector"), 1600);
  }, []);

  const salvarEtapa = async (valores: ValoresEtapa) => {
    if (!perfil) return;
    if (etapaEmEdicao) {
      await atualizarEtapa(etapaEmEdicao.id, valores);
    } else {
      await criarEtapa({
        ordemId: id,
        criadoPor: perfil.id,
        responsavelId: valores.responsavel_id,
        descricao: valores.descricao,
        prazo: valores.prazo,
      });
    }
    await recarregarEtapas();
  };

  if (ordemQuery.isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="size-8 animate-spin text-sector" />
      </div>
    );
  }

  if (ordemQuery.isError || !order) {
    const mensagemErro =
      ordemQuery.error instanceof Error ? ordemQuery.error.message : "Ordem não encontrada.";
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col items-center justify-center bg-background px-4 text-center">
        <p className="text-destructive">{mensagemErro}</p>
        <Link to={backTo} className="mt-4 text-sm font-medium text-sector">
          Voltar para as ordens
        </Link>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "mx-auto flex min-h-screen w-full max-w-xl flex-col bg-background",
        order.setor === "eletrica" && "sector-eletrica",
      )}
    >
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 px-3 py-2.5 backdrop-blur">
        <div className="flex items-center gap-2">
          <Link
            to={backTo}
            aria-label="Voltar"
            className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <ArrowLeft className="size-5" />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-semibold">{order.titulo}</h1>
            <div className="mt-1 flex items-center gap-1.5">
              <TypeBadge type={`${sectorLabel[order.setor]} · ${order.tipo}`} />
              <PriorityBadge priority={order.prioridade} />
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Opções"
              className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <MoreVertical className="size-5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onSelect={() => {
                  setEtapaEmEdicao(null);
                  setDialogAberto(true);
                }}
              >
                Criar etapa
              </DropdownMenuItem>
              {admin && etapaAberta ? (
                <DropdownMenuItem
                  onSelect={() => {
                    setEtapaEmEdicao(etapaAberta);
                    setDialogAberto(true);
                  }}
                >
                  Editar etapa em aberto
                </DropdownMenuItem>
              ) : null}
              {admin ? (
                <>
                  <DropdownMenuItem onSelect={() => setEditandoOrdem(true)}>
                    <Pencil className="size-4" />
                    Editar ordem
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => {
                      void atualizarOrdem(order.id, {
                        status: order.status === "concluida" ? "aberta" : "concluida",
                      }).then((o) => queryClient.setQueryData(ordemQueryKeys.ordem(id), o));
                    }}
                  >
                    <CheckCircle2 className="size-4" />
                    {order.status === "concluida" ? "Reabrir ordem" : "Marcar como concluída"}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onSelect={() => {
                      if (!window.confirm(`Excluir a ordem "${order.titulo}"? Essa ação não pode ser desfeita.`)) return;
                      void excluirOrdem(order.id).then(() => {
                        queryClient.removeQueries({ queryKey: ordemQueryKeys.ordem(id) });
                        window.location.href = backTo;
                      });
                    }}
                  >
                    <Trash2 className="size-4" />
                    Excluir ordem
                  </DropdownMenuItem>
                </>
              ) : null}
              <DropdownMenuItem>Ver participantes</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {admin ? (
        <OrdemFormDialog
          ordem={order}
          aberto={editandoOrdem}
          onAberto={setEditandoOrdem}
          onSalvo={(o) => queryClient.setQueryData(ordemQueryKeys.ordem(id), o)}
        />
      ) : null}

      {destaque ? (
        <BannerEtapa
          etapa={destaque}
          responsavel={nomePorId.get(destaque.responsavel_id) ?? "Responsável"}
          podeResponder={destaque.responsavel_id === perfil?.id && emAberto(destaque)}
          onResponder={() => composerRef.current?.focus()}
          onAbrir={() => irPara(destaque)}
        />
      ) : null}

      <div className="flex-1 space-y-3 px-3 py-4 pb-28">
        {carregando ? (
          <p className="py-10 text-center text-sm text-muted-foreground">Carregando conversa…</p>
        ) : erro ? (
          <p className="py-10 text-center text-sm text-destructive">{erro}</p>
        ) : linhas.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Nenhuma mensagem ainda. Comece a conversa desta ordem.
          </p>
        ) : (
          linhas.map((linha) =>
            linha.kind === "day" ? (
              <div key={linha.id} className="flex justify-center py-1">
                <span className="rounded-full bg-card px-3 py-1 text-[11px] font-semibold text-muted-foreground">
                  {linha.label}
                </span>
              </div>
            ) : linha.kind === "etapa" ? (
              <CardEtapa
                key={`etapa-${linha.etapa.id}`}
                etapa={linha.etapa}
                responsavel={nomePorId.get(linha.etapa.responsavel_id) ?? "Responsável"}
                admin={admin}
                onAbrir={() => irPara(linha.etapa)}
                onEditar={() => {
                  setEtapaEmEdicao(linha.etapa);
                  setDialogAberto(true);
                }}
                onExcluir={async () => {
                  await excluirEtapa(linha.etapa.id);
                  await recarregarEtapas();
                }}
              />
            ) : (
              <Bolha
                key={linha.mensagem.id}
                mensagem={linha.mensagem}
                own={linha.mensagem.usuario_id === perfil?.id}
                autor={nomePorId.get(linha.mensagem.usuario_id) ?? "Equipe"}
              />
            ),
          )
        )}
        <div ref={fimRef} />
      </div>

      <Composer
        ordemId={id}
        usuarios={usuarios}
        inputRef={composerRef}
        etapaParaResponder={minhaEtapaAberta}
        onRespondeu={recarregarEtapas}
      />

      <EtapaDialog
        open={dialogAberto}
        onOpenChange={setDialogAberto}
        usuarios={usuarios}
        etapa={etapaEmEdicao}
        onSubmit={salvarEtapa}
      />
    </div>
  );
}

function BannerEtapa({
  etapa,
  responsavel,
  podeResponder,
  onResponder,
  onAbrir,
}: {
  etapa: Etapa;
  responsavel: string;
  podeResponder: boolean;
  onResponder: () => void;
  onAbrir: () => void;
}) {
  const status = statusEfetivo(etapa);

  if (status === "respondida" || status === "finalizada") {
    return (
      <button
        type="button"
        onClick={onAbrir}
        className="mx-3 mt-3 flex w-auto items-center gap-2 rounded-2xl bg-card p-3 text-left text-muted-foreground"
      >
        <CheckCircle2 className="size-4" />
        <div className="min-w-0">
          <p className="text-xs font-semibold text-foreground">Etapa respondida</p>
          <p className="truncate text-[11.5px]">
            {etapa.descricao} · {responsavel}
          </p>
        </div>
      </button>
    );
  }

  const atrasada = status === "atrasada";
  return (
    <div
      className={cn(
        "mx-3 mt-3 rounded-2xl border p-3.5",
        atrasada
          ? "border-destructive/50 bg-destructive/15"
          : "border-sector/40 bg-sector-soft",
      )}
    >
      <div className="flex items-start gap-2.5">
        {atrasada ? (
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />
        ) : (
          <Clock className="mt-0.5 size-5 shrink-0 text-sector" />
        )}
        <button type="button" onClick={onAbrir} className="min-w-0 flex-1 text-left">
          <p
            className={cn(
              "text-[11px] font-bold tracking-wide",
              atrasada ? "text-destructive" : "text-sector",
            )}
          >
            {atrasada ? "ETAPA ATRASADA" : "ETAPA PENDENTE"}
          </p>
          <p className="mt-0.5 text-sm font-semibold">{etapa.descricao}</p>
          <p className="mt-0.5 text-[11.5px] text-muted-foreground">
            Previsão {formatarPrazo(etapa.prazo)} · responsável {responsavel}
          </p>
        </button>
        {podeResponder ? (
          <button
            type="button"
            onClick={onResponder}
            className={cn(
              "shrink-0 rounded-xl px-3 py-2 text-xs font-bold",
              atrasada ? "bg-destructive text-white" : "bg-sector text-sector-foreground",
            )}
          >
            Responder
          </button>
        ) : null}
      </div>
    </div>
  );
}

function CardEtapa({
  etapa,
  responsavel,
  admin,
  onAbrir,
  onEditar,
  onExcluir,
}: {
  etapa: Etapa;
  responsavel: string;
  admin: boolean;
  onAbrir: () => void;
  onEditar: () => void;
  onExcluir: () => Promise<void>;
}) {
  const status = statusEfetivo(etapa);
  return (
    <div className="flex justify-center">
      <div
        id={`etapa-${etapa.id}`}
        className="w-full max-w-[85%] rounded-2xl border border-border bg-card px-3.5 py-3 transition-shadow"
      >
        <div className="flex items-start gap-2.5">
          <Clock className="mt-0.5 size-4 shrink-0 text-sector" />
          <button type="button" onClick={onAbrir} className="min-w-0 flex-1 text-left">
            <p className="text-[10.5px] font-bold uppercase tracking-wide text-muted-foreground">
              Etapa criada · {status}
            </p>
            <p className="mt-0.5 text-[13.5px] font-semibold">{etapa.descricao}</p>
            <p className="mt-0.5 text-[11.5px] text-muted-foreground">
              Previsão {formatarPrazo(etapa.prazo)} · {responsavel}
            </p>
          </button>
          {admin ? (
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                aria-label="Editar etapa"
                onClick={onEditar}
                className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <Pencil className="size-3.5" />
              </button>
              <button
                type="button"
                aria-label="Excluir etapa"
                onClick={() => void onExcluir()}
                className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-destructive"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

type Linha =
  | { kind: "day"; id: string; label: string }
  | { kind: "msg"; mensagem: Mensagem }
  | { kind: "etapa"; etapa: Etapa };

function montarTimeline(mensagens: Mensagem[], etapas: Etapa[]): Linha[] {
  const itens = [
    ...mensagens.map((m) => ({ at: m.criado_em, linha: { kind: "msg", mensagem: m } as Linha })),
    ...etapas.map((e) => ({ at: e.criado_em, linha: { kind: "etapa", etapa: e } as Linha })),
  ].sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());

  const linhas: Linha[] = [];
  let ultimo = "";
  for (const item of itens) {
    const rotulo = rotuloDia(item.at);
    if (rotulo !== ultimo) {
      linhas.push({ kind: "day", id: `d-${rotulo}-${item.at}`, label: rotulo });
      ultimo = rotulo;
    }
    linhas.push(item.linha);
  }
  return linhas;
}

function Bolha({
  mensagem,
  own,
  autor,
}: {
  mensagem: Mensagem;
  own: boolean;
  autor: string;
}) {
  return (
    <div className={cn("flex", own ? "justify-end" : "justify-start")}>
      <div
        id={`msg-${mensagem.id}`}
        className={cn(
          "max-w-[80%] rounded-2xl px-3.5 py-2.5 transition-shadow",
          own ? "rounded-br-md bg-bubble-own" : "rounded-bl-md bg-bubble-other",
        )}
      >
        {!own ? <p className="mb-0.5 text-[11.5px] font-bold text-sector">{autor}</p> : null}
        <Midia mensagem={mensagem} />
        {mensagem.conteudo ? (
          <p className="whitespace-pre-wrap text-[13.5px] leading-relaxed">
            {renderMentions(mensagem.conteudo)}
          </p>
        ) : null}
        <p className="mt-1 text-right text-[10.5px] text-muted-foreground">
          {hora(mensagem.criado_em)}
        </p>
      </div>
    </div>
  );
}

function Composer({
  ordemId,
  usuarios,
  inputRef,
  etapaParaResponder,
  onRespondeu,
}: {
  ordemId: string;
  usuarios: Participante[];
  inputRef: React.RefObject<HTMLInputElement | null>;
  etapaParaResponder: Etapa | null;
  onRespondeu: () => Promise<void>;
}) {
  const { perfil } = useAuth();
  const [texto, setTexto] = useState("");
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [falha, setFalha] = useState<string | null>(null);
  const [buscaMencao, setBuscaMencao] = useState<string | null>(null);
  const arquivoRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLInputElement>(null);

  const candidatos = useMemo(() => {
    if (buscaMencao === null) return [];
    const termo = buscaMencao.toLowerCase();
    return usuarios
      .filter((u) => u.id !== perfil?.id && u.nome.toLowerCase().includes(termo))
      .slice(0, 5);
  }, [buscaMencao, usuarios, perfil?.id]);

  const atualizarTexto = (valor: string) => {
    setTexto(valor);
    const m = /@([\p{L}0-9]*)$/u.exec(valor);
    setBuscaMencao(m ? (m[1] ?? "") : null);
  };

  const escolherMencao = (u: Participante) => {
    setTexto((t) => t.replace(/@([\p{L}0-9]*)$/u, `@${primeiroNome(u.nome)} `));
    setBuscaMencao(null);
    inputRef.current?.focus();
  };

  const enviar = useCallback(async () => {
    if (!perfil || enviando) return;
    if (!texto.trim() && !arquivo) return;
    setEnviando(true);
    setFalha(null);
    try {
      const mensagem = await enviarMensagem({
        ordemId,
        usuarioId: perfil.id,
        conteudo: texto,
        mencoes: idsMencionados(texto, usuarios),
        arquivo,
      });
      if (etapaParaResponder) {
        await responderEtapa(etapaParaResponder.id, mensagem.id);
        await onRespondeu();
      }
      setTexto("");
      setArquivo(null);
      setBuscaMencao(null);
    } catch {
      setFalha("Não foi possível enviar. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  }, [perfil, enviando, texto, arquivo, ordemId, usuarios, etapaParaResponder, onRespondeu]);

  return (
    <div className="fixed bottom-0 left-1/2 w-full max-w-xl -translate-x-1/2 border-t border-border bg-background/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
      {candidatos.length > 0 ? (
        <div className="mb-2 overflow-hidden rounded-xl border border-border bg-card">
          {candidatos.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => escolherMencao(u)}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] hover:bg-secondary"
            >
              <span className="inline-flex size-6 items-center justify-center rounded-full bg-sector-soft text-[10px] font-bold text-sector">
                {u.nome.slice(0, 2).toUpperCase()}
              </span>
              <span className="font-medium">{u.nome}</span>
              {u.setor ? (
                <span className="ml-auto text-[11px] text-muted-foreground">
                  {sectorLabel[u.setor]}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      ) : null}

      {etapaParaResponder ? (
        <p className="mb-2 flex items-center gap-1.5 text-[11.5px] font-semibold text-sector">
          <Clock className="size-3.5" />
          Respondendo a etapa: {etapaParaResponder.descricao}
        </p>
      ) : null}

      {arquivo ? (
        <div className="mb-2 flex items-center gap-2 rounded-xl bg-card px-3 py-2 text-[12.5px]">
          <span className="truncate font-medium">{arquivo.name}</span>
          <span className="text-muted-foreground">
            {kindOf(arquivo) === "arquivo" ? "" : "será comprimido · "}
            {formatarTamanho(arquivo.size)}
          </span>
          <button
            type="button"
            aria-label="Remover anexo"
            onClick={() => setArquivo(null)}
            className="ml-auto text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : null}

      {falha ? <p className="mb-2 text-[12px] font-semibold text-destructive">{falha}</p> : null}

      <div className="flex items-center gap-2 rounded-2xl bg-card px-3 py-2">
        <button
          type="button"
          aria-label="Anexar arquivo"
          onClick={() => arquivoRef.current?.click()}
          className="text-muted-foreground hover:text-foreground"
        >
          <Paperclip className="size-5" />
        </button>
        <button
          type="button"
          aria-label="Gravar ou anexar vídeo"
          onClick={() => videoRef.current?.click()}
          className="text-muted-foreground hover:text-foreground"
        >
          <Video className="size-5" />
        </button>
        <input
          ref={arquivoRef}
          type="file"
          className="hidden"
          onChange={(e) => setArquivo(e.target.files?.[0] ?? null)}
        />
        <input
          ref={videoRef}
          type="file"
          accept="video/*"
          capture="environment"
          className="hidden"
          onChange={(e) => setArquivo(e.target.files?.[0] ?? null)}
        />
        <input
          ref={inputRef}
          value={texto}
          onChange={(e) => atualizarTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void enviar();
            }
          }}
          onPaste={(e) => {
            const arq = Array.from(e.clipboardData.files)[0];
            if (arq) {
              e.preventDefault();
              setArquivo(arq);
            }
          }}
          placeholder="Mensagem"
          className="w-full bg-transparent py-1.5 text-sm outline-none placeholder:text-muted-foreground"
        />
        <button
          type="button"
          aria-label="Enviar"
          onClick={() => void enviar()}
          disabled={enviando || (!texto.trim() && !arquivo)}
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-sector text-sector-foreground disabled:opacity-50"
        >
          {enviando ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
        </button>
      </div>
    </div>
  );
}

function primeiroNome(nome: string) {
  return nome.trim().split(/\s+/)[0] ?? nome;
}

function idsMencionados(texto: string, usuarios: Participante[]) {
  const ids = new Set<string>();
  for (const u of usuarios) {
    const alvo = primeiroNome(u.nome).toLowerCase();
    if (new RegExp(`@${escapar(alvo)}\\b`, "iu").test(texto.toLowerCase())) ids.add(u.id);
  }
  return [...ids];
}

function escapar(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function renderMentions(text: string) {
  return text.split(/(@[\p{L}0-9]+)/gu).map((part, i) =>
    part.startsWith("@") ? (
      <span key={i} className="font-semibold text-sector">
        {part}
      </span>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}
