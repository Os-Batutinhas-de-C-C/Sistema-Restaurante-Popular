# cardapio-nutricionista Specification

## Purpose
Permite à Nutricionista conferir rapidamente a composição das refeições na semana e abrir uma visualização completa sem navegar para a edição do cardápio.

## Requirements

### Requirement: Visualização completa da refeição
O comando de visualizar uma refeição SHALL abrir um diálogo com os campos preenchidos do cardápio, incluindo o suco e o valor calórico quando disponíveis.

#### Scenario: Refeição com suco
- **WHEN** a Nutricionista abre a visualização de uma refeição que possui suco cadastrado
- **THEN** o diálogo exibe o nome do suco junto aos demais itens da refeição

#### Scenario: Campo opcional ausente
- **WHEN** a Nutricionista abre a visualização de uma refeição sem suco ou sem valor calórico
- **THEN** o diálogo não exibe um valor incorreto ou pertencente a outro campo

### Requirement: Prévia compacta em tela móvel
Em telas móveis, a lista semanal SHALL exibir no máximo os quatro primeiros itens de cada refeição e indicar conteúdo adicional com reticências; o diálogo de visualização SHALL continuar oferecendo a composição completa.

#### Scenario: Resumo extenso
- **WHEN** uma refeição tem mais de quatro itens na lista semanal móvel
- **THEN** o resumo exibe os quatro primeiros itens e reticências
- **AND** a pessoa pode acionar o botão de visualização para ler todos os itens

#### Scenario: Resumo curto
- **WHEN** a refeição tem até quatro itens na tela móvel
- **THEN** os itens são exibidos sem truncamento artificial
