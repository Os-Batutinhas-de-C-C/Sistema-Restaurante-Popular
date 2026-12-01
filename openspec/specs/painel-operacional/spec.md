# painel-operacional Specification

## Purpose
Define uma apresentação consistente dos dados de fichas e dos controles operacionais nos painéis de Caixa e Nutricionista, com leitura clara em telas pequenas e acessibilidade por teclado.

## Requirements

### Requirement: Indicador de fichas sem percentual textual
Os painéis de Caixa, Nutricionista e Gestor SHALL exibir fichas entregues e capacidade junto a uma barra de progresso, sem texto de percentual.

#### Scenario: Indicador de fichas disponível
- **WHEN** um painel carrega a contagem de fichas do dia
- **THEN** exibe entregues/capacidade e a barra de progresso correspondente
- **AND** não exibe o percentual calculado em texto

#### Scenario: Indicador indisponível
- **WHEN** a consulta da contagem falha
- **THEN** o painel comunica que a contagem está indisponível sem apresentar um percentual desatualizado

### Requirement: Atualização e registro de fichas no Caixa
O painel do Caixa SHALL apresentar o controle de atualização no mesmo padrão visual e com a mesma informação de horário usados pela Nutricionista. O campo para registrar fichas SHALL ter legenda inequívoca, fundo branco e tipografia compatível com a hierarquia visual da Nutricionista.

#### Scenario: Atualizar contagem
- **WHEN** o Caixa aciona a atualização manual
- **THEN** o painel solicita novamente os dados e apresenta o horário da última atualização no padrão visual compartilhado

#### Scenario: Informar fichas vendidas
- **WHEN** o Caixa visualiza o campo de registro de fichas
- **THEN** o campo identifica claramente que deve receber o total de fichas vendidas no dia e tem fundo branco e texto legível

### Requirement: Edição do desperdício diário pela Nutricionista
O painel da Nutricionista SHALL oferecer junto ao indicador de desperdício do dia um botão acessível com ícone de lápis que abre o fluxo existente de edição do desperdício.

#### Scenario: Abrir edição do desperdício
- **WHEN** a Nutricionista aciona o botão de edição ao lado do desperdício do dia
- **THEN** o sistema abre o diálogo de registro do desperdício para o dia correspondente

#### Scenario: Acesso por teclado
- **WHEN** a Nutricionista navega pelos controles do indicador usando teclado
- **THEN** o botão de edição recebe foco visível e tem nome acessível que informa sua finalidade

### Requirement: Ações operacionais da Nutricionista
O painel da Nutricionista SHALL substituir a área de ações rápidas por um controle para alterar manualmente o estado aberto ou fechado, sujeito a confirmação.

#### Scenario: Exibir controle de estado
- **WHEN** a Nutricionista abre seu painel
- **THEN** encontra um único controle para alterar o estado atual do restaurante, apresentado com o diálogo de confirmação no padrão visual do projeto
- **AND** os botões de notícias e estoque da área de ações rápidas não são exibidos
- **AND** o botão de desperdício com ícone de calendário das ações rápidas não é exibido; a edição do desperdício é feita pelo lápis junto ao indicador

#### Scenario: Cancelar a confirmação
- **WHEN** a Nutricionista cancela o diálogo de confirmação
- **THEN** o estado do restaurante não é alterado

### Requirement: Campo de impacto junto ao controle de status
Na área operacional da tela inicial da Nutricionista, o sistema SHALL apresentar um campo para informar o total acumulado de refeições servidas junto ao controle de status do restaurante.

#### Scenario: Exibir edição do impacto
- **WHEN** a Nutricionista abre a tela inicial do painel
- **THEN** encontra o campo de impacto na mesma área que contém o controle de status
- **AND** o campo mostra o total atualmente salvo e oferece uma ação para salvar um novo total

### Requirement: Alinhamento dos controles de status e impacto
O cartão que contém Status do Restaurante e Nosso Impacto SHALL alinhar os dois blocos em uma grade de duas colunas em telas largas, com cada bloco alinhado ao início de sua coluna. Em telas estreitas, os blocos SHALL ficar empilhados e alinhados à mesma margem, sem recuo horizontal indevido.

#### Scenario: Tela larga
- **WHEN** o painel é exibido em tela larga
- **THEN** Status do Restaurante e Nosso Impacto aparecem lado a lado, alinhados às respectivas colunas
- **AND** o divisor visual fica entre os blocos

#### Scenario: Tela estreita
- **WHEN** o painel é exibido em tela estreita
- **THEN** Nosso Impacto aparece abaixo do status, com o título e os controles alinhados à mesma margem esquerda do bloco superior

### Requirement: Detalhamento de desperdício responsivo
A tela de relatórios da Nutricionista SHALL apresentar os registros diários de fichas e desperdício em tabela MUI em telas largas e em cards por dia em telas móveis e intermediárias, seguindo o padrão responsivo da tela de Notícias.

#### Scenario: Tela larga
- **WHEN** a Nutricionista consulta relatórios em largura de 900 px ou maior
- **THEN** cada dia aparece como uma linha da tabela com refeição, fichas, desperdício e ação de edição

#### Scenario: Tela móvel ou intermediária
- **WHEN** a Nutricionista consulta relatórios em largura menor que 900 px
- **THEN** cada dia aparece como card com refeição, fichas, desperdício e ação de edição
- **AND** os itens não causam rolagem horizontal e o botão de edição mantém área de toque acessível

### Requirement: Tamanho padronizado das ações de ícone
Os botões de edição dos Relatórios SHALL usar o mesmo tamanho dos botões de editar e visualizar da lista de Cardápios: alvo clicável de 44 px e ícone de 24 px em desktop e dispositivos móveis.

#### Scenario: Ação de edição nos Relatórios
- **WHEN** a Nutricionista visualiza uma ação de edição no detalhamento de relatórios
- **THEN** o botão tem alvo de 44 px e o ícone tem 24 px, igual aos ícones de ação do Cardápio
