# Painel web administrativo (tema claro)

O PWA escuro continua sendo o app usado pelos colaboradores no celular. O site web é exclusivo para administradores, acessado por desktop, com tema claro e login via Google. Não existe versão web do PWA para o colaborador — o celular é o único canal dele.

## 1. Ordens de Pedido no banco

Hoje as ordens são dados fake fixos no código, então nada que você criar sobreviveria. Vou criar a tabela de ordens e ligar PWA e painel nela:

- Campos: título, setor (instalação/elétrica), tipo (Facial, Câmeras, Internet...), prioridade (baixa/média/alta/urgente), status (aberta/concluída), criado por, criado em, atualizado em.
- Regras de acesso: qualquer usuário autenticado vê e cria ordens; editar/excluir só administrador ou quem criou.
- As mensagens e etapas passam a referenciar a ordem real (o campo de ordem já existe como texto nas duas tabelas — ele vira referência à nova tabela).
- Para você não abrir o painel numa tela vazia, a migração já insere as ordens de exemplo atuais como registros reais (mantendo os mesmos ids das mensagens/etapas que já existem).
- O PWA passa a listar ordens do banco (em tempo real) em vez do mock; badges, contador de etapas, atrasado e não lidas continuam exatamente como estão.
- Formulário "Nova Ordem" (título, tipo, prioridade, setor) reutilizado pelo PWA (botão "+") e pelo painel.

## 2. Login pelo Google

- Botão "Entrar com Google" na tela de login do painel, sem restrição de domínio.
- Ao autenticar, uma função de servidor verifica se aquele email já tem registro de usuário; se não tiver, cria um registro de administrador com nome/email do Google e papel "administrador". Admins do Google não recebem PIN (acesso só pelo painel web).
- Depois do login, vai direto para "Ordens de Serviço".
- Quem entra no painel sem ser administrador vê uma mensagem de acesso restrito com opção de sair.

## 3. Tema claro e layout desktop

- Um novo escopo de tema claro no CSS reaproveita os mesmos tokens (fundo, cards, prioridade, chips, cor do setor) com valores para fundo claro — nada é hardcoded, então o PWA escuro não muda.
- As cores de setor continuam as mesmas (Instalação roxo, Elétrica verde), ajustadas para contraste em fundo claro.
- Layout mais largo e denso: sidebar fixa + área de conteúdo em duas colunas na página de ordens.

## 4. Sidebar

- Topo: foto e nome do Google, email e botão de sair.
- Itens: Dashboard, Ordens de Serviço, Configurações.
- Dashboard: só a estrutura da página com um aviso de "em breve".

## 5. Ordens de Serviço (página principal do painel)

- Toggle Instalação / Elétrica igual ao PWA (admin pode alternar).
- Coluna esquerda: lista das ordens do setor com prioridade, tipo, atrasado, contador "X/Y etapas" e não lidas — mesmos dados do PWA.
- Coluna direita: o chat da ordem selecionada, com mensagens em tempo real, anexos, @menções, banner de etapa pendente/atrasada/respondida e criação de etapa — a mesma funcionalidade já existente, adaptada ao tema claro e a telas largas.
- Botão "Nova Ordem" abre o mesmo formulário.

## 6. Configurações

- **Colaboradores**: formulário nome + PIN + setor, criando o usuário com papel "colaborador" (reaproveita a criação de usuário já existente); abaixo, a lista de colaboradores cadastrados.
- **Acesso ao PWA**: um link único e público (`/instalar`) que o administrador copia e envia aos colaboradores. A página é acessível sem login e serve apenas para ensinar a instalar o PWA no celular. Não leva a outro lugar nem oferece botão de "abrir app".

## 7. Página pública de instalação do PWA

- URL pública, sem necessidade de login (`/instalar`).
- Tutorial de instalação do PWA para iOS (Safari > Compartilhar > Adicionar à Tela de Início).
- Tutorial de instalação do PWA para Android (Chrome > menu > Instalar app / Adicionar à tela inicial).
- Sem navegação para outras páginas, sem botão de login, sem redirecionamento. Apenas o tutorial.

## Fora do escopo agora

Conteúdo do Dashboard, relatórios e métricas de tempo, aba "Concluídas" com sub-abas por mês.

## Notas técnicas

- Migração: `public.ordens` com enums existentes (`setor_app`), novo enum de prioridade e status, GRANTs para `authenticated`/`service_role`, RLS por papel, trigger de `atualizado_em`, chaves estrangeiras a partir de `mensagens.ordem_pedido_id` e `etapas.ordem_pedido_id` (convertidos para uuid) e INSERTs das ordens de exemplo.
- Google OAuth via o broker do Lovable (`lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/painel/callback" })`) e o provider Google habilitado no mesmo passo.
- Provisionamento do admin numa server function autenticada (`requireSupabaseAuth`) usando o cliente admin apenas para inserir o papel.
- Rotas: `src/routes/_authenticated/painel/` (route.tsx com gate de admin + sidebar, dashboard.tsx, ordens.tsx, configuracoes.tsx), `src/routes/painel-login.tsx` e `src/routes/instalar.tsx` públicas; `head()` próprio em cada rota.
- Chat extraído de `ordens.$id.tsx` para um componente compartilhado (`OrdemChat`), consumido pelo PWA e pelo painel — sem duplicar lógica de dados (`mensagens.ts`, `etapas.ts`, hooks atuais).
- Novo `src/lib/ordens.ts` (+ hook realtime) substitui `src/data/mock.ts` como fonte das ordens; tipos e labels de setor/prioridade migram para um módulo de tipos.
