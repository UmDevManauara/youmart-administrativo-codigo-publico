import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Delete, LogIn, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { PIN_LENGTH } from "@/lib/auth-utils";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Entrar — Youmart Administrativo" },
      {
        name: "description",
        content:
          "Acesse o Youmart Administrativo para acompanhar demandas de campo de elétrica e instalação de equipamentos.",
      },
      { property: "og:title", content: "Entrar — Youmart Administrativo" },
      {
        property: "og:description",
        content: "Gestão de ordens de campo para equipes de elétrica e instalação.",
      },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { entrar, session, carregando, bloqueadoAte } = useAuth();
  const navigate = useNavigate();
  const [nome, setNome] = useState("");
  const [pin, setPin] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  // Sessão persistida no dispositivo: entra direto ao abrir o PWA.
  useEffect(() => {
    if (!carregando && session) navigate({ to: "/app/ordens", replace: true });
  }, [carregando, session, navigate]);

  const bloqueado = !!bloqueadoAte && bloqueadoAte > Date.now();
  const press = (d: string) => setPin((p) => (p.length >= PIN_LENGTH ? p : p + d));

  async function submit() {
    if (enviando || bloqueado) return;
    setErro(null);
    setEnviando(true);
    const { erro: e } = await entrar(nome, pin);
    setEnviando(false);
    if (e) {
      setErro(e);
      setPin("");
      return;
    }
    navigate({ to: "/app/ordens", replace: true });
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-6 py-10">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 inline-flex size-14 items-center justify-center rounded-2xl bg-sector-soft text-sector">
          <ShieldCheck className="size-7" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">
          Youmart <span className="text-sector">Administrativo</span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Demandas de campo, sem ruído.</p>
      </div>

      <div className="rounded-3xl bg-card p-5 shadow-card">
        <label className="text-xs font-semibold text-muted-foreground" htmlFor="nome">
          Nome
        </label>
        <input
          id="nome"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Seu nome"
          autoComplete="username"
          className="mt-1.5 w-full rounded-xl bg-elevated px-4 py-3 text-sm outline-none ring-sector placeholder:text-muted-foreground focus:ring-2"
        />

        <p className="mt-5 text-xs font-semibold text-muted-foreground">PIN de acesso</p>
        <div className="mt-2 flex justify-center gap-3">
          {Array.from({ length: PIN_LENGTH }).map((_, i) => (
            <span
              key={i}
              className={cn(
                "size-3.5 rounded-full transition-colors",
                pin.length > i ? "bg-sector" : "bg-elevated",
              )}
            />
          ))}
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2.5">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
            <PinKey key={d} onClick={() => press(d)}>
              {d}
            </PinKey>
          ))}
          <span />
          <PinKey onClick={() => press("0")}>0</PinKey>
          <PinKey onClick={() => setPin((p) => p.slice(0, -1))}>
            <Delete className="mx-auto size-5" />
          </PinKey>
        </div>

        <button
          type="button"
          onClick={submit}
          disabled={enviando || bloqueado || pin.length < PIN_LENGTH || nome.trim().length < 2}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-sector px-4 py-3 text-sm font-bold text-sector-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <LogIn className="size-4" />
          {enviando ? "Entrando…" : bloqueado ? "Bloqueado temporariamente" : "Entrar"}
        </button>

        {erro ? (
          <p className="mt-3 text-center text-xs font-semibold text-destructive">{erro}</p>
        ) : null}
      </div>

      <Link
        to="/app/cadastro"
        className="mt-6 text-center text-[11px] text-muted-foreground hover:text-foreground"
      >
        Cadastrar usuários
      </Link>
    </div>
  );
}

function PinKey({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-xl bg-elevated py-3.5 text-lg font-semibold transition-colors hover:bg-secondary active:bg-sector-soft"
    >
      {children}
    </button>
  );
}
