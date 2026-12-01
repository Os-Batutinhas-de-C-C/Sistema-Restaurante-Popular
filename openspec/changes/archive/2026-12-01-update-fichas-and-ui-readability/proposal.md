# Proposal

## Why

A página principal mostra quantas fichas foram entregues e a capacidade total, em vez de destacar quantas ainda estão disponíveis. No caixa, a contagem só pode ser atualizada ficha por ficha, e alguns controles da interface têm texto pequeno ou ícone com fundo escuro, dificultando sua leitura.

## What Changes

- Exibir na página principal a quantidade de fichas restantes no dia, mantendo estados de carregamento e erro.
- Permitir que o caixa informe em lote o total de fichas já vendidas no dia e envie esse valor ao backend, com validação e retorno do estado atualizado.
- Aumentar a legibilidade dos botões de contato/localização e do rótulo “Selecione o período”; apresentar o botão do calendário com fundo branco e ícone legível.
- Preservar a capacidade diária, as regras de dias úteis e a atualização compartilhada da contagem entre as telas.

## Capabilities

### New Capabilities

- `fichas-diarias`: consulta pública das fichas restantes e registro da contagem diária em lote pelo Caixa.

### Modified Capabilities

- `frontend-accessibility`: melhorar a legibilidade de controles de navegação e de seleção de período no portal.

## Impact

- Frontend: `FichasHoje`, painel do Caixa, serviço/hook de fichas, seletor de intervalo de datas e componente de localização da página principal.
- Backend: contrato HTTP, autorização do papel Caixa, validação e persistência da contagem diária em lote.
- Não são necessárias novas dependências.

