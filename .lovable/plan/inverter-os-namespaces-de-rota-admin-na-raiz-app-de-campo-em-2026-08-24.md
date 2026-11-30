# Inverter os namespaces de rota: admin na raiz, app de campo em /app

## Mapeamento proposto

App de campo (PWA, tema escuro) — passa para `/app`:

```text
/                      -> /app                  (login por PIN)
/cadastro              -> /app/cadastro
/instalar              -> /app/instalar         (pública, sem login)
/ordens      (_auth)   -> /app/ordens
/ordens/$id  (_auth)   -> /app/ordens/$id
```

Painel administrativo (tema claro) — passa para a raiz:

```text
/admin                 -> /                     (dashboard admin)
/admin/auth            -> /auth                 (login Google)
/admin/ordens          -> /ordens
/admin/ordens/nova     -> /ordens/nova
/admin/ordens/$id      -> /ordens/$id
/admin/configuracoes   -> /configuracoes
```

Ponto de atenção: `/ordens/$id` e `/ordens/nova` passam a ser rotas do admin,
e o chat do colaborador vira `/app/ordens/$id`. São arquivos distintos, sem
conflito, mas todos os `Link`/`navigate` precisam ser reescritos com cuidado
para não misturar os dois contextos.

## Arquivos de rota depois da mudança

```text
src/routes/
  __root.tsx
  index.tsx                      -> "/"                  dashboard admin (era admin.index)
  auth.tsx                       -> "/auth"              login Google admin
  ordens.tsx                     -> "/ordens"            layout+lista admin
  ordens.nova.tsx                -> "/ordens/nova"
  ordens.$id.tsx                 -> "/ordens/$id"
  configuracoes.tsx              -> "/configuracoes"
  route.tsx (gate admin)         -> layout raiz do admin (sidebar + gate Supabase)
  app.tsx                        -> "/app"               login PIN (era index.tsx)
  app.cadastro.tsx               -> "/app/cadastro"
  app.instalar.tsx               -> "/app/instalar"
  _authenticated/
    route.tsx                    -> gate PIN (inalterado, só o redirect muda)
    app.ordens.index.tsx         -> "/app/ordens"
    app.ordens.$id.tsx           -> "/app/ordens/$id"
```

Como o admin passa a ocupar a raiz, o layout de sidebar + gate de sessão que
hoje está em `admin.tsx` vira uma rota pathless `_admin` envolvendo `/`,
`/ordens*` e `/configuracoes` (URLs sem prefixo), com `/auth` e `/app*` fora
dela. Isso preserva o comportamento atual de gate/redirect sem duplicar código.

## Redirects, links e navigate a atualizar

- `admin.tsx` (novo layout `_admin`): `redirect({ to: "/auth" })`,
  `NavItem`/`MobileNavItem` para `/`, `/ordens`, `/configuracoes`.
- `_authenticated/route.tsx`: redirect de não autenticado `/` -> `/app`.
- login PIN (`app.tsx`): `navigate({ to: "/app/ordens" })` nos dois pontos e
  `Link to="/app/cadastro"`.
- `AppShell.tsx`: `Link to="/app/cadastro"`, logout `navigate({ to: "/app" })`.
- `_authenticated/app.ordens.$id.tsx`: `backTo="/app/ordens"`.
- `ordens.$id.tsx` (admin): `backTo="/ordens"`.
- `OrderCard.tsx`: default `to` passa a `/app/ordens/$id`; a lista admin
  continua passando `to="/ordens/$id"` explicitamente.
- `ordens.tsx` (admin): links `/ordens/nova` e `/ordens/$id`.
- `ordens.nova.tsx`: navigate para `/ordens/$id` e `/ordens`.
- `configuracoes.tsx`: URL copiável passa a `${origin}/app/instalar`.
- `app.instalar.tsx`: botão de voltar/abrir o app aponta para `/app`.
- `__root.tsx` 404/erro: "Go home" continua em `/` (agora o painel admin).

Sem alteração em lógica de autenticação: PIN para colaboradores e Supabase/Google
para admin permanecem exatamente como estão — só caminhos.

## Detalhes técnicos

- Cada arquivo movido tem a string de `createFileRoute` reescrita para o novo id
  (incluindo o segmento pathless `_admin` / `_authenticated` onde aplicável).
- `src/routeTree.gen.ts` é regenerado pelo plugin; não será editado à mão.
- Metadados `head()` de cada rota são mantidos, só realocados junto ao arquivo.
- Verificação final: typecheck/build e um passe em headless nas rotas `/auth`,
  `/app` e `/app/instalar`.
