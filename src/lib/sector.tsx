import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Sector } from "@/lib/types";
import { useAuth } from "@/lib/auth";

type Ctx = { sector: Sector; setSector: (s: Sector) => void; podeTrocar: boolean };

const SectorContext = createContext<Ctx>({
  sector: "instalacao",
  setSector: () => {},
  podeTrocar: true,
});

export function SectorProvider({ children }: { children: ReactNode }) {
  const { perfil } = useAuth();
  const [sector, setSector] = useState<Sector>("instalacao");

  const podeTrocar = perfil?.papel !== "colaborador";

  // Colaborador fica preso ao setor dele.
  useEffect(() => {
    if (perfil?.papel === "colaborador" && perfil.setor) setSector(perfil.setor);
  }, [perfil]);

  return (
    <SectorContext.Provider
      value={{ sector, setSector: podeTrocar ? setSector : () => {}, podeTrocar }}
    >
      <div className={sector === "eletrica" ? "sector-eletrica" : undefined}>{children}</div>
    </SectorContext.Provider>
  );
}

export const useSector = () => useContext(SectorContext);
