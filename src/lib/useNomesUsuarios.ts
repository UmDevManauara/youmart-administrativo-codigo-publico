import { useEffect, useState } from "react";
import { listarUsuarios } from "@/lib/mensagens";

/** Mapa id → nome de todos os usuários, para exibir "criado por" nas listas de ordens. */
export function useNomesUsuarios() {
  const [nomesPorId, setNomesPorId] = useState<Map<string, string>>(new Map());

  useEffect(() => {
    let ativo = true;
    void listarUsuarios().then((usuarios) => {
      if (ativo) setNomesPorId(new Map(usuarios.map((u) => [u.id, u.nome])));
    });
    return () => {
      ativo = false;
    };
  }, []);

  return nomesPorId;
}
