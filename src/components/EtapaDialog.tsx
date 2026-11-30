import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { paraInputLocal, type Etapa } from "@/lib/etapas";
import type { Participante } from "@/lib/mensagens";

export type ValoresEtapa = { descricao: string; prazo: string; responsavel_id: string };

export function EtapaDialog({
  open,
  onOpenChange,
  usuarios,
  etapa,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  usuarios: Participante[];
  etapa?: Etapa | null;
  onSubmit: (valores: ValoresEtapa) => Promise<void>;
}) {
  const [descricao, setDescricao] = useState("");
  const [prazo, setPrazo] = useState("");
  const [responsavel, setResponsavel] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErro(null);
    setDescricao(etapa?.descricao ?? "");
    setResponsavel(etapa?.responsavel_id ?? usuarios[0]?.id ?? "");
    setPrazo(
      etapa
        ? paraInputLocal(etapa.prazo)
        : paraInputLocal(new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()),
    );
  }, [open, etapa, usuarios]);

  const salvar = async () => {
    if (!descricao.trim() || !prazo || !responsavel) {
      setErro("Preencha descrição, responsável e prazo.");
      return;
    }
    setSalvando(true);
    setErro(null);
    try {
      await onSubmit({ descricao, prazo, responsavel_id: responsavel });
      onOpenChange(false);
    } catch {
      setErro("Não foi possível salvar a etapa.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl bg-card">
        <DialogHeader>
          <DialogTitle className="text-left">{etapa ? "Editar etapa" : "Nova etapa"}</DialogTitle>
          <DialogDescription className="text-left">
            Uma etapa por vez fica em destaque nesta ordem.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <label className="block">
            <span className="text-xs font-semibold text-muted-foreground">Descrição</span>
            <input
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Ex: Instalação de facial"
              className="mt-1 w-full rounded-xl bg-elevated px-3 py-2.5 text-sm outline-none ring-sector/50 focus:ring-2"
            />
          </label>

          <div className="block">
            <span className="text-xs font-semibold text-muted-foreground">Responsável</span>
            <Select value={responsavel} onValueChange={setResponsavel}>
              <SelectTrigger className="mt-1 h-11 w-full rounded-xl border-0 bg-elevated text-sm ring-sector/50 focus:ring-2">
                <SelectValue placeholder="Selecione…" />
              </SelectTrigger>
              <SelectContent>
                {usuarios.map((u) => (
                  <SelectItem key={u.id} value={u.id}>
                    {u.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <label className="block">
            <span className="text-xs font-semibold text-muted-foreground">Prazo</span>
            <input
              type="datetime-local"
              value={prazo}
              onChange={(e) => setPrazo(e.target.value)}
              className="mt-1 w-full rounded-xl bg-elevated px-3 py-2.5 text-sm outline-none ring-sector/50 focus:ring-2"
            />
          </label>

          {erro ? <p className="text-[12px] font-semibold text-destructive">{erro}</p> : null}

          <button
            type="button"
            onClick={() => void salvar()}
            disabled={salvando}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sector px-4 py-2.5 text-sm font-bold text-sector-foreground disabled:opacity-60"
          >
            {salvando ? <Loader2 className="size-4 animate-spin" /> : null}
            {etapa ? "Salvar alterações" : "Criar etapa"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
