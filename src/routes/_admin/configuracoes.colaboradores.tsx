import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Save, Users, Smartphone, Copy, Check, Eye, EyeOff, Trash2, Loader2, ShieldCheck } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { criarUsuario, excluirUsuario } from "@/lib/usuarios.functions";
import { sectorLabel, type Sector } from "@/lib/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Colaborador = {
  id: string;
  nome: string;
  login: string;
  setor: Sector | null;
  criado_em: string;
  telefone: string | null;
  cargo: string | null;
  pin: string | null;
};

export const Route = createFileRoute("/_admin/configuracoes/colaboradores")({
  head: () => ({
    meta: [
      { title: "Colaboradores — Youmart Administrativo" },
      { name: "description", content: "Cadastro de colaboradores PWA e link de instalação." },
      { property: "og:title", content: "Colaboradores — Youmart Administrativo" },
      { property: "og:description", content: "Cadastro de colaboradores PWA e link de instalação." },
    ],
  }),
  component: ColaboradoresPage,
});

function ColaboradoresPage() {
  const { perfil } = useAuth();
  const [nome, setNome] = useState("");
  const [pin, setPin] = useState("");
  const [telefone, setTelefone] = useState("");
  const [cargo, setCargo] = useState("");
  const [mostrarPin, setMostrarPin] = useState(false);
  const [setor, setSetor] = useState<Sector>("instalacao");
  const [salvando, setSalvando] = useState(false);
  const [ok, setOk] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [loginsAdmin, setLoginsAdmin] = useState<Colaborador[]>([]);
  const [carregando, setCarregando] = useState(true);

  const cadastrar = useServerFn(criarUsuario);
  const excluir = useServerFn(excluirUsuario);
  const [excluindo, setExcluindo] = useState<string | null>(null);

  const [nomeAdmin, setNomeAdmin] = useState("");
  const [pinAdmin, setPinAdmin] = useState("");
  const [mostrarPinAdmin, setMostrarPinAdmin] = useState(false);
  const [salvandoAdmin, setSalvandoAdmin] = useState(false);
  const [okAdmin, setOkAdmin] = useState(false);
  const [erroAdmin, setErroAdmin] = useState<string | null>(null);

  const loginDigitado = normalizarLogin(nome);
  const nomeJaCadastrado = loginDigitado
    ? colaboradores.some((c) => c.login === loginDigitado)
    : false;

  const remover = async (c: Colaborador) => {
    if (!window.confirm(`Excluir o colaborador "${c.nome}"? Essa ação não pode ser desfeita.`)) return;
    setExcluindo(c.id);
    setErro(null);
    try {
      await excluir({ data: { id: c.id } });
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao excluir colaborador.");
    } finally {
      setExcluindo(null);
    }
  };

  const carregar = useCallback(async () => {
    const [{ data: usuarios }, { data: papeis }, { data: pins }] = await Promise.all([
      supabase
        .from("usuarios")
        .select("id, nome, login, setor, criado_em, telefone, cargo")
        .order("nome"),
      supabase.from("user_roles").select("user_id, role"),
      supabase.rpc("admin_listar_pins"),
    ]);
    const pinPorUsuario = new Map((pins ?? []).map((p) => [p.usuario_id, p.pin]));
    const admins = new Set(
      (papeis ?? []).filter((p) => p.role === "administrador").map((p) => p.user_id),
    );
    const todos = (usuarios ?? []).map((u) => ({
      ...u,
      setor: u.setor as Sector | null,
      pin: pinPorUsuario.get(u.id) ?? null,
    }));
    setColaboradores(todos.filter((u) => !admins.has(u.id)));
    // Contas de administrador que já têm um login de PWA configurado (PIN definido).
    setLoginsAdmin(todos.filter((u) => admins.has(u.id) && u.pin));
    setCarregando(false);
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const salvar = async () => {
    if (!perfil || !nome.trim() || pin.length < 4) return;
    if (nomeJaCadastrado) {
      setErro("Já existe um colaborador com esse nome. Use um identificador diferente, como sobrenome ou setor.");
      return;
    }
    setSalvando(true);
    setErro(null);
    try {
      await cadastrar({
        data: {
          nome: nome.trim(),
          pin,
          papel: "colaborador",
          setor,
          telefone: telefone.trim() || null,
          cargo: cargo.trim() || null,
        },
      });
      setOk(true);
      setNome("");
      setPin("");
      setTelefone("");
      setCargo("");
      await carregar();
      window.setTimeout(() => setOk(false), 3000);
    } catch (e) {
      setErro(traduzirErroCadastro(e));
    } finally {
      setSalvando(false);
    }
  };

  const salvarLoginAdmin = async () => {
    if (!nomeAdmin.trim() || pinAdmin.length < 4) return;
    setSalvandoAdmin(true);
    setErroAdmin(null);
    try {
      await cadastrar({
        data: {
          nome: nomeAdmin.trim(),
          pin: pinAdmin,
          papel: "administrador",
          setor: null,
          telefone: null,
          cargo: null,
        },
      });
      setOkAdmin(true);
      setNomeAdmin("");
      setPinAdmin("");
      await carregar();
      window.setTimeout(() => setOkAdmin(false), 3000);
    } catch (e) {
      setErroAdmin(traduzirErroCadastro(e));
    } finally {
      setSalvandoAdmin(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Colaboradores</h1>

      <section className="mt-6 rounded-2xl border border-border bg-card p-6">
        <div className="mb-4 flex items-center gap-2">
          <Users className="size-5 text-sector" />
          <h2 className="text-lg font-semibold">Colaboradores PWA</h2>
        </div>
        <p className="mb-4 text-sm text-muted-foreground">
          Cadastre um novo colaborador para acessar o PWA com PIN. A tabela abaixo mostra todos os
          colaboradores já cadastrados.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Nome</label>
            <input
              value={nome}
              onChange={(e) => {
                setNome(e.target.value);
                if (erro) setErro(null);
              }}
              placeholder="Nome do colaborador"
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">PIN numérico</label>
            <div className="relative">
              <input
                type={mostrarPin ? "text" : "password"}
                inputMode="numeric"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="4 a 6 dígitos"
                className="w-full rounded-xl border border-border bg-background px-3 py-2 pr-10 text-sm outline-none"
              />
              <button
                type="button"
                onClick={() => setMostrarPin((v) => !v)}
                aria-label={mostrarPin ? "Ocultar PIN" : "Mostrar PIN"}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
              >
                {mostrarPin ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Setor</label>
            <Select value={setor} onValueChange={(v) => setSetor(v as Sector)}>
              <SelectTrigger className="h-11 w-full rounded-xl border-border bg-background text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="instalacao">{sectorLabel.instalacao}</SelectItem>
                <SelectItem value="eletrica">{sectorLabel.eletrica}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Cargo / função</label>
            <input
              value={cargo}
              onChange={(e) => setCargo(e.target.value.slice(0, 60))}
              placeholder="Ex: Técnico instalador"
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Telefone / WhatsApp</label>
            <input
              inputMode="tel"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value.replace(/[^\d\s()+-]/g, "").slice(0, 20))}
              placeholder="(92) 90000-0000"
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none"
            />
          </div>
        </div>

        {erro ? <p className="mt-3 text-sm text-destructive">{erro}</p> : null}
        {nomeJaCadastrado && !erro ? (
          <p className="mt-3 text-sm text-destructive">
            Já existe um colaborador com esse nome. Adicione sobrenome ou outro identificador.
          </p>
        ) : null}
        {ok ? <p className="mt-3 text-sm font-medium text-green-600">Colaborador cadastrado com sucesso!</p> : null}

        <button
          type="button"
          onClick={() => void salvar()}
          disabled={salvando || !nome.trim() || pin.length < 4 || nomeJaCadastrado}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sector px-5 py-2.5 text-sm font-semibold text-sector-foreground disabled:opacity-50 sm:w-auto"
        >
          <Save className="size-4" />
          {salvando ? "Salvando…" : "Cadastrar colaborador"}
        </button>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <EquipeTabela
            titulo={`Equipe ${sectorLabel.instalacao}`}
            carregando={carregando}
            lista={colaboradores.filter((c) => c.setor === "instalacao")}
            onExcluir={remover}
            excluindo={excluindo}
          />
          <EquipeTabela
            titulo={`Equipe ${sectorLabel.eletrica}`}
            carregando={carregando}
            lista={colaboradores.filter((c) => c.setor === "eletrica")}
            onExcluir={remover}
            excluindo={excluindo}
          />
        </div>
        {colaboradores.some((c) => !c.setor) ? (
          <div className="mt-6">
            <EquipeTabela
              titulo="Sem setor definido"
              carregando={false}
              lista={colaboradores.filter((c) => !c.setor)}
              onExcluir={remover}
              excluindo={excluindo}
            />
          </div>
        ) : null}
      </section>

      <section className="mt-6 rounded-2xl border border-border bg-card p-6">
        <div className="mb-4 flex items-center gap-2">
          <ShieldCheck className="size-5 text-sector" />
          <h2 className="text-lg font-semibold">Login PWA — Administradores</h2>
        </div>
        <p className="mb-4 text-sm text-muted-foreground">
          Crie um nome + PIN para um administrador entrar no PWA (celular) sem depender do login do
          site. Não precisa de setor: administrador pode alternar entre Instalação e Elétrica no
          próprio app.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Nome no PWA</label>
            <input
              value={nomeAdmin}
              onChange={(e) => {
                setNomeAdmin(e.target.value);
                if (erroAdmin) setErroAdmin(null);
              }}
              placeholder="Nome pra entrar no app"
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">PIN numérico</label>
            <div className="relative">
              <input
                type={mostrarPinAdmin ? "text" : "password"}
                inputMode="numeric"
                value={pinAdmin}
                onChange={(e) => setPinAdmin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="4 a 6 dígitos"
                className="w-full rounded-xl border border-border bg-background px-3 py-2 pr-10 text-sm outline-none"
              />
              <button
                type="button"
                onClick={() => setMostrarPinAdmin((v) => !v)}
                aria-label={mostrarPinAdmin ? "Ocultar PIN" : "Mostrar PIN"}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
              >
                {mostrarPinAdmin ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>
        </div>

        {erroAdmin ? <p className="mt-3 text-sm text-destructive">{erroAdmin}</p> : null}
        {okAdmin ? (
          <p className="mt-3 text-sm font-medium text-green-600">Login do PWA criado com sucesso!</p>
        ) : null}

        <button
          type="button"
          onClick={() => void salvarLoginAdmin()}
          disabled={salvandoAdmin || !nomeAdmin.trim() || pinAdmin.length < 4}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sector px-5 py-2.5 text-sm font-semibold text-sector-foreground disabled:opacity-50 sm:w-auto"
        >
          <Save className="size-4" />
          {salvandoAdmin ? "Salvando…" : "Criar login de PWA"}
        </button>

        <div className="mt-8">
          <EquipeTabela
            titulo="Administradores com login no PWA"
            carregando={carregando}
            lista={loginsAdmin}
            onExcluir={remover}
            excluindo={excluindo}
          />
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-border bg-card p-6">
        <div className="mb-4 flex items-center gap-2">
          <Smartphone className="size-5 text-sector" />
          <h2 className="text-lg font-semibold">Acesso ao PWA</h2>
        </div>
        <p className="mb-4 text-sm text-muted-foreground">
          Compartilhe o link abaixo com os colaboradores para que eles instalem o app no celular.
        </p>
        <LinkCard />
      </section>
    </div>
  );
}

function normalizarLogin(valor: string) {
  return valor
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.+|\.+$/g, "");
}

function traduzirErroCadastro(error: unknown) {
  const mensagem = error instanceof Error ? error.message : "Erro ao cadastrar colaborador.";
  if (mensagem.toLowerCase().includes("already been registered")) {
    return "Já existe um colaborador cadastrado com esse nome. Use sobrenome ou outro identificador.";
  }
  return mensagem;
}

function LinkCard() {
  const [copiado, setCopiado] = useState(false);
  const url = `${typeof window !== "undefined" ? window.location.origin : ""}/app/instalar`;

  const copiar = () => {
    void navigator.clipboard.writeText(url);
    setCopiado(true);
    window.setTimeout(() => setCopiado(false), 2000);
  };

  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-background p-3">
      <code className="min-w-0 flex-1 truncate text-sm">{url}</code>
      <button
        type="button"
        onClick={copiar}
        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-secondary px-3 py-1.5 text-xs font-semibold"
      >
        {copiado ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
        {copiado ? "Copiado" : "Copiar"}
      </button>
    </div>
  );
}

function EquipeTabela({
  titulo,
  lista,
  carregando,
  onExcluir,
  excluindo,
}: {
  titulo: string;
  lista: Colaborador[];
  carregando: boolean;
  onExcluir: (c: Colaborador) => Promise<void>;
  excluindo: string | null;
}) {
  const [revelados, setRevelados] = useState<Record<string, boolean>>({});
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <div className="flex items-center justify-between border-b border-border bg-secondary/50 px-4 py-2.5">
        <h3 className="text-sm font-semibold">{titulo}</h3>
        <span className="rounded-full bg-sector/10 px-2 py-0.5 text-xs font-semibold text-sector">
          {lista.length}
        </span>
      </div>
      {carregando ? (
        <p className="px-4 py-6 text-sm text-muted-foreground">Carregando…</p>
      ) : lista.length === 0 ? (
        <p className="px-4 py-6 text-sm text-muted-foreground">Nenhum colaborador cadastrado.</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-2 font-medium">Nome</th>
              <th className="px-4 py-2 font-medium">Cargo</th>
              <th className="px-4 py-2 font-medium">Contato</th>
              <th className="px-4 py-2 font-medium">Cadastro</th>
              <th className="px-4 py-2 font-medium">PIN</th>
              <th className="px-4 py-2 font-medium text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((c) => (
              <tr key={c.id} className="border-t border-border">
                <td className="px-4 py-2.5 font-medium">{c.nome}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{c.cargo || "—"}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{c.telefone || "—"}</td>
                <td className="px-4 py-2.5 text-muted-foreground">
                  {new Date(c.criado_em).toLocaleDateString("pt-BR")}
                </td>
                <td className="px-4 py-2.5">
                  {c.pin ? (
                    <span className="inline-flex items-center gap-2">
                      <code className="font-mono text-sm tracking-wider">
                        {revelados[c.id] ? c.pin : "••••"}
                      </code>
                      <button
                        type="button"
                        onClick={() => setRevelados((r) => ({ ...r, [c.id]: !r[c.id] }))}
                        aria-label={revelados[c.id] ? "Ocultar PIN" : "Mostrar PIN"}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        {revelados[c.id] ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </td>
                <td className="px-4 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => void onExcluir(c)}
                    disabled={excluindo === c.id}
                    aria-label={`Excluir ${c.nome}`}
                    className="inline-flex items-center rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                  >
                    {excluindo === c.id ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Trash2 className="size-4" />
                    )}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
