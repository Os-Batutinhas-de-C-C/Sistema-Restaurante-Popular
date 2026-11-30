# Proposal

## Why

A seleção de combinações semanais ainda acontece no navegador, que carrega e processa todo o histórico antes de salvar, deixando regras de negócio dependentes do cliente. Centralizar essa decisão no backend torna a geração e a validação consistentes e permite oferecer a mesma sugestão para uma refeição diária.

## What Changes

- Transferir para o backend a seleção, deduplicação, validação e gravação das cinco refeições de uma semana, mantendo a operação atômica e preservando a semana salva quando não houver combinações suficientes.
- Oferecer ao editor diário uma sugestão individual baseada no histórico e nas refeições já usadas na semana; gerar novamente deve retornar uma opção elegível diferente da sugestão anterior quando houver alternativa.
- Manter no frontend a escolha da semana/dia, os estados de carregamento e erro, a edição manual, a confirmação visual e a renderização dos dados retornados pela API.
- Remover do frontend a leitura do histórico e as regras de sorteio usadas para gerar sugestões; manter a consulta usada pela interface para exibir e filtrar o histórico que a Nutricionista seleciona manualmente.

## Capabilities

### New Capabilities

- `geracao-cardapio`: gerar combinações semanais e sugestões diárias no backend, respeitando o histórico elegível, a distinção entre refeições e as refeições já usadas na semana.

### Modified Capabilities

Nenhuma. O inventário de especificações principais não contém uma capability de geração de cardápios; esta proposta cria uma capability coesa para os comportamentos semanal e diário.

## Impact

- Backend: novo fluxo de geração integrado ao serviço e às APIs de cardápios/semanas, com regras de autorização para Nutricionista, transação na gravação semanal e respostas de erro explícitas para histórico insuficiente.
- Frontend: tela de geração semanal, serviço de gerenciamento de cardápios e editor diário passam a solicitar as sugestões à API; apresentação, edição e navegação permanecem no cliente.
- Persistência: geração semanal continua gravando na semana selecionada; sugestão diária não grava até a Nutricionista confirmar pelo salvamento existente.
- Compatibilidade: operações existentes de leitura, edição manual e seleção/cópia explícita do histórico permanecem disponíveis.
