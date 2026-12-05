# Design — Testes unitários e sistêmicos do frontend

## Organização

- `frontend/jest.config.mjs`: ambiente, descoberta de testes, transformação Babel e mapeamento de CSS/alias.
- `frontend/babel.config.cjs`: transformação de JavaScript/JSX para o Jest.
- `frontend/test/setup.js`: extensões de asserção do Testing Library.
- `frontend/test/services/`: regras puras e conversões de serviços.
- `frontend/test/components/`: comportamento renderizado dos componentes corrigidos.

## Estratégia de teste

Os serviços são testados com entradas determinísticas e sem rede. Os componentes são renderizados com `@testing-library/react`, verificando o texto visível, papéis acessíveis e atributos relevantes, evitando acoplamento a detalhes internos de implementação. No card público, verificar o total restante, capacidade e barra proporcional; nos painéis operacionais, verificar entregues/capacidade. Nenhum indicador exige ou exibe texto percentual.

## Relatório

`npm test` fornece a execução rápida. `npm run test:coverage` gera o relatório em `frontend/coverage/`, que não deve ser versionado. O resultado deve ser transcrito no change log com data e quantidade de suites/casos.

## Etapa Selenium

O navegador real roda em modo headless. O executor descobre as páginas do App Router e exige um cenário correspondente para cada rota. O frontend usa o próprio proxy HTTP, com uma API local de dados fictícios no lugar do Spring. As alterações são guardadas em memória durante o cenário e descartadas antes do próximo. As verificações consultam elementos renderizados, as requisições relevantes e os arquivos baixados.
