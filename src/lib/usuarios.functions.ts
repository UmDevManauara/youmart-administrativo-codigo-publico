import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";


const novoUsuario = z.object({
  nome: z.string().trim().min(2).max(60),
  pin: z.string().regex(/^\d{4,8}$/),
  papel: z.enum(["administrador", "colaborador"]),
  setor: z.enum(["instalacao", "eletrica"]).nullable(),
  telefone: z.string().trim().max(20).nullish(),
  cargo: z.string().trim().max(60).nullish(),
});

const perfilProprio = z.object({
  nome: z.string().trim().min(2).max(60),
  telefone: z.string().trim().min(8).max(20),
  cargo: z.string().trim().min(2).max(60),
});

/** Cada usuário completa/atualiza suas próprias informações de contato. */
export const atualizarMeuPerfil = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => perfilProprio.parse(input))
  .handler(async ({ data, context }) => {
    const { atualizarPerfilNoBanco } = await import("./usuarios.server");
    return atualizarPerfilNoBanco(context.userId, data);
  });

/** Existe algum usuário cadastrado? Usado para liberar o primeiro administrador. */
export const precisaBootstrap = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { count, error } = await supabaseAdmin
    .from("usuarios")
    .select("id", { count: "exact", head: true });
  if (error) throw new Error(error.message);
  return { precisa: (count ?? 0) === 0 };
});

/** Cria o primeiro administrador — só funciona enquanto não existir nenhum usuário. */
export const criarPrimeiroAdmin = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    novoUsuario.pick({ nome: true, pin: true }).parse(input),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { count } = await supabaseAdmin
      .from("usuarios")
      .select("id", { count: "exact", head: true });
    if ((count ?? 0) > 0) throw new Error("Já existe usuário cadastrado.");
    const { criarUsuarioNoBanco } = await import("./usuarios.server");
    return criarUsuarioNoBanco({
      nome: data.nome,
      pin: data.pin,
      papel: "administrador",
      setor: null,
    });
  });

/** Cadastro de usuários pelo administrador logado. */
export const criarUsuario = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => novoUsuario.parse(input))
  .handler(async ({ data, context }) => {
    const { data: isAdmin, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "administrador",
    });
    if (error) throw new Error(error.message);
    if (!isAdmin) throw new Error("Apenas administradores podem cadastrar usuários.");
    const { criarUsuarioNoBanco } = await import("./usuarios.server");
    return criarUsuarioNoBanco(data);
  });


/** Exclusão de usuário pelo administrador logado. */
export const excluirUsuario = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: isAdmin, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "administrador",
    });
    if (error) throw new Error(error.message);
    if (!isAdmin) throw new Error("Apenas administradores podem excluir usuários.");
    if (data.id === context.userId) throw new Error("Você não pode excluir o próprio usuário.");
    const { excluirUsuarioDoBanco } = await import("./usuarios.server");
    return excluirUsuarioDoBanco(data.id);
  });
