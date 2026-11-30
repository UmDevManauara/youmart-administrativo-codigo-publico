# Novo tema: cards tingidos por prioridade + fundo neutro

Ajuste apenas visual (cores). Nenhuma mudança de estrutura, dados, textos ou funcionalidade.

## Fundo neutro
- Trocar o fundo navy/verde por um cinza-grafite escuro neutro, igual nos dois setores.
- A cor do setor (azul para Instalação, verde para Elétrica) continua só nos destaques: toggle, botão "+", contador de não lidas, links e foco.

## Cards de Ordem com cor de prioridade
Cada card passa a ter identidade de cor, não só a barrinha:
- Fundo do card levemente tingido na cor da prioridade (bem sutil, mantendo texto branco legível).
- Borda fina na mesma cor da prioridade e barra lateral mantida, um pouco mais discreta.
- Hover intensifica levemente a tinta.

Cores: Urgente = vermelho, Alta = laranja, Média = amarelo, Baixa = cinza neutro.

## Legibilidade e destaque
- Badge de prioridade acompanha a cor do card (texto/borda na cor, fundo translúcido).
- Badge de tipo fica neutro escuro para não competir.
- Tag "Atrasado" fica em vermelho sólido com borda clara, garantindo destaque mesmo dentro de um card urgente já avermelhado.
- Cantos continuam sóbrios (raio pequeno atual).

## Detalhes técnicos
- `src/styles.css`: fundo/superfícies neutras em `:root`, remoção da tinta de fundo no bloco `.sector-eletrica` (mantendo só os tokens `--sector-*`), e novos tokens `--prio-*-bg` / `--prio-*-border` mapeados em `@theme inline`.
- `src/components/OrderCard.tsx`: mapa de prioridade passa a aplicar fundo tingido + borda + barra lateral.
- `src/components/Badges.tsx`: ajuste de contraste dos badges de prioridade, tipo e da tag "Atrasado".
- Mesmos tokens aplicados nos cards resumidos de `/inicio` para consistência.
