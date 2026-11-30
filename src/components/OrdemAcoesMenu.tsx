import { useState } from "react";
import { CheckCircle2, MoreVertical, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { atualizarOrdem, excluirOrdem, type Ordem } from "@/lib/ordens";
import { OrdemFormDialog } from "@/components/OrdemFormDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

/** Menu de ações da ordem (só para administradores): editar, concluir/reabrir e excluir. */
export function OrdemAcoesMenu({
  ordem,
  onMudou,
  onExcluida,
}: {
  ordem: Ordem;
  onMudou?: () => void;
  onExcluida?: () => void;
}) {
  const [editando, setEditando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const concluida = ordem.status === "concluida";

  const alternarStatus = async () => {
    setOcupado(true);
    try {
      await atualizarOrdem(ordem.id, { status: concluida ? "aberta" : "concluida" });
      onMudou?.();
    } finally {
      setOcupado(false);
    }
  };

  const remover = async () => {
    setOcupado(true);
    try {
      await excluirOrdem(ordem.id);
      onExcluida?.();
      onMudou?.();
    } finally {
      setOcupado(false);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Ações da ordem"
          className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-50"
          disabled={ocupado}
        >
          <MoreVertical className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setEditando(true)}>
            <Pencil className="size-4" />
            Editar
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => void alternarStatus()}>
            {concluida ? <RotateCcw className="size-4" /> : <CheckCircle2 className="size-4" />}
            {concluida ? "Reabrir ordem" : "Marcar como concluída"}
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => setConfirmando(true)}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="size-4" />
            Excluir
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <OrdemFormDialog ordem={ordem} aberto={editando} onAberto={setEditando} onSalvo={() => onMudou?.()} />

      <AlertDialog open={confirmando} onOpenChange={setConfirmando}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir ordem?</AlertDialogTitle>
            <AlertDialogDescription>
              A ordem “{ordem.titulo}” e todo o histórico de conversa e etapas serão removidos. Essa
              ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => void remover()}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
