import type { QueryClient } from "@tanstack/react-query";
import { buscarOrdem } from "@/lib/ordens";
import { listarMensagens, listarUsuarios } from "@/lib/mensagens";
import { listarEtapas } from "@/lib/etapas";

const STALE_TIME = 30_000;
const STALE_TIME_USUARIOS = 5 * 60_000;

export const ordemQueryKeys = {
  ordem: (id: string) => ["ordem", id] as const,
  mensagens: (id: string) => ["mensagens", id] as const,
  etapas: (id: string) => ["etapas", id] as const,
  usuarios: () => ["usuarios"] as const,
};

/** Prefetch dos dados do chat de uma ordem — usado no loader da rota e no hover do card. */
export function prefetchOrdemChat(queryClient: QueryClient, id: string) {
  return Promise.all([
    queryClient.ensureQueryData({
      queryKey: ordemQueryKeys.ordem(id),
      queryFn: () => buscarOrdem(id),
      staleTime: STALE_TIME,
    }),
    queryClient.ensureQueryData({
      queryKey: ordemQueryKeys.mensagens(id),
      queryFn: () => listarMensagens(id),
      staleTime: STALE_TIME,
    }),
    queryClient.ensureQueryData({
      queryKey: ordemQueryKeys.etapas(id),
      queryFn: () => listarEtapas(id),
      staleTime: STALE_TIME,
    }),
    queryClient.ensureQueryData({
      queryKey: ordemQueryKeys.usuarios(),
      queryFn: listarUsuarios,
      staleTime: STALE_TIME_USUARIOS,
    }),
  ]);
}

export { STALE_TIME as ORDEM_STALE_TIME, STALE_TIME_USUARIOS };
