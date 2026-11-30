import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { atualizarOrdem, type Ordem } from "@/lib/ordens";
import { listarTiposServico, type TipoServico } from "@/lib/tiposServico";
import { sectorLabel, type Sector } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/** Formulário de edição da ordem (mesmo layout da tela "Nova Ordem"). */
export function OrdemFormDialog({
  ordem,
  aberto,
  onAberto,
  onSalvo,
}: {
  ordem: Ordem;
  aberto: boolean;
  onAberto: (v: boolean) => void;
  onSalvo?: (o: Ordem) => void;
}) {
  const [titulo, setTitulo] = useState(ordem.titulo);
  const [setor, setSetor] = useState<Sector>(ordem.setor);
  const [tipo, setTipo] = useState(ordem.tipo);
  const [prioridade, setPrioridade] = useState<Ordem["prioridade"]>(ordem.prioridade);
  const [tipos, setTipos] = useState<TipoServico[]>([]);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!aberto) return;
    setTitulo(ordem.titulo);
    setSetor(ordem.setor);
    setTipo(ordem.tipo);
    setPrioridade(ordem.prioridade);
    setErro(null);
    void listarTiposServico().then(setTipos);
  }, [aberto, ordem]);

  const nomesDoSetor = tipos.filter((t) => t.setor === setor).map((t) => t.nome);
  const opcoesTipo = [...new Set([...nomesDoSetor, tipo].filter(Boolean))];

  const salvar = async () => {
    if (!titulo.trim() || !tipo.trim()) return;
    setSalvando(true);
    setErro(null);
    try {
      const atualizada = await atualizarOrdem(ordem.id, {
        titulo: titulo.trim(),
        setor,
        tipo: tipo.trim(),
        prioridade,
      });
      onSalvo?.(atualizada);
      onAberto(false);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao salvar ordem.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Dialog open={aberto} onOpenChange={onAberto}>
      <DialogContent className="rounded-2xl bg-card">
        <DialogHeader>
          <DialogTitle className="text-left">Editar ordem</DialogTitle>
          <DialogDescription className="text-left">
            Atualize os dados da ordem de serviço.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Título / Local</label>
            <input
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">Setor</label>
              <Select
                value={setor}
                onValueChange={(v) => {
                  const s = v as Sector;
                  setSetor(s);
                  setTipo(tipos.find((t) => t.setor === s)?.nome ?? "");
                }}
              >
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
              <Select value={tipo} onValueChange={setTipo}>
                <SelectTrigger className="h-11 w-full rounded-xl border-border bg-background text-sm">
                  <SelectValue placeholder="Selecione…" />
                </SelectTrigger>
                <SelectContent>
                  {opcoesTipo.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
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

          {erro ? <p className="text-sm text-destructive">{erro}</p> : null}
        </div>

        <DialogFooter>
          <button
            type="button"
            onClick={() => void salvar()}
            disabled={salvando || !titulo.trim()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sector px-5 py-2.5 text-sm font-semibold text-sector-foreground disabled:opacity-50 sm:w-auto"
          >
            <Save className="size-4" />
            {salvando ? "Salvando…" : "Salvar alterações"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
