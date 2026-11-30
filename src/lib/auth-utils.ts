/** Utilidades compartilhadas de autenticação por nome + PIN. */

/** Converte o nome digitado em um login estável (minúsculo, sem acentos). */
export function loginFromNome(nome: string): string {
  return nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.+|\.+$/g, "");
}

/** E-mail sintético usado internamente pelo sistema de autenticação. */
export function emailFromLogin(login: string): string {
  return `${login}@youmart.local`;
}

export const PIN_LENGTH = 4;

/** Bloqueio local após tentativas erradas. */
export const MAX_TENTATIVAS = 5;
export const BLOQUEIO_MS = 60_000;
