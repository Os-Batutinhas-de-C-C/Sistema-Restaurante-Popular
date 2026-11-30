# Design

## Context

See `proposal.md` for motivation and scope. O frontend concentra suas dependências em `frontend/package.json` e `frontend/package-lock.json`; usa Next.js App Router, React, MUI, ESLint e Jest. O devcontainer atualmente usa `node:20`. Os scripts existentes cobrem desenvolvimento, build, lint, testes Jest e teste sistêmico. O build exige `BACKEND_API_BASE_URL` válido.

## Goals / Non-Goals

**Goals:**
- Levar dependências diretas e a árvore travada a versões estáveis atuais que sejam compatíveis entre si e com o código existente.
- Deixar explícitos os requisitos de Node.js e manter o devcontainer alinhado a eles.
- Preservar os comandos e funcionalidades já oferecidos pelo frontend.

**Non-Goals:**
- Reestruturar a aplicação, trocar ferramentas ou adicionar bibliotecas sem necessidade causada por incompatibilidade.
- Alterar comportamento funcional ou atualizar dependências do backend ou da raiz do repositório.

## Decisions

1. **Atualizar com base em compatibilidade verificada no momento da implementação.** Inventariar versões estáveis atuais, requisitos de Node.js e peer dependencies nos metadados oficiais de cada pacote. Atualizar grupos relacionados em conjunto (por exemplo, Next/React e pacotes MUI/X) para evitar combinações incompatíveis. ESLint 10 é o release atual, mas os plugins ESLint usados pelo projeto ainda declaram suporte até ESLint 9; manter ESLint 9 até que esses peers aceitem ESLint 10. Babel 8 conflita com presets transitivos que ainda exigem Babel 7; manter o último Babel 7 até que o ecossistema direto suporte a versão 8 sem peers inválidos. Não adotar versões alpha, beta, RC ou canary.

   Alternativa considerada: aplicar somente atualizações dentro das faixas semver atuais. Isso deixaria majors disponíveis por atualizar e não atende ao objetivo de manter toda a stack atual.

2. **Manter npm e o lockfile como fonte reproduzível da instalação.** Atualizar manifest e lockfile de modo coerente e validar a árvore com `npm ci` em uma instalação limpa. Não migrar para pnpm/yarn nem instalar ferramentas adicionais no projeto.

   Alternativa considerada: remover ou regenerar o lockfile de outro modo. Isso reduz a reprodutibilidade ou muda o fluxo já adotado.

3. **Alinhar runtime ao requisito mais alto da stack escolhida.** Definir em `package.json` uma faixa `engines.node` compatível com a versão LTS suportada exigida pelas dependências e usar essa versão no Dockerfile do devcontainer. Node 24 LTS satisfaz os metadados atuais do Babel 8 (Node 24.11 ou superior) e mantém uma linha LTS madura para o ambiente; o requisito declarado deve permitir outras LTS suportadas quando compatíveis.

   Alternativa considerada: manter Node 20 sem declarar engines. Isso pode tornar a instalação ou comandos indisponíveis quando pacotes atualizados exigirem uma versão mais nova.

4. **Resolver regressões junto da dependência que as introduz.** Se uma atualização exigir migração de APIs, ajustar configuração, código e testes do frontend dentro do mesmo grupo. Preservar ESLint/Jest e os scripts atuais; só alterar esses instrumentos se a versão escolhida exigir uma mudança, registrando a justificativa.

5. **Declarar política seletiva para lifecycle scripts do npm.** Aprovar o postinstall de `unrs-resolver`, que prepara o binding nativo usado pelo toolchain, e negar os scripts de `@parcel/watcher` e `core-js`, que são desnecessários para este projeto (build-from-source opcional e banner de contribuição). Isso mantém instalações com npm 11 reproduzíveis sem permitir scripts de todos os pacotes.

## Risks / Trade-offs

- [Uma atualização major pode exigir mudanças em APIs ou configurações e causar regressões.] → Atualizar grupos compatíveis, tratar avisos de migração e executar lint, testes existentes e build antes de concluir.
- [A árvore transitiva pode incluir avisos de segurança ou peer dependency que não tenham correção direta.] → Revisar `npm audit` e os avisos de instalação; corrigir dependências alcançáveis sem aplicar mudanças automáticas indiscriminadas, documentando limitações remanescentes.
- [A versão LTS de Node escolhida pode não estar disponível em todos os ambientes locais.] → Declarar o requisito no manifest e manter a mesma versão no devcontainer para que a incompatibilidade seja detectada cedo.
- [A auditoria atual ainda identifica vulnerabilidades moderadas na árvore do Jest/glob.] → Aplicar correções transitivas compatíveis; manter o toolchain mais novo compatível e registrar o restante, pois a correção sugerida por `npm audit fix --force` exige downgrade/alteração incompatível.

## Migration Plan

1. Conferir versões e requisitos da stack; definir runtime suportado.
2. Atualizar grupos de dependências, manifest, lockfile e runtime do devcontainer; adaptar configurações/código conforme necessário.
3. Recriar a instalação com `npm ci` e executar `npm run lint`, `npm test -- --runInBand` e `npm run build` com `BACKEND_API_BASE_URL` configurado. Executar o teste sistêmico existente quando o ambiente requerido estiver disponível.
4. Se a atualização não puder ser estabilizada, reverter em conjunto o manifest, lockfile, ajustes de código/configuração e versão do devcontainer.
