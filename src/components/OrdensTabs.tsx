import type { FiltroOrdens } from "@/lib/ordensFiltro";

export function OrdensTabs({ filtro }: { filtro: FiltroOrdens }) {
  const { aba, setAba, sub, setSub, abertas, concluidas, meses, anos } = filtro;

  return (
    <div className="mt-4">
      <div className="flex items-center gap-1 rounded-xl bg-secondary/60 p-1">
        <Aba ativo={aba === "abertas"} onClick={() => setAba("abertas")}>
          Abertas <Contador>{abertas.length}</Contador>
        </Aba>
        <Aba ativo={aba === "concluidas"} onClick={() => setAba("concluidas")}>
          Concluídas <Contador>{concluidas.length}</Contador>
        </Aba>
      </div>

      {aba === "concluidas" ? (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <SubAba ativo={sub === "acumulado"} onClick={() => setSub("acumulado")}>
            Acumulado
          </SubAba>
          {meses.map((m) => (
            <SubAba key={m.chave} ativo={sub === m.chave} onClick={() => setSub(m.chave)}>
              {m.rotulo} ({m.total})
            </SubAba>
          ))}
        </div>
      ) : null}

      {aba === "concluidas" && sub === "acumulado" && anos.length > 0 ? (
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {anos.map((a) => (
            <div key={a.ano} className="rounded-xl border border-border bg-card px-3 py-2">
              <p className="text-xs font-semibold text-muted-foreground">{a.ano}</p>
              <p className="text-lg font-bold text-sector">
                {a.total}
                <span className="ml-1 text-xs font-medium text-muted-foreground">
                  ordem{a.total > 1 ? "s" : ""} concluída{a.total > 1 ? "s" : ""}
                </span>
              </p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function Aba({
  ativo,
  onClick,
  children,
}: {
  ativo: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
        ativo ? "bg-sector text-sector-foreground" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function SubAba({
  ativo,
  onClick,
  children,
}: {
  ativo: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
        ativo
          ? "bg-sector text-sector-foreground"
          : "bg-secondary text-secondary-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function Contador({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-black/10 px-1.5 text-[11px] font-bold dark:bg-white/15">
      {children}
    </span>
  );
}
