# Proposal

## Why

O painel da Nutricionista já apresenta a ação “Gerar Cardápio”, mas ela não executa nenhuma operação. O backend persiste refeições e semanas, porém não possui uma seleção automática de refeições nem dados suficientes para iniciar um catálogo de sugestões.

## What Changes

- Gerar, por uma operação protegida da API, um cardápio completo de segunda a sexta para a semana escolhida, usando cinco refeições distintas do catálogo disponível.
- Substituir os cinco slots daquela semana sem alterar desperdício nem fichas vendidas; criar a semana quando ainda não existir.
- Inicializar sugestões de refeições de forma idempotente quando o catálogo não tiver opções suficientes para montar uma semana completa.
- Remover o botão da tela de gerenciamento diário e disponibilizar “Gerar Cardápio” no painel `/painel-nutricionista-cardapio`, ao lado de “ANTERIOR”.
- Gerar para a semana atualmente selecionada no painel e apresentar estados de carregamento, sucesso e erro.

## Capabilities

### New Capabilities

### Modified Capabilities

- `cardapio-semanal`: geração automática semanal, catálogo mínimo de sugestões e persistência da substituição.

## Impact

- Backend Spring Boot: serviço de geração, rota protegida para Nutricionista e inicialização idempotente de refeições sugeridas.
- Frontend Next.js: chamada da operação no painel semanal, remoção do controle da tela de gerenciamento diário e atualização da lista; sem nova tela.
- Persistência existente de semanas e refeições; não requer nova dependência nem alteração de schema prevista.
