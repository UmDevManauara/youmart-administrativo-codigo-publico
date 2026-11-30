import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Save } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { criarOrdem, type Ordem } from "@/lib/ordens";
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

/** Criação de ordem direto do PWA (admin), mesmo formulário da tela "Nova Ordem" do site. */
export function NovaOrdemDialog({
  aberto,
  onAberto,
  setorInicial,
}: {
  aberto: boolean;
  onAberto: (v: boolean) => void;
  setorInicial: Sector;
}) {
  const { perfil } = useAuth();
  const navigate = useNavigate();
  const [titulo, setTitulo] = useState("");
  const [setor, setSetor] = useState<Sector>(setorInicial);
  const [tipo, setTipo] = useState("");
  const [prioridade, setPrioridade] = useState<Ordem["prioridade"]>("media");
  const [tipos, setTipos] = useState<TipoServico[]>([]);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!aberto) return;
    setTitulo("");
    setSetor(setorInicial);
    setPrioridade("media");
    setErro(null);
    void listarTiposServico().then(setTipos);
  }, [aberto, setorInicial]);

  const nomesDoSetor = tipos.filter((t) => t.setor === setor).map((t) => t.nome);

  useEffect(() => {
    if (nomesDoSetor.length > 0 && !nomesDoSetor.includes(tipo)) setTipo(nomesDoSetor[0] ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setor, tipos]);

  const criar = async () => {
    if (!perfil || !titulo.trim() || !tipo.trim()) return;
    setSalvando(true);
    setErro(null);
    try {
      const ordem = await criarOrdem({
        titulo: titulo.trim(),
        setor,
        tipo: tipo.trim(),
        prioridade,
        usuarioId: perfil.id,
      });
      onAberto(false);
      await navigate({ to: "/app/ordens/$id", params: { id: ordem.id } });
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao criar ordem.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Dialog open={aberto} onOpenChange={onAberto}>
      <DialogContent className="rounded-2xl bg-card">
        <DialogHeader>
          <DialogTitle className="text-left">Nova ordem</DialogTitle>
          <DialogDescription className="text-left">
            Crie uma nova ordem de serviço para a equipe.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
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
              <Select value={setor} onValueChange={(v) => setSetor(v as Sector)}>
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
                disabled={nomesDoSetor.length === 0}
              >
                <SelectTrigger className="h-11 w-full rounded-xl border-border bg-background text-sm">
                  <SelectValue
                    placeholder={
                      nomesDoSetor.length === 0 ? "Nenhum tipo cadastrado" : "Selecione…"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {nomesDoSetor.map((t) => (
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
            onClick={() => void criar()}
            disabled={salvando || !titulo.trim() || !tipo}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sector px-5 py-2.5 text-sm font-semibold text-sector-foreground disabled:opacity-50 sm:w-auto"
          >
            <Save className="size-4" />
            {salvando ? "Criando…" : "Criar ordem"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
