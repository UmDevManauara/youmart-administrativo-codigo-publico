import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Chrome } from "lucide-react";
import { lovable } from "@/integrations/lovable";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/auth")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Acesso Administrativo — Youmart" },
      { name: "description", content: "Login administrativo do Youmart via Google." },
      { property: "og:title", content: "Acesso Administrativo — Youmart" },
      { property: "og:description", content: "Login administrativo do Youmart via Google." },
    ],
  }),
  component: AdminAuthPage,
});

function AdminAuthPage() {
  const navigate = useNavigate();
  const { carregando: carregandoSessao, session, perfil, garantirPerfil } = useAuth();
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (carregandoSessao || !session?.user) return;
    let cancelado = false;

    async function prepararEntrada() {
      setCarregando(true);
      setErro(null);
      const p = perfil ?? (session?.user ? await garantirPerfil(session.user) : null);
      if (cancelado) return;

      if (p?.papel === "colaborador") {
        await navigate({ to: "/app/ordens", replace: true });
        return;
      }

      if (p?.papel === "administrador") {
        await navigate({ to: "/", replace: true });
        return;
      }

      setErro("Não foi possível preparar seu acesso administrativo. Tente entrar novamente.");
      setCarregando(false);
    }

    void prepararEntrada();
    return () => {
      cancelado = true;
    };
  }, [carregandoSessao, session, perfil, garantirPerfil, navigate]);

  const entrar = async () => {
    setCarregando(true);
    setErro(null);
    try {
      const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/auth` });
      if (result.error) throw result.error;
      if (!result.redirected) setCarregando(false);
    } catch (error) {
      console.error("Erro no login administrativo:", error);
      setErro("Não foi possível concluir o login com Google. Tente novamente.");
      setCarregando(false);
    }
  };

  const entrando = carregando || (!carregandoSessao && !!session?.user);

  return (
    <div className="light flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-lg">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold">Youmart Administrativo</h1>
          <p className="mt-2 text-sm text-muted-foreground">Acesso exclusivo para administradores</p>
        </div>

        <button
          type="button"
          onClick={() => void entrar()}
          disabled={entrando}
          className="flex w-full items-center justify-center gap-3 rounded-xl bg-foreground px-5 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <Chrome className="size-5" />
          {entrando ? "Abrindo painel…" : "Entrar com Google"}
        </button>

        {erro ? <p className="mt-4 text-center text-sm font-medium text-destructive">{erro}</p> : null}

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Ao fazer login, um perfil de administrador será criado automaticamente se ainda não existir.
        </p>
      </div>
    </div>
  );
}
