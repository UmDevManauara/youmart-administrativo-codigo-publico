# Youmart Administrativo

Crie um PWA administrativo chamado "Youmart Ordens" para gestão de demandas de campo (elétrica e instalação de equipamentos). Este prompt é APENAS para o visual/mockup — use dados fake fixos no código (mock data), sem Supabase, sem autenticação real, sem lógica de banco de dados ainda.

## Sistema de tema por setor
O app tem dois setores: "Instalação" e "Elétrica". Crie um toggle fixo no topo que alterna entre os dois. Ao trocar, a cor principal do tema muda:
- Instalação = azul
- Elétrica = verde
Use isso como design token (variável de tema), aplicando de forma consistente em botões, badges, cards e destaques — não hardcode a cor em cada componente.

## Tela de Login (visual apenas)
- Campo "Nome" e campo "PIN" (numérico, estilo PIN de app bancário)
- Sem lógica de autenticação real, só o visual bonito

## Tela principal — Lista de Ordens de Pedido
Estilo lista de conversas (referência: lista de chats de apps de mensagem), cada item é um card com:
- Nome/título da Ordem (ex: "Ópera de Paris - Colocar facial")
- Badge de prioridade com cor: Baixa (cinza), Média (azul), Alta (laranja), Urgente (vermelho)
- Badge de tipo (ex: "Facial", "Câmeras", "Internet")
- Tag "Atrasado" em destaque quando aplicável
- Contador de etapas (ex: "2/5 etapas")
- Nome de quem criou ("por Fulano")
- Data
- Ícone de informações (abre detalhes rápidos)
- Botão flutuante "+" no canto inferior direito para criar nova Ordem

Popule com 6-8 Ordens de exemplo fake, misturando os dois setores, várias prioridades e algumas atrasadas.

## Tela de Chat de uma Ordem
Ao clicar num card, abre o chat estilo WhatsApp:
- Cabeçalho: nome da Ordem, tipo/setor, prioridade, menu de opções (3 pontinhos)
- Se houver etapa pendente: banner destacado no topo abaixo do cabeçalho, com ícone de relógio, texto "ETAPA PENDENTE" + descrição + botão "Responder"
- Se a etapa foi respondida recentemente: banner neutro "Etapa respondida" (visual mais discreto que o pendente)
- Corpo do chat: bolhas de mensagem (própria mensagem alinhada à direita, mensagens de outros à esquerda), com separadores de data ("Sexta", "Sábado", "Hoje")
- Mensagens podem conter menção (@Nome) destacada em cor
- Card inline especial dentro da timeline do chat para marcar quando uma etapa foi criada (ícone de relógio + título da etapa + previsão de data)
- Campo de mensagem fixo embaixo, com ícone de anexo (clipe) e botão de enviar
- Popule com uma conversa de exemplo fake mostrando esse fluxo completo (mensagem normal, criação de etapa, resposta, etc)

## Tela inicial do colaborador (dashboard resumido)
- Mensagem de destaque no topo: "Você tem X etapas em andamento"
- Se houver atraso, destaque adicional em vermelho: "Você tem X etapa(s) atrasada(s)"
- Abaixo, lista resumida das Ordens relevantes para aquele colaborador

## Estilo visual geral
- Tema escuro (dark mode) como base, moderno, limpo, cantos arredondados
- Tipografia clara e legível, hierarquia visual bem definida entre título, badges e metadados
- Priorize um visual profissional mas amigável, adequado para uso em campo por técnicos

Não implemente lógica de dados real, roteamento entre setores pode ser simulado com estado local (useState), e todos os dados devem ser mock/fake definidos em arquivos separados para facilitar trocar por dados reais depois.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/3bd3f28d-838c-4652-8ef4-47b65d43f349).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
