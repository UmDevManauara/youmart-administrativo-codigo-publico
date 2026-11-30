import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { criarOrdem } from "@/lib/ordens";
import { listarTiposServico, type TipoServico } from "@/lib/tiposServico";
import { sectorLabel, type Sector } from "@/lib/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_admin/ordens/nova")({
  head: () => ({
    meta: [
      { title: "Nova Ordem — Youmart Administrativo" },
      { name: "description", content: "Criar nova ordem de serviço no painel administrativo." },
      { property: "og:title", content: "Nova Ordem — Youmart Administrativo" },
      { property: "og:description", content: "Criar nova ordem de serviço." },
    ],
  }),
  component: NovaOrdemPage,
});

function NovaOrdemPage() {
  const { perfil } = useAuth();
  const navigate = useNavigate();
  const [titulo, setTitulo] = useState("");
  const [setor, setSetor] = useState<Sector>(perfil?.setor ?? "instalacao");
  const [tipos, setTipos] = useState<TipoServico[]>([]);
  const [tipo, setTipo] = useState("");
  const [prioridade, setPrioridade] = useState<"baixa" | "media" | "alta" | "urgente">("media");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    void listarTiposServico().then(setTipos);
  }, []);

  const tiposDoSetor = tipos.filter((t) => t.setor === setor);

  useEffect(() => {
    if (tiposDoSetor.length > 0 && !tiposDoSetor.some((t) => t.nome === tipo)) {
      setTipo(tiposDoSetor[0]?.nome ?? "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setor, tipos]);

  const handleSetor = (s: Sector) => {
    setSetor(s);
  };

  const salvar = async () => {
    if (!perfil || !titulo.trim() || !tipo) return;
    setSalvando(true);
    try {
      const ordem = await criarOrdem({
        titulo: titulo.trim(),
        setor,
        tipo,
        prioridade,
        usuarioId: perfil.id,
      });
      await navigate({ to: "/ordens/$id", params: { id: ordem.id } });
    } catch {
      setSalvando(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate({ to: "/ordens" })}
          className="rounded-full p-2 text-muted-foreground hover:bg-secondary"
        >
          <ArrowLeft className="size-5" />
        </button>
        <h1 className="text-2xl font-bold">Nova Ordem</h1>
      </div>

      <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
        <div>
          <label className="mb-1 block text-sm font-medium">Título / Local</label>
          <input
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ex: Shopping Ponta Negra — Câmeras do estoque"
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Setor</label>
            <Select value={setor} onValueChange={(v) => handleSetor(v as Sector)}>
              <SelectTrigger className="h-11 w-full rounded-xl border-border bg-background text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="instalacao">{sectorLabel.instalacao}</SelectItem>
                <SelectItem value="eletrica">{sectorLabel.eletrica}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Tipo</label>
            <Select
              value={tipo}
              onValueChange={setTipo}
              disabled={tiposDoSetor.length === 0}
            >
              <SelectTrigger className="h-11 w-full rounded-xl border-border bg-background text-sm">
                <SelectValue
                  placeholder={tiposDoSetor.length === 0 ? "Nenhum tipo cadastrado" : "Selecione…"}
                />
              </SelectTrigger>
              <SelectContent>
                {tiposDoSetor.map((t) => (
                  <SelectItem key={t.id} value={t.nome}>
                    {t.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Prioridade</label>
          <div className="flex flex-wrap gap-2">
            {(["baixa", "media", "alta", "urgente"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPrioridade(p)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                  prioridade === p
                    ? "bg-sector text-sector-foreground"
                    : "bg-secondary text-secondary-foreground"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => void salvar()}
          disabled={salvando || !titulo.trim() || !tipo}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sector px-5 py-2.5 text-sm font-semibold text-sector-foreground disabled:opacity-50"
        >
          <Save className="size-4" />
          {salvando ? "Criando…" : "Criar Ordem"}
        </button>
      </div>
    </div>
  );
}
