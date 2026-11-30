import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LayoutDashboard, ListTodo, LogOut, Settings, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { OnboardingPerfil } from "@/components/OnboardingPerfil";

export const Route = createFileRoute("/_admin")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
  },
  component: AdminLayout,
});

function AdminLayout() {
  const navigate = useNavigate();
  const { perfil, sair, garantirPerfil, session } = useAuth();
  const [pronto, setPronto] = useState(false);
  // Sempre inicia com valor fixo: ler localStorage no initializer do useState
  // divergiria do HTML do servidor e causaria hydration mismatch (React #418).
  const [colapsado, setColapsado] = useState<boolean>(false);
  const [prefCarregada, setPrefCarregada] = useState(false);

  useEffect(() => {
    setColapsado(window.localStorage.getItem("admin-sidebar-colapsado") === "1");
    setPrefCarregada(true);
  }, []);

  useEffect(() => {
    if (!prefCarregada) return;
    window.localStorage.setItem("admin-sidebar-colapsado", colapsado ? "1" : "0");
  }, [colapsado, prefCarregada]);


  useEffect(() => {
    if (perfil) {
      if (perfil.papel !== "administrador") {
        navigate({ to: "/app/ordens", replace: true });
        return;
      }
      setPronto(true);
      return;
    }
    if (session?.user) {
      garantirPerfil(session.user).then((p) => {
        if (p?.papel === "administrador") {
          setPronto(true);
          return;
        }
        void sair().finally(() => {
          navigate({ to: "/auth", replace: true });
        });
      });
    }
  }, [perfil, session, garantirPerfil, navigate, sair]);

  if (!pronto || !perfil) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-sector border-t-transparent" />
      </div>
    );
  }

  const precisaOnboarding = !perfil.telefone?.trim() || !perfil.cargo?.trim();

  const larguraAside = colapsado ? "w-16" : "w-64";
  const paddingMain = colapsado ? "md:pl-16" : "md:pl-64";

  return (
    <div className="light flex min-h-screen bg-background text-foreground">
      <aside
        className={`fixed left-0 top-0 z-30 hidden h-full ${larguraAside} flex-col border-r border-border bg-card transition-[width] duration-200 md:flex`}
      >
        <div className="border-b border-border p-4">
          <div className={`flex items-center ${colapsado ? "justify-center" : "gap-3"}`}>
            <div className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-sector text-sm font-bold text-sector-foreground">
              {perfil.nome.slice(0, 2).toUpperCase()}
            </div>
            {!colapsado && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{perfil.nome}</p>
                <p className="truncate text-xs text-muted-foreground">Administrador</p>
              </div>
            )}
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          <NavItem to="/" icon={LayoutDashboard} label="Dashboard" colapsado={colapsado} />
          <NavItem to="/ordens" icon={ListTodo} label="Ordens de Serviço" colapsado={colapsado} />
          <NavItem to="/configuracoes" icon={Settings} label="Configurações" colapsado={colapsado} />
        </nav>

        <div className="border-t border-border p-3">
          <button
            type="button"
            onClick={() => void sair()}
            title="Sair"
            className={`flex w-full items-center rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground ${colapsado ? "justify-center" : "gap-3"}`}
          >
            <LogOut className="size-4" />
            {!colapsado && "Sair"}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setColapsado((v) => !v)}
          aria-label={colapsado ? "Expandir menu" : "Retrair menu"}
          title={colapsado ? "Expandir menu" : "Retrair menu"}
          className="absolute right-0 top-1/2 z-10 hidden h-10 w-5 -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm hover:text-foreground md:inline-flex"
        >
          {colapsado ? <PanelLeftOpen className="size-3.5" /> : <PanelLeftClose className="size-3.5" />}
        </button>
      </aside>

      {precisaOnboarding ? <OnboardingPerfil /> : null}

      <main className={`flex-1 ${paddingMain} transition-[padding] duration-200`}>
        <div className="mx-auto max-w-7xl p-4 md:p-6">
          <Outlet />
        </div>
      </main>

      <nav className="fixed bottom-0 left-0 z-30 flex w-full items-center justify-around border-t border-border bg-card p-2 md:hidden">
        <MobileNavItem to="/" icon={LayoutDashboard} label="Dashboard" />
        <MobileNavItem to="/ordens" icon={ListTodo} label="Ordens" />
        <MobileNavItem to="/configuracoes" icon={Settings} label="Config" />
      </nav>
    </div>
  );
}

function NavItem({ to, icon: Icon, label, colapsado }: { to: string; icon: React.ElementType; label: string; colapsado: boolean }) {
  return (
    <Link
      to={to}
      activeOptions={{ exact: to === "/" }}
      activeProps={{ className: "bg-sector-soft text-sector" }}
      title={colapsado ? label : undefined}
      className={`flex items-center rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground ${colapsado ? "justify-center" : "gap-3"}`}
    >
      <Icon className="size-4" />
      {!colapsado && label}
    </Link>
  );
}

function MobileNavItem({ to, icon: Icon, label }: { to: string; icon: React.ElementType; label: string }) {
  return (
    <Link
      to={to}
      activeOptions={{ exact: to === "/" }}
      activeProps={{ className: "text-sector" }}
      className="flex flex-col items-center gap-1 p-2 text-xs text-muted-foreground"
    >
      <Icon className="size-5" />
      {label}
    </Link>
  );
}
