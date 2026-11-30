# Tasks

## 1. Compatibilidade e runtime

- [x] 1.1 Inventariar as versões estáveis atuais, requisitos de Node.js e peer dependencies dos pacotes frontend; verificar que a matriz de versões escolhida cobre todas as dependências diretas sem conflitos.
- [x] 1.2 Definir a faixa `engines.node` e alinhar o Dockerfile do devcontainer à LTS compatível; verificar a versão do runtime e que `npm ci` instala o estado atualizado de forma limpa.

## 2. Stack principal do frontend

- [x] 2.1 Atualizar Next.js, React/React DOM e os pacotes MUI relacionados em `package.json` e `package-lock.json`, aplicando as migrações necessárias; verificar `npm ci`, `npm run lint`, `npm test` e `npm run build` com `BACKEND_API_BASE_URL` configurado.

## 3. Bibliotecas e ferramentas restantes

- [x] 3.1 Atualizar as demais dependências de produção e desenvolvimento para versões estáveis compatíveis, manter Jest/ESLint e scripts existentes, e sincronizar o lockfile; verificar `npm ci`, `npm run lint`, `npm test`, `npm run build` e revisar `npm audit` e avisos de peer dependencies.
- [x] 3.2 Executar o teste sistêmico frontend existente em ambiente com backend disponível e registrar qualquer limitação ambiental; verificar que `npm run test:system` conclui sem regressões.
