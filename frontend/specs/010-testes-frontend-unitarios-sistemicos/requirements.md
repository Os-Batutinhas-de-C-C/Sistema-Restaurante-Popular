# Requisitos — Testes unitários e sistêmicos do frontend

## Objetivo

Estabelecer uma estratégia de verificação do frontend com Jest para testes unitários e de componentes, registrar evidências das correções de fichas e cardápios e preparar a etapa posterior de testes sistêmicos automatizados com Selenium.

## Escopo da etapa 1 — Jest

### RF001 — Ferramenta e execução

O frontend deve usar Jest como ferramenta de testes unitários, com ambiente `jsdom` para componentes React e comandos npm reproduzíveis:

- `npm test`
- `npm run test:coverage`
- `npm run test:watch`

### RF002 — Serviços de fichas

Os testes devem verificar dias úteis, cálculo de percentual, limite de 100% e rejeição de contagens inconsistentes.

### RF003 — Serviços de cardápio

Os testes devem verificar a seleção da semana e a criação dos cinco dias pendentes quando não há registro para a semana selecionada, preservando registros existentes.

### RF004 — Componentes corrigidos

Os testes devem comprovar que:

  - o card público de fichas mostra a quantidade restante e a capacidade total, com barra proporcional, sem usar as fichas vendidas como valor principal;
  - o resumo da Nutricionista exibe entregues/capacidade e barra, sem texto percentual;
- o resumo não exibe “Restam” nem o campo textual separado de capacidade;
- a lista de Cardápios exibe cinco pendências sem o botão adicional removido.

### RF005 — Relatório e evidência

A execução deve registrar suites, casos aprovados, falhas e cobertura gerada pelo Jest. Falhas encontradas devem ser corrigidas ou registradas antes de considerar a etapa concluída.

## Escopo da etapa 2 — Selenium

O Selenium deve manter um cenário para cada página do App Router, incluindo redirecionamentos e rotas dinâmicas. Os cenários devem exercitar ações da interface e verificar os resultados visíveis, inclusive nas operações que alteram dados.

## Execução sistêmica

O inventário de páginas e os fluxos verificados estão na [matriz de cobertura](../../test/system/coverage.md). O executor inicia o frontend e uma API HTTP local com dados fictícios recriados por cenário. Requer dependências do frontend, Google Chrome e um ChromeDriver compatível.

Executar com `npm run test:system`. O relatório e screenshots são gerados em
`frontend/test-reports/selenium/` e permanecem ignorados pelo Git.

## Restrições

- Manter os testes dentro de `frontend/test/`.
- Não usar chamadas reais ao PostgreSQL nos testes unitários.
- Isolar chamadas HTTP com mocks quando o componente exigir serviços externos.
- Preservar os contratos e o comportamento de produção.
