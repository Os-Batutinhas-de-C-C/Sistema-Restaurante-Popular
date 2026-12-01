# fichas-diarias Specification

## Purpose
Define como o sistema informa a disponibilidade diária de fichas e como o Caixa registra a quantidade total vendida em lote, mantendo a contagem consistente entre o portal público e a operação do restaurante.

## Requirements

### Requirement: Consultar fichas restantes no portal
O portal SHALL destacar a quantidade de fichas restantes no dia, calculada pela capacidade diária menos a quantidade já entregue, sem apresentar a contagem entregue e a capacidade como o indicador principal.

#### Scenario: Há fichas disponíveis
- **WHEN** uma pessoa consulta a página principal em um dia útil e a contagem está disponível
- **THEN** o indicador apresenta a quantidade de fichas restantes naquele dia

#### Scenario: Capacidade diária esgotada
- **WHEN** a quantidade entregue alcança a capacidade diária
- **THEN** o indicador apresenta zero fichas restantes

#### Scenario: Contagem indisponível
- **WHEN** a consulta falha ou ainda está carregando
- **THEN** o portal apresenta os estados correspondentes sem mostrar uma quantidade restante incorreta

### Requirement: Registrar total de fichas vendidas em lote
O sistema SHALL permitir que uma pessoa autenticada no papel Caixa envie o total já vendido no dia como uma contagem absoluta, validada e persistida para a data atual.

#### Scenario: Registro em lote válido
- **WHEN** o Caixa envia um número inteiro entre zero e a capacidade diária em um dia útil
- **THEN** o sistema grava esse total para a data atual e retorna a contagem diária atualizada

#### Scenario: Quantidade inválida
- **WHEN** o Caixa envia um valor não inteiro, negativo ou maior que a capacidade diária
- **THEN** o sistema rejeita a alteração e informa que a quantidade precisa estar dentro do limite diário

#### Scenario: Operação em dia sem atendimento
- **WHEN** o Caixa tenta registrar uma contagem em lote em sábado ou domingo
- **THEN** o sistema rejeita a alteração e preserva a contagem existente

#### Scenario: Acesso sem papel de Caixa
- **WHEN** uma pessoa sem sessão válida ou sem o papel Caixa tenta registrar a contagem em lote
- **THEN** o sistema rejeita a requisição sem alterar a contagem

#### Scenario: Atualização propagada às telas
- **WHEN** uma contagem em lote é persistida
- **THEN** as telas que consultam as fichas recebem a contagem atualizada e exibem o número restante correspondente
