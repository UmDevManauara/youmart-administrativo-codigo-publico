export type Sector = "instalacao" | "eletrica";
export type Priority = "baixa" | "media" | "alta" | "urgente";
export type StatusOrdem = "aberta" | "concluida";
export type Papel = "administrador" | "colaborador";

export const sectorLabel: Record<Sector, string> = {
  instalacao: "Instalação",
  eletrica: "Elétrica",
};

export const priorityLabel: Record<Priority, string> = {
  baixa: "Baixa",
  media: "Média",
  alta: "Alta",
  urgente: "Urgente",
};

export const statusOrdemLabel: Record<StatusOrdem, string> = {
  aberta: "Aberta",
  concluida: "Concluída",
};
