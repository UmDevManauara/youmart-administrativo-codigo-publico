import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, UserPlus } from "lucide-react";
import { criarPrimeiroAdmin, criarUsuario, precisaBootstrap } from "@/lib/usuarios.functions";
import { useAuth } from "@/lib/auth";
import { sectorLabel } from "@/lib/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/app/cadastro")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Cadastrar usuários — Youmart Administrativo" },
      {
        name: "description",
        content: "Cadastre técnicos e administradores com nome, PIN, papel e setor de atuação.",
      },
      { property: "og:title", content: "Cadastrar usuários — Youmart Administrativo" },
      {
        property: "og:description",
        content: "Cadastro de acessos do Youmart Administrativo por nome e PIN.",
      },
    ],
  }),
  component: CadastroPage,
});

const inputCls =
  "mt-1.5 w-full rounded-xl bg-elevated px-4 py-3 text-sm outline-none ring-sector placeholder:text-muted-foreground focus:ring-2";

const triggerCls =
  "mt-1.5 h-12 w-full rounded-xl border-0 bg-elevated px-4 text-sm shadow-none ring-sector focus:ring-2";

function CadastroPage() {
  const { perfil, carregando } = useAuth();
  const checar = useServerFn(precisaBootstrap);
  const criarAdmin = useServerFn(criarPrimeiroAdmin);
  const criar = useServerFn(criarUsuario);

  const [bootstrap, setBootstrap] = useState<boolean | null>(null);
  const [nome, setNome] = useState("");
  const [pin, setPin] = useState("");
  const [papel, setPapel] = useState<"administrador" | "colaborador">("colaborador");
  const [setor, setSetor] = useState<"instalacao" | "eletrica" | "">("");
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    void checar({}).then((r) => setBootstrap(r.precisa));
  }, [checar]);

  const primeiroAcesso = bootstrap === true;
  const podeCadastrar = primeiroAcesso || perfil?.papel === "administrador";

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setEnviando(true);
    try {
      if (primeiroAcesso) {
        await criarAdmin({ data: { nome, pin } });
      } else {
        await criar({
          data: { nome, pin, papel, setor: papel === "administrador" ? null : setor || null },
        });
      }
      setMsg({ tipo: "ok", texto: `Usuário "${nome}" cadastrado.` });
      setNome("");
      setPin("");
      const r = await checar({});
      setBootstrap(r.precisa);
    } catch (err) {
      setMsg({ tipo: "erro", texto: err instanceof Error ? err.message : "Falha no cadastro." });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-sm px-6 py-10">
      <Link
        to="/app"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" /> Voltar
      </Link>

      <h1 className="mt-4 text-xl font-bold tracking-tight">
        {primeiroAcesso ? "Criar primeiro administrador" : "Cadastrar usuário"}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        O acesso é feito por nome + PIN. O PIN é guardado com criptografia.
      </p>

      {carregando || bootstrap === null ? (
        <p className="mt-6 text-sm text-muted-foreground">Carregando…</p>
      ) : !podeCadastrar ? (
        <p className="mt-6 rounded-xl bg-card p-4 text-sm text-muted-foreground">
          Entre como administrador para cadastrar usuários.
        </p>
      ) : (
        <form onSubmit={enviar} className="mt-6 rounded-2xl bg-card p-5">
          <label className="text-xs font-semibold text-muted-foreground" htmlFor="nome">
            Nome
          </label>
          <input
            id="nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
            minLength={2}
            className={inputCls}
            placeholder="Ex: Raphael Ymart"
          />

          <label className="mt-4 block text-xs font-semibold text-muted-foreground" htmlFor="pin">
            PIN (4 dígitos)
          </label>
          <input
            id="pin"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
            required
            inputMode="numeric"
            pattern="\d{4}"
            className={inputCls}
            placeholder="••••"
          />

          {!primeiroAcesso ? (
            <>
              <label
                className="mt-4 block text-xs font-semibold text-muted-foreground"
                htmlFor="papel"
              >
                Papel
              </label>
              <Select value={papel} onValueChange={(v) => setPapel(v as typeof papel)}>
                <SelectTrigger id="papel" className={triggerCls}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="colaborador">Colaborador</SelectItem>
                  <SelectItem value="administrador">Administrador</SelectItem>
                </SelectContent>
              </Select>

              {papel === "colaborador" ? (
                <>
                  <label
                    className="mt-4 block text-xs font-semibold text-muted-foreground"
                    htmlFor="setor"
                  >
                    Setor
                  </label>
                  <Select
                    value={setor ?? ""}
                    onValueChange={(v) => setSetor(v as typeof setor)}
                  >
                    <SelectTrigger id="setor" className={triggerCls}>
                      <SelectValue placeholder="Selecione…" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="instalacao">{sectorLabel.instalacao}</SelectItem>
                      <SelectItem value="eletrica">{sectorLabel.eletrica}</SelectItem>
                    </SelectContent>
                  </Select>
                </>
              ) : null}
            </>
          ) : null}

          <button
            type="submit"
            disabled={enviando}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-sector px-4 py-3 text-sm font-bold text-sector-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            <UserPlus className="size-4" />
            {enviando ? "Salvando…" : "Cadastrar"}
          </button>

          {msg ? (
            <p
              className={
                msg.tipo === "ok"
                  ? "mt-3 text-xs font-semibold text-sector"
                  : "mt-3 text-xs font-semibold text-destructive"
              }
            >
              {msg.texto}
            </p>
          ) : null}
        </form>
      )}
    </div>
  );
}
