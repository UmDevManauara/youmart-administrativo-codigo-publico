import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { UserRound, Loader2, Smartphone, Eye, EyeOff } from "lucide-react";
import { atualizarMeuPerfil, criarUsuario } from "@/lib/usuarios.functions";
import { useAuth } from "@/lib/auth";

/** Boas-vindas do primeiro acesso: nome de exibição, cargo, contato e (opcional) login do PWA. */
export function OnboardingPerfil() {
  const { perfil, recarregarPerfil } = useAuth();
  const [nome, setNome] = useState(perfil?.nome ?? "");
  const [cargo, setCargo] = useState(perfil?.cargo ?? "");
  const [telefone, setTelefone] = useState(perfil?.telefone ?? "");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const salvar = useServerFn(atualizarMeuPerfil);

  const [configurarPwa, setConfigurarPwa] = useState(false);
  const [pwaNome, setPwaNome] = useState(perfil?.nome ?? "");
  const [pwaPin, setPwaPin] = useState("");
  const [mostrarPin, setMostrarPin] = useState(false);
  const criarLoginPwa = useServerFn(criarUsuario);

  const valido = nome.trim().length >= 2 && cargo.trim().length >= 2 && telefone.replace(/\D/g, "").length >= 10;
  const pwaValido = !configurarPwa || (pwaNome.trim().length >= 2 && pwaPin.length >= 4);

  const enviar = async () => {
    if (!valido || !pwaValido) return;
    setSalvando(true);
    setErro(null);
    try {
      await salvar({ data: { nome: nome.trim(), cargo: cargo.trim(), telefone: telefone.trim() } });
      if (configurarPwa) {
        await criarLoginPwa({
          data: {
            nome: pwaNome.trim(),
            pin: pwaPin,
            papel: "administrador",
            setor: null,
            telefone: null,
            cargo: null,
          },
        });
      }
      await recarregarPerfil();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível salvar suas informações.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="light fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
        <div className="mb-5 flex items-center gap-3">
          <span className="inline-flex size-10 items-center justify-center rounded-full bg-sector/10 text-sector">
            <UserRound className="size-5" />
          </span>
          <div>
            <h2 className="text-lg font-semibold">Bem-vindo(a) ao Youmart</h2>
            <p className="text-sm text-muted-foreground">Complete seu perfil para continuar.</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Nome de exibição</label>
            <input
              value={nome}
              onChange={(e) => setNome(e.target.value.slice(0, 60))}
              placeholder="Como você quer ser chamado"
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-sector"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Cargo / função</label>
            <input
              value={cargo}
              onChange={(e) => setCargo(e.target.value.slice(0, 60))}
              placeholder="Ex: Supervisor de operações"
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-sector"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Telefone / WhatsApp</label>
            <input
              inputMode="tel"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value.replace(/[^\d\s()+-]/g, "").slice(0, 20))}
              placeholder="(92) 90000-0000"
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-sector"
            />
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-border p-3">
          <label className="flex cursor-pointer items-start gap-2.5">
            <input
              type="checkbox"
              checked={configurarPwa}
              onChange={(e) => setConfigurarPwa(e.target.checked)}
              className="mt-0.5 size-4 rounded border-border accent-sector"
            />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 text-sm font-medium">
                <Smartphone className="size-4 text-sector" />
                Criar meu login do PWA agora
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                Um nome + PIN pra entrar no app de celular como administrador. Se preferir, configure
                depois em Configurações → Colaboradores PWA.
              </span>
            </span>
          </label>

          {configurarPwa ? (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Nome no PWA
                </label>
                <input
                  value={pwaNome}
                  onChange={(e) => setPwaNome(e.target.value.slice(0, 60))}
                  placeholder="Nome pra entrar no app"
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-sector"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">PIN</label>
                <div className="relative">
                  <input
                    type={mostrarPin ? "text" : "password"}
                    inputMode="numeric"
                    value={pwaPin}
                    onChange={(e) => setPwaPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="4 a 6 dígitos"
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 pr-10 text-sm outline-none focus:border-sector"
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
            </div>
          ) : null}
        </div>

        {erro ? <p className="mt-3 text-sm text-destructive">{erro}</p> : null}

        <button
          type="button"
          onClick={() => void enviar()}
          disabled={!valido || !pwaValido || salvando}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sector px-5 py-2.5 text-sm font-semibold text-sector-foreground disabled:opacity-50"
        >
          {salvando ? <Loader2 className="size-4 animate-spin" /> : null}
          {salvando ? "Salvando…" : "Continuar"}
        </button>
      </div>
    </div>
  );
}
