import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useServerFn } from "@tanstack/react-start";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { garantirPerfilAdminOAuth } from "./admin-auth.functions";
import {
  BLOQUEIO_MS,
  MAX_TENTATIVAS,
  emailFromLogin,
  loginFromNome,
} from "./auth-utils";
import type { Sector, Papel } from "@/lib/types";

export type { Sector };
export type { Papel };

export type Perfil = {
  id: string;
  nome: string;
  login: string;
  setor: Sector | null;
  telefone: string | null;
  cargo: string | null;
  papel: Papel;
};

type AuthCtx = {
  carregando: boolean;
  session: Session | null;
  perfil: Perfil | null;
  entrar: (nome: string, pin: string) => Promise<{ erro?: string }>;
  sair: () => Promise<void>;
  bloqueadoAte: number | null;
  garantirPerfil: (user: User) => Promise<Perfil | null>;
  recarregarPerfil: () => Promise<Perfil | null>;
};

const Ctx = createContext<AuthCtx | null>(null);

const TENTATIVAS_KEY = "ym.pin.tentativas";
const BLOQUEIO_KEY = "ym.pin.bloqueio";

function lerNumero(key: string) {
  if (typeof window === "undefined") return 0;
  return Number(window.localStorage.getItem(key) ?? 0);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const garantirAdminOAuth = useServerFn(garantirPerfilAdminOAuth);
  const [session, setSession] = useState<Session | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [bloqueadoAte, setBloqueadoAte] = useState<number | null>(null);

  const carregarPerfil = useCallback(async (userId: string) => {
    const [{ data: usuario }, { data: papeis }] = await Promise.all([
      supabase
        .from("usuarios")
        .select("id, nome, login, setor, telefone, cargo")
        .eq("id", userId)
        .maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", userId),
    ]);
    if (!usuario) {
      setPerfil(null);
      return null;
    }
    const papel: Papel = papeis?.some((p) => p.role === "administrador")
      ? "administrador"
      : "colaborador";
    const p: Perfil = {
      id: usuario.id,
      nome: usuario.nome,
      login: usuario.login,
      setor: (usuario.setor as Sector | null) ?? null,
      telefone: usuario.telefone ?? null,
      cargo: usuario.cargo ?? null,
      papel,
    };
    setPerfil(p);
    return p;
  }, []);

  const garantirPerfil = useCallback(
    async (user: User): Promise<Perfil | null> => {
      const existente = await carregarPerfil(user.id);
      if (existente) return existente;

      try {
        const criado = await garantirAdminOAuth({});
        const p: Perfil = {
          id: criado.id,
          nome: criado.nome,
          login: criado.login,
          setor: (criado.setor as Sector | null) ?? null,
          telefone: criado.telefone ?? null,
          cargo: criado.cargo ?? null,
          papel: criado.papel,
        };
        setPerfil(p);
        return p;
      } catch (error) {
        console.error("Erro ao garantir perfil administrativo:", error);
        setPerfil(null);
        return null;
      }
    },
    [carregarPerfil, garantirAdminOAuth],
  );

  useEffect(() => {
    const ate = lerNumero(BLOQUEIO_KEY);
    if (ate > Date.now()) setBloqueadoAte(ate);

    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      if (!s) setPerfil(null);
    });

    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      if (data.session) await carregarPerfil(data.session.user.id);
      setCarregando(false);
    });

    return () => sub.subscription.unsubscribe();
  }, [carregarPerfil]);

  useEffect(() => {
    if (session && !perfil) void carregarPerfil(session.user.id);
  }, [session, perfil, carregarPerfil]);

  const entrar = useCallback(
    async (nome: string, pin: string) => {
      const ate = lerNumero(BLOQUEIO_KEY);
      if (ate > Date.now()) {
        setBloqueadoAte(ate);
        return { erro: "Muitas tentativas. Aguarde alguns instantes." };
      }

      const login = loginFromNome(nome);
      if (!login) return { erro: "Informe seu nome." };

      const { data, error } = await supabase.auth.signInWithPassword({
        email: emailFromLogin(login),
        password: pin,
      });

      if (error || !data.session) {
        const tentativas = lerNumero(TENTATIVAS_KEY) + 1;
        window.localStorage.setItem(TENTATIVAS_KEY, String(tentativas));
        if (tentativas >= MAX_TENTATIVAS) {
          const novoAte = Date.now() + BLOQUEIO_MS;
          window.localStorage.setItem(BLOQUEIO_KEY, String(novoAte));
          window.localStorage.setItem(TENTATIVAS_KEY, "0");
          setBloqueadoAte(novoAte);
          return { erro: "Muitas tentativas. Acesso bloqueado por 1 minuto." };
        }
        return {
          erro: `Nome ou PIN incorretos. ${MAX_TENTATIVAS - tentativas} tentativa(s) restante(s).`,
        };
      }

      window.localStorage.setItem(TENTATIVAS_KEY, "0");
      window.localStorage.removeItem(BLOQUEIO_KEY);
      setBloqueadoAte(null);
      setSession(data.session);
      await carregarPerfil(data.session.user.id);
      return {};
    },
    [carregarPerfil],
  );

  const sair = useCallback(async () => {
    await supabase.auth.signOut();
    setPerfil(null);
    setSession(null);
  }, []);

  const recarregarPerfil = useCallback(async () => {
    if (!session?.user) return null;
    return carregarPerfil(session.user.id);
  }, [session, carregarPerfil]);

  const value = useMemo(
    () => ({
      carregando,
      session,
      perfil,
      entrar,
      sair,
      bloqueadoAte,
      garantirPerfil,
      recarregarPerfil,
    }),
    [carregando, session, perfil, entrar, sair, bloqueadoAte, garantirPerfil, recarregarPerfil],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth precisa estar dentro de AuthProvider");
  return ctx;
}
