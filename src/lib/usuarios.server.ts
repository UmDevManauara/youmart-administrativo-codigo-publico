import { emailFromLogin, loginFromNome } from "./auth-utils";

type Novo = {
  nome: string;
  pin: string;
  papel: "administrador" | "colaborador";
  setor: "instalacao" | "eletrica" | null;
  telefone?: string | null | undefined;
  cargo?: string | null | undefined;
};

/** Cria o usuário na autenticação (PIN vira senha com hash) e nas tabelas do app. */
export async function criarUsuarioNoBanco(novo: Novo) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const login = loginFromNome(novo.nome);
  if (!login) throw new Error("Nome inválido.");
  const email = emailFromLogin(login);

  const { data: existente, error: existenteError } = await supabaseAdmin
    .from("usuarios")
    .select("id")
    .eq("login", login)
    .maybeSingle();
  if (existenteError) throw new Error(existenteError.message);
  if (existente) {
    throw new Error("Já existe um colaborador cadastrado com esse nome. Use outro nome ou exclua o cadastro existente antes de criar novamente.");
  }

  const inserirPerfilEPapel = async (userId: string, removerAuthSeFalhar: boolean) => {
    const removerAuth = async () => {
      if (removerAuthSeFalhar) await supabaseAdmin.auth.admin.deleteUser(userId);
    };

    const { error: perfilError } = await supabaseAdmin.from("usuarios").insert({
      id: userId,
      nome: novo.nome,
      login,
      pin: novo.pin,
      setor: novo.setor,
      telefone: novo.telefone ?? null,
      cargo: novo.cargo ?? null,
    });
    if (perfilError) {
      await removerAuth();
      throw new Error(perfilError.message);
    }

    const { error: roleError } = await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: userId, role: novo.papel }, { onConflict: "user_id,role" });
    if (roleError) {
      await removerAuth();
      throw new Error(roleError.message);
    }

    return { id: userId, login, nome: novo.nome, papel: novo.papel, setor: novo.setor };
  };

  const localizarAuthPorEmail = async () => {
    for (let page = 1; page <= 10; page += 1) {
      const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) throw new Error(error.message);
      const usuario = data.users.find((u) => u.email?.toLowerCase() === email);
      if (usuario) return usuario;
      if (data.users.length < 1000) return null;
    }
    return null;
  };

  const { data: created, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password: novo.pin,
    email_confirm: true,
    user_metadata: { nome: novo.nome, login },
  });
  if (authError || !created.user) {
    const mensagem = authError?.message ?? "Não foi possível criar o usuário.";
    if (mensagem.toLowerCase().includes("already been registered")) {
      const usuarioAuth = await localizarAuthPorEmail();
      if (usuarioAuth) {
        const { data: perfilDoAuth, error: perfilDoAuthError } = await supabaseAdmin
          .from("usuarios")
          .select("id")
          .eq("id", usuarioAuth.id)
          .maybeSingle();
        if (perfilDoAuthError) throw new Error(perfilDoAuthError.message);

        if (!perfilDoAuth) {
          const { error: updateAuthError } = await supabaseAdmin.auth.admin.updateUserById(
            usuarioAuth.id,
            {
              password: novo.pin,
              email_confirm: true,
              user_metadata: { nome: novo.nome, login },
            },
          );
          if (updateAuthError) throw new Error(updateAuthError.message);
          return inserirPerfilEPapel(usuarioAuth.id, false);
        }
      }
      throw new Error("Já existe um colaborador cadastrado com esse nome. Atualize a lista ou use sobrenome para diferenciar.");
    }
    throw new Error(mensagem);
  }

  return inserirPerfilEPapel(created.user.id, true);
}

/** Garante o perfil administrativo do usuário autenticado via Google OAuth. */
export async function garantirAdminOAuthNoBanco(userId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const [{ data: usuario, error: usuarioError }, { data: roles, error: rolesError }] =
    await Promise.all([
      supabaseAdmin
        .from("usuarios")
        .select("id, nome, login, setor, telefone, cargo")
        .eq("id", userId)
        .maybeSingle(),
      supabaseAdmin.from("user_roles").select("role").eq("user_id", userId),
    ]);

  if (usuarioError) throw new Error(usuarioError.message);
  if (rolesError) throw new Error(rolesError.message);

  const isAdmin = roles?.some((role) => role.role === "administrador") ?? false;
  if (usuario && isAdmin) {
    return {
      id: usuario.id,
      nome: usuario.nome,
      login: usuario.login,
      setor: usuario.setor,
      telefone: usuario.telefone,
      cargo: usuario.cargo,
      papel: "administrador" as const,
    };
  }

  if (usuario && !isAdmin) {
    throw new Error("Usuário sem permissão administrativa.");
  }

  const { data: authData, error: authError } = await supabaseAdmin.auth.admin.getUserById(userId);
  if (authError || !authData.user) {
    throw new Error(authError?.message ?? "Usuário autenticado não encontrado.");
  }

  const user = authData.user;
  const providers = Array.isArray(user.app_metadata?.["providers"])
    ? user.app_metadata["providers"]
    : [];
  const isGoogle =
    user.app_metadata?.["provider"] === "google" ||
    providers.includes("google") ||
    (user.identities ?? []).some((identity) => identity.provider === "google");

  if (!isGoogle) {
    throw new Error("Acesso administrativo permitido apenas via Google.");
  }

  const nomeMeta = user.user_metadata?.["full_name"] ?? user.user_metadata?.["name"];
  const nome = typeof nomeMeta === "string" && nomeMeta.trim() ? nomeMeta.trim() : user.email ?? "Administrador";
  const login = user.email?.toLowerCase() ?? userId;

  const { data: perfil, error: perfilError } = await supabaseAdmin
    .from("usuarios")
    .upsert({ id: userId, nome, login, setor: null }, { onConflict: "id" })
    .select("id, nome, login, setor, telefone, cargo")
    .single();

  if (perfilError) throw new Error(perfilError.message);

  const { error: roleError } = await supabaseAdmin
    .from("user_roles")
    .upsert({ user_id: userId, role: "administrador" }, { onConflict: "user_id,role" });

  if (roleError) throw new Error(roleError.message);

  return {
    id: perfil.id,
    nome: perfil.nome,
    login: perfil.login,
    setor: perfil.setor,
    telefone: perfil.telefone,
    cargo: perfil.cargo,
    papel: "administrador" as const,
  };
}

/** Remove o usuário das tabelas do app e da autenticação. */
export async function excluirUsuarioDoBanco(userId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  await supabaseAdmin.from("user_roles").delete().eq("user_id", userId);
  const { error: perfilError } = await supabaseAdmin.from("usuarios").delete().eq("id", userId);
  if (perfilError) throw new Error(perfilError.message);
  const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(userId);
  if (authError) throw new Error(authError.message);
  return { ok: true };
}

/** Atualiza nome, telefone e cargo do próprio usuário autenticado. */
export async function atualizarPerfilNoBanco(
  userId: string,
  dados: { nome: string; telefone: string; cargo: string },
) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("usuarios")
    .update({ nome: dados.nome, telefone: dados.telefone, cargo: dados.cargo })
    .eq("id", userId)
    .select("id, nome, login, setor, telefone, cargo")
    .single();
  if (error) throw new Error(error.message);
  return data;
}
