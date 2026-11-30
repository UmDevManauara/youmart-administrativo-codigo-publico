import { SectorToggle } from "@/components/SectorToggle";
import { useAuth } from "@/lib/auth";
import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut, UserPlus } from "lucide-react";
import type { ReactNode } from "react";

function initials(nome: string) {
  return nome
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function AppShell({ children }: { children: ReactNode }) {
  const { perfil, sair } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col overflow-x-hidden bg-background">
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur">
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold tracking-tight">
            Youmart <span className="text-sector">Administrativo</span>
          </span>
          <div className="ml-auto flex items-center gap-2">
            <SectorToggle />
            {perfil?.papel === "administrador" ? (
              <Link
                to="/app/cadastro"
                aria-label="Cadastrar usuário"
                className="inline-flex size-8 items-center justify-center rounded-full bg-elevated text-muted-foreground transition-colors hover:text-foreground"
              >
                <UserPlus className="size-4" />
              </Link>
            ) : null}
            <span className="inline-flex size-8 items-center justify-center rounded-full bg-elevated text-[11px] font-bold">
              {perfil ? initials(perfil.nome) : "–"}
            </span>
            <button
              type="button"
              aria-label="Sair"
              onClick={async () => {
                await sair();
                navigate({ to: "/app", replace: true });
              }}
              className="inline-flex size-8 items-center justify-center rounded-full bg-elevated text-muted-foreground transition-colors hover:text-foreground"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 pb-24">{children}</main>
    </div>
  );
}
