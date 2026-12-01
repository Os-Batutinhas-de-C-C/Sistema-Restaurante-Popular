# impacto-restaurante Specification

## Purpose
Permite à Nutricionista manter o total acumulado de refeições servidas e apresenta esse indicador ao público em uma seção de impacto da página inicial do Restaurante Popular.

## Requirements

### Requirement: Atualização do impacto pela Nutricionista
O sistema SHALL permitir que uma Nutricionista autenticada informe e atualize um total inteiro não negativo de refeições servidas pelo Restaurante Popular.

#### Scenario: Salvar total acumulado
- **WHEN** a Nutricionista informa um total válido e confirma o salvamento
- **THEN** o sistema persiste o valor e o apresenta como total acumulado de refeições servidas
- **AND** o valor continua disponível após recarregar a página ou reiniciar o serviço

#### Scenario: Rejeitar valor inválido
- **WHEN** a Nutricionista tenta salvar valor negativo, decimal ou não numérico
- **THEN** o sistema informa a validação e preserva o último total salvo

#### Scenario: Acesso sem autorização
- **WHEN** uma pessoa sem sessão Nutricionista autorizada tenta alterar o total
- **THEN** o sistema rejeita a alteração sem modificar o valor publicado

### Requirement: Exibição pública do impacto
A página inicial pública SHALL exibir o total acumulado salvo em um card identificado como “Nosso Impacto”, com o número formatado para leitura em português do Brasil, em laranja, centralizado e com destaque tipográfico. O rótulo “Refeições servidas” SHALL aparecer logo abaixo, em negrito. O card SHALL manter seu contorno e sombra individuais, enquanto o contêiner externo do grupo de indicadores não SHALL desenhar uma borda ao redor de todos os cards.

#### Scenario: Total cadastrado
- **WHEN** o público abre a página inicial e há um total salvo
- **THEN** o card “Nosso Impacto” apresenta o valor acumulado com separador de milhar e o rótulo “Refeições servidas”
- **AND** o número aparece em tamanho maior, na cor laranja e centralizado, com o rótulo em negrito logo abaixo

### Requirement: Destaque interativo dos cards de indicadores
Todos os cards da seção de indicadores — Fichas, Funcionamento, Tarifa e Acesso e Nosso Impacto — SHALL ganhar elevação, sombra e realce de borda ao passar o ponteiro, sem alterar o espaço ocupado na grade. Nosso Impacto SHALL usar realce laranja e os demais cards, azul. A animação SHALL respeitar `prefers-reduced-motion`.

#### Scenario: Hover em um card de indicador
- **WHEN** a pessoa posiciona o ponteiro sobre qualquer card da seção de indicadores
- **THEN** o card se eleva suavemente e recebe destaque visual na borda e na sombra
- **AND** Nosso Impacto usa o realce laranja e os outros cards usam azul
- **AND** os demais elementos da grade permanecem na mesma posição

#### Scenario: Preferência por movimento reduzido
- **WHEN** o dispositivo informa preferência por movimento reduzido
- **THEN** o card não executa a animação de elevação

#### Scenario: Total ainda não cadastrado
- **WHEN** o público abre a página inicial antes do primeiro total ser informado
- **THEN** o card indica que o impacto ainda não foi informado sem inventar um total

### Requirement: Acúmulo das fichas no fechamento diário
O sistema SHALL somar ao impacto acumulado a quantidade de fichas registradas para o dia quando o restaurante fecha manualmente ou no fechamento automático em dias úteis às 13h30 em `America/Fortaleza`, no máximo uma vez por data.

#### Scenario: Fechamento manual pela Nutricionista
- **WHEN** a Nutricionista confirma a mudança do restaurante para fechado antes do fechamento automático
- **THEN** o sistema soma ao impacto o total de fichas vendidas registrado para a data local e registra que essa data foi finalizada

