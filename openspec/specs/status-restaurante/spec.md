# status-restaurante Specification

## Purpose
Permite que o restaurante publique seu estado de funcionamento e que a Nutricionista defina manualmente esse estado quando a operação divergir do horário automático.

## Requirements

### Requirement: Consulta do estado efetivo do restaurante
O sistema SHALL disponibilizar publicamente o estado efetivo aberto/fechado do restaurante. Antes de qualquer definição manual, o estado efetivo SHALL seguir a regra vigente de dias úteis entre 10h30 e 13h30 no fuso `America/Fortaleza`.

#### Scenario: Estado automático
- **WHEN** não existe definição manual vigente e o público consulta o estado do restaurante
- **THEN** o sistema informa aberto somente em dias úteis entre 10h30 (inclusive) e 13h30 (exclusive), no horário de Fortaleza
- **AND** informa que a origem do estado é automática

#### Scenario: Estado manual vigente
- **WHEN** existe uma definição manual e o público consulta o estado do restaurante
- **THEN** o sistema informa o estado definido manualmente e sua origem manual, independentemente do horário automático

### Requirement: Alteração manual do estado pela Nutricionista
O sistema SHALL permitir que uma Nutricionista autenticada defina o estado aberto ou fechado do restaurante, mantendo essa definição até uma nova alteração manual.

#### Scenario: Confirmar alteração manual
- **WHEN** a Nutricionista escolhe alterar o estado e confirma a ação no diálogo de confirmação
- **THEN** o sistema persiste o novo estado e as consultas seguintes, públicas e administrativas, refletem o valor confirmado

#### Scenario: Cancelar alteração manual
- **WHEN** a Nutricionista abre a confirmação de alteração e cancela
- **THEN** o estado persistido e o estado apresentado publicamente permanecem inalterados

#### Scenario: Acesso sem autorização
- **WHEN** uma pessoa sem sessão Nutricionista autorizada tenta alterar o estado manual
- **THEN** o sistema rejeita a alteração sem modificar o estado vigente
