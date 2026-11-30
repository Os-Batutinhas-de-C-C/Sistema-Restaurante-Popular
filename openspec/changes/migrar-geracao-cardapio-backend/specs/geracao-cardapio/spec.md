# Spec Delta

## Purpose

Permite que a Nutricionista obtenha sugestões semanais e diárias de cardápios com base no histórico salvo, aplicando as regras de elegibilidade no servidor e preservando o controle de edição e gravação.

## ADDED Requirements

### Requirement: Gerar e salvar uma semana de cardápios
O sistema SHALL selecionar no backend cinco refeições completas e distintas do histórico e gravá-las nos dias úteis da semana solicitada em uma única operação. Para serem completas, refeições devem ter preenchidos os oito campos de composição e calorias; composições são distintas após aparar espaços e ignorar diferenças de caixa, sem usar calorias na comparação.

#### Scenario: Geração semanal com histórico suficiente
- **WHEN** uma Nutricionista solicita gerar uma semana válida e existem pelo menos cinco refeições completas com composições distintas
- **THEN** o sistema escolhe cinco refeições sem repetir uma composição na semana
- **AND** grava as cinco posições para a semana solicitada e retorna a semana salva

#### Scenario: Histórico insuficiente para gerar a semana
- **WHEN** uma Nutricionista solicita gerar uma semana e existem menos de cinco refeições completas com composições distintas
- **THEN** o sistema informa que não há sugestões suficientes
- **AND** não cria nem altera a semana solicitada

#### Scenario: Falha durante a gravação semanal
- **WHEN** a gravação de uma semana gerada falha
- **THEN** nenhuma parte da semana gerada fica persistida
- **AND** o sistema retorna um erro que permite ao cliente informar a falha

### Requirement: Sugerir uma refeição para um dia
O sistema SHALL fornecer uma refeição completa do histórico que ainda não esteja usada nos outros dias da semana selecionada, sem gravá-la até que a Nutricionista salve o cardápio.

#### Scenario: Há uma sugestão elegível para o dia
- **WHEN** uma Nutricionista solicita uma sugestão para um dia útil e há ao menos uma refeição completa não usada nos outros dias da semana
- **THEN** o sistema retorna uma dessas refeições como sugestão sem alterar os dados salvos

#### Scenario: Gerar novamente a sugestão diária
- **WHEN** a Nutricionista solicita outra sugestão e existe uma opção elegível diferente da sugestão anterior
- **THEN** o sistema retorna uma opção diferente sem alterar os dados salvos

#### Scenario: Não há sugestão diária elegível
- **WHEN** a Nutricionista solicita uma sugestão e todas as refeições completas do histórico já estão usadas nos outros dias da semana ou não há histórico completo
- **THEN** o sistema informa que não há sugestões elegíveis
- **AND** não altera o dia selecionado nem qualquer cardápio salvo

#### Scenario: Salvar ou editar uma sugestão
- **WHEN** a Nutricionista edita uma sugestão e confirma o salvamento pelo fluxo existente
- **THEN** o sistema salva somente os valores confirmados para o dia selecionado
- **AND** os outros dias da semana permanecem inalterados
