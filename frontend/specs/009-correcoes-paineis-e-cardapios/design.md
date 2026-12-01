# Design — Correções visuais e de navegação dos painéis

## Componentes afetados

- `ResumoMetricas`: exibir o indicador de fichas no mesmo formato do Caixa.
- `FichasHoje`: mostrar a quantidade de fichas restantes no dia, a capacidade total e uma barra proporcional ao restante.
- `painelCaixa`: retirar o rótulo de fichas restantes, mantendo a capacidade e o progresso.
- `PainelNutricionistaCardapio` e `ListaCardapios`: renderizar pendências sem adicionar um botão extra de criação.
- `NavbarPainel`: incluir “Início” na variante Caixa.

## Indicador de fichas

Nos painéis operacionais, a linha principal mostra `entregues / capacidade`, seguida da barra, sem texto percentual nem total restante. Em `FichasHoje`, a página inicial pública destaca o total restante e informa a capacidade total; a barra acompanha a fração ainda disponível. Nenhum dos indicadores renderiza percentual textual.

## Cardápios

`ListaCardapios` mantém somente o seletor de semana no cabeçalho. A lista mantém os cinco dias retornados pelo serviço; itens sem refeição usam “Pendente”. Não deve ser renderizado um botão adicional de adição.

O componente não deve criar uma semana nova automaticamente nem alterar o contrato da API. A ação de adicionar apenas direciona a pessoa para o formulário existente.

## Menu Caixa

A variante Caixa filtra o menu compartilhado para “Início” e “Sair”. O item “Início” usa `/painel-caixa`; o logout mantém o comportamento atual.

## Responsividade e acessibilidade

- A barra de progresso deve manter `aria-label` descritivo.