#### Scenario: Fechamento automático às 13h30
- **WHEN** chega 13h30 em um dia útil em `America/Fortaleza` e a data ainda não foi finalizada
- **THEN** o sistema soma ao impacto o total de fichas vendidas registrado para essa data e registra a finalização

#### Scenario: Fechamento manual e automático no mesmo dia
- **WHEN** a data já foi finalizada manualmente e ocorre o fechamento automático, ou um mesmo fechamento é processado mais de uma vez
- **THEN** o sistema não soma novamente as fichas dessa data

#### Scenario: Serviço indisponível no horário de fechamento
- **WHEN** o serviço estava indisponível às 13h30 e volta a operar depois do fechamento
- **THEN** o sistema finaliza a data pendente com a quantidade de fichas registrada para ela e soma esse valor apenas uma vez

#### Scenario: Dia sem fichas vendidas
- **WHEN** ocorre o fechamento de uma data cuja contagem de fichas é zero
- **THEN** o sistema registra a data como finalizada sem alterar o total acumulado

### Requirement: Cards operacionais responsivos na página inicial
A página inicial SHALL apresentar fichas, funcionamento, tarifas e acesso e impacto em cards responsivos com hierarquia visual consistente e proporção próxima do quadrado quando houver largura. A localização SHALL permanecer na seção inferior que já ocupava, depois de Oficinas ou Cursos.

#### Scenario: Tela larga
- **WHEN** a página inicial é exibida em viewport largo
- **THEN** os quatro cards operacionais (fichas, funcionamento, tarifa/acesso e impacto) aparecem organizados em uma grade de quatro colunas, com tamanhos e alinhamento consistentes e proporção próxima do quadrado quando o conteúdo permitir
- **AND** a localização permanece em sua seção inferior existente

#### Scenario: Tela intermediária
- **WHEN** a página inicial é exibida em viewport intermediário
- **THEN** os quatro cards operacionais aparecem em duas colunas sem comprimir seus textos e controles

#### Scenario: Tela móvel
- **WHEN** a página inicial é exibida em viewport móvel
- **THEN** os quatro cards operacionais ficam em uma coluna vertical, sem rolagem horizontal ou sobreposição
- **AND** os dados e ações de cada card permanecem disponíveis

### Requirement: Fichas restantes na página inicial pública
A página inicial pública SHALL destacar quantas fichas ainda estão disponíveis no dia, informar a capacidade total e representar a fração restante em uma barra de progresso, sem percentual textual. Os painéis operacionais continuam apresentando fichas entregues/capacidade.

#### Scenario: Há fichas restantes
- **WHEN** a página inicial recebe a contagem diária e ainda há fichas disponíveis
- **THEN** o card mostra a quantidade restante como valor principal e informa a capacidade total
- **AND** a barra representa a proporção restante sobre a capacidade

#### Scenario: Todas as fichas do dia foram vendidas
- **WHEN** a contagem diária alcança a capacidade
- **THEN** o card mostra zero fichas restantes e a barra indica que não há disponibilidade

### Requirement: Navbar pública em ordem de leitura
O conjunto de links da navbar pública SHALL conter somente Notícias, Cardápio, Oficinas ou Cursos e Localização, na ordem em que essas seções aparecem na página. A navbar SHALL omitir os links de Fichas e Orientações. Quando houver rolagem horizontal, selecionar qualquer link SHALL centralizá-lo na faixa, mostrando os links vizinhos à esquerda e à direita conforme o espaço disponível.

#### Scenario: Navbar pública apresenta apenas as seções selecionadas
- **WHEN** a navbar pública é exibida
- **THEN** apresenta Notícias, Cardápio, Oficinas ou Cursos e Localização, nessa ordem
- **AND** não apresenta links para Fichas ou Orientações

#### Scenario: Selecionar um link em qualquer direção na faixa horizontal
- **WHEN** a pessoa seleciona um link em uma navbar com rolagem horizontal
- **THEN** a faixa se desloca para centralizar o destino selecionado
- **AND** mostra os links vizinhos dos dois lados conforme a largura disponível
