# Proposal

## Why

O painel da Nutricionista já apresenta a ação “Gerar Cardápio”. A geração deve reaproveitar composições dos cardápios históricos do próprio sistema, sem buscar refeições em serviços externos ou usar geração por IA. Quando o histórico local não tiver opções suficientes, o próprio histórico precisa ser preenchido com sugestões iniciais.

## What Changes

- Gerar um cardápio completo de segunda a sexta para a semana escolhida, usando cinco refeições distintas associadas a semanas históricas anteriores no banco local.
- Substituir os cinco slots daquela semana sem alterar desperdício nem fichas vendidas; criar a semana quando ainda não existir.
- Quando o histórico não tiver cinco refeições distintas, inserir uma semana histórica de sugestões no banco local de forma idempotente; não deixar sugestões avulsas fora do histórico.
- Não consultar APIs externas, serviços de recomendação ou IA para obter ou compor refeições. A rota interna protegida apenas recebe o comando e persiste a geração usando o histórico local.
- Remover o botão da tela de gerenciamento diário e disponibilizar “Gerar Cardápio” no painel `/painel-nutricionista-cardapio`, ao lado de “ANTERIOR”.
- Gerar para a semana atualmente selecionada no painel e apresentar estados de carregamento, sucesso e erro.

## Capabilities

### New Capabilities

### Modified Capabilities

- `cardapio-semanal`: geração automática usando histórico local e preenchimento idempotente de histórico insuficiente.

## Impact

- Backend Spring Boot: serviço de geração baseado em semanas históricas persistidas e inicialização idempotente de uma semana histórica de sugestões.
- Frontend Next.js: botão no painel semanal envia o comando à rota interna e atualiza a lista; não carrega refeições de uma fonte externa nem adiciona integração de dados.
- Persistência existente de semanas e refeições; não requer nova dependência nem alteração de schema prevista.
