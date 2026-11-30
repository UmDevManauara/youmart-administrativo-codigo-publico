import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Check, ListTree, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  atualizarTipoServico,
  criarTipoServico,
  excluirTipoServico,
  listarTiposServico,
  type TipoServico,
} from "@/lib/tiposServico";
import { sectorLabel, type Sector } from "@/lib/types";

export const Route = createFileRoute("/_admin/configuracoes/servicos")({
  head: () => ({
    meta: [
      { title: "Configurar Ordens e Serviços — Youmart Administrativo" },
      {
        name: "description",
        content: "Gerencie os tipos de serviço disponíveis para Instalação e Elétrica.",
      },
      { property: "og:title", content: "Configurar Ordens e Serviços — Youmart Administrativo" },
      {
        property: "og:description",
        content: "Gerencie os tipos de serviço disponíveis para Instalação e Elétrica.",
      },
    ],
  }),
  component: ServicosPage,
});

function ServicosPage() {
  const [tipos, setTipos] = useState<TipoServico[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      setErro(null);
      const lista = await listarTiposServico();
      setTipos(lista);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar tipos de serviço.");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  return (
    <div>
      <h1 className="text-2xl font-bold">Configurar Ordens e Serviços</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Gerencie os tipos de serviço disponíveis ao criar ou editar uma ordem, por setor.
      </p>

      {erro ? <p className="mt-4 text-sm text-destructive">{erro}</p> : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ListaTipos
          setor="instalacao"
          carregando={carregando}
          tipos={tipos.filter((t) => t.setor === "instalacao")}
          onMudou={carregar}
          onErro={setErro}
        />
        <ListaTipos
          setor="eletrica"
          carregando={carregando}
          tipos={tipos.filter((t) => t.setor === "eletrica")}
          onMudou={carregar}
          onErro={setErro}
        />
      </div>
    </div>
  );
}

function ListaTipos({
  setor,
  tipos,
  carregando,
  onMudou,
  onErro,
}: {
  setor: Sector;
  tipos: TipoServico[];
  carregando: boolean;
  onMudou: () => Promise<void>;
  onErro: (msg: string | null) => void;
}) {
  const [novoNome, setNovoNome] = useState("");
  const [criando, setCriando] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [valorEdicao, setValorEdicao] = useState("");
  const [salvandoId, setSalvandoId] = useState<string | null>(null);
  const [excluindoId, setExcluindoId] = useState<string | null>(null);

  const adicionar = async () => {
    if (!novoNome.trim()) return;
    setCriando(true);
    onErro(null);
    try {
      await criarTipoServico({ setor, nome: novoNome.trim() });
      setNovoNome("");
      await onMudou();
    } catch (e) {
      onErro(e instanceof Error ? e.message : "Erro ao criar tipo de serviço.");
    } finally {
      setCriando(false);
    }
  };

  const iniciarEdicao = (t: TipoServico) => {
    setEditandoId(t.id);
    setValorEdicao(t.nome);
  };

  const salvarEdicao = async (id: string) => {
    if (!valorEdicao.trim()) return;
    setSalvandoId(id);
    onErro(null);
    try {
      await atualizarTipoServico(id, valorEdicao.trim());
      setEditandoId(null);
      await onMudou();
    } catch (e) {
      onErro(e instanceof Error ? e.message : "Erro ao editar tipo de serviço.");
    } finally {
      setSalvandoId(null);
    }
  };

  const remover = async (t: TipoServico) => {
    if (!window.confirm(`Excluir o tipo "${t.nome}"? Ordens que já usam esse tipo não são afetadas.`)) return;
    setExcluindoId(t.id);
    onErro(null);
    try {
      await excluirTipoServico(t.id);
      await onMudou();
    } catch (e) {
      onErro(e instanceof Error ? e.message : "Erro ao excluir tipo de serviço.");
    } finally {
      setExcluindoId(null);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-4 flex items-center gap-2">
        <ListTree className="size-5 text-sector" />
        <h2 className="text-lg font-semibold">Tipos — {sectorLabel[setor]}</h2>
        <span className="ml-auto rounded-full bg-sector/10 px-2 py-0.5 text-xs font-semibold text-sector">
          {tipos.length}
        </span>
      </div>

      {carregando ? (
        <p className="py-6 text-center text-sm text-muted-foreground">Carregando…</p>
      ) : tipos.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">Nenhum tipo cadastrado.</p>
      ) : (
        <ul className="space-y-2">
          {tipos.map((t) => (
            <li
              key={t.id}
              className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2"
            >
              {editandoId === t.id ? (
                <>
                  <input
                    autoFocus
                    value={valorEdicao}
                    onChange={(e) => setValorEdicao(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") void salvarEdicao(t.id);
                      if (e.key === "Escape") setEditandoId(null);
                    }}
                    className="min-w-0 flex-1 rounded-lg border border-border bg-card px-2 py-1 text-sm outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Salvar"
                    onClick={() => void salvarEdicao(t.id)}
                    disabled={salvandoId === t.id || !valorEdicao.trim()}
                    className="rounded-full p-1.5 text-sector hover:bg-secondary disabled:opacity-50"
                  >
                    {salvandoId === t.id ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Check className="size-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label="Cancelar"
                    onClick={() => setEditandoId(null)}
                    className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary"
                  >
                    <X className="size-4" />
                  </button>
                </>
              ) : (
                <>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{t.nome}</span>
                  <button
                    type="button"
                    aria-label={`Editar ${t.nome}`}
                    onClick={() => iniciarEdicao(t)}
                    className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    <Pencil className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Excluir ${t.nome}`}
                    onClick={() => void remover(t)}
                    disabled={excluindoId === t.id}
                    className="rounded-full p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                  >
                    {excluindoId === t.id ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="size-3.5" />
                    )}
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex items-center gap-2">
        <input
          value={novoNome}
          onChange={(e) => setNovoNome(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") void adicionar();
          }}
          placeholder="Novo tipo"
          className="min-w-0 flex-1 rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none"
        />
        <button
          type="button"
          onClick={() => void adicionar()}
          disabled={criando || !novoNome.trim()}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-sector px-3 py-2 text-xs font-semibold text-sector-foreground disabled:opacity-50"
        >
          {criando ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}
          Adicionar
        </button>
      </div>
    </div>
  );
}
