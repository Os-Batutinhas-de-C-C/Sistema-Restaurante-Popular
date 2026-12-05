# Frontend — configuração e execução

O frontend fica em `frontend/` e usa JavaScript, Next.js 16.4.6 com App Router e React 19.2.8. A interface usa Material UI 9, Emotion, MUI X Charts, DayPicker, Material Icons e Lucide. O PDF de frequência é gerado no navegador com jsPDF e AutoTable. As versões exatas estão no [lockfile](./frontend/package-lock.json).

## Instalar e executar

Para instalar e rodar também o Selenium na linha Node.js 24, use Node.js 24.22.1 ou uma versão posterior da linha 24, conforme a exigência do Selenium WebDriver fixado no lockfile.

No PowerShell, a partir da raiz do repositório:

```powershell
Set-Location .\frontend
if (-not (Test-Path .env.local)) { Copy-Item .env.local.example .env.local }
npm.cmd ci --legacy-peer-deps
npm.cmd run dev
```

No Linux ou macOS:

```bash
cd frontend
test -f .env.local || cp .env.local.example .env.local
npm ci --legacy-peer-deps
npm run dev
```

O modelo [`.env.local.example`](./frontend/.env.local.example) aponta para `http://localhost:8080`. A cópia `.env.local` é ignorada pelo Git. A opção `--legacy-peer-deps` usa a resolução de dependências empregada na instalação local, que tem conflitos de dependências pares entre Babel e plugins transitivos de teste.

Aguarde `Ready` e abra `http://localhost:3000/` para o portal ou `http://localhost:3000/login` para entrar nos painéis. Use `Ctrl+C` para encerrar. Para dados reais, inicie também o [backend](./backend.md) com PostgreSQL configurado.

## Next.js, Turbopack e proxy

`npm run dev` executa [`scripts/dev.mjs`](./frontend/scripts/dev.mjs). O script seleciona o Next local, fixa o diretório de execução em `frontend`, remove `NEXT_PRIVATE_DEV_DIR` do ambiente e inicia `next dev . --turbopack`. [`next.config.mjs`](./frontend/next.config.mjs) fixa em `frontend` as raízes de resolução do Turbopack e de rastreamento de arquivos, evitando inferência a partir dos dois lockfiles. O Next compila as páginas sob demanda na primeira visita. O Babel usa `next/babel` na aplicação e os presets de JavaScript e React nos testes.

As chamadas do navegador passam por `/api` na mesma origem. [`src/proxy.js`](./frontend/src/proxy.js) valida a origem das solicitações ao proxy. O Next reescreve `/api/:path*` para `BACKEND_API_BASE_URL`, preservando a autenticação `Bearer`. Configure a variável com uma origem como `http://localhost:8080`, sem caminho, barra final, query, fragmento ou credenciais. Em desenvolvimento, essa origem local também é o padrão. Defina a variável explicitamente para `npm run build` e `npm start`.

## Rotas e funcionalidades

| Rota | Acesso e fluxo |
| --- | --- |
| `/` | Redireciona para `/mainPage`. |
| `/mainPage` | Portal público com fichas restantes, situação e impacto do restaurante, avisos, cardápio por dia, orientações, localização e acessibilidade. Também permite consultar oficinas e fazer ou cancelar inscrições. |
| `/painelCliente` | Formulário público Fale Conosco. |
| `/login` | Autenticação e redirecionamento por perfil. O formulário de recuperação informa que o envio ainda está indisponível. |
| `/painel-caixa` | Consulta, atualização e registro em lote do total de fichas vendidas no dia. |
| `/painel-nutricionista` | Painel operacional com fichas, cardápio do dia, desperdício, situação do restaurante e total acumulado de refeições. |
| `/painel-nutricionista-cardapio` | Consulta por semana, prévia de refeições, indicadores e geração do cardápio da semana selecionada com base no histórico do backend. |
| `/painel-nutricionista-cardapio/gerenciar/[data]` | Edição do cardápio por dia e cópia de refeições do histórico. |
| `/painel-nutricionista-estoque` | Busca, cadastro, edição e exclusão de insumos. |
| `/painel-nutricionista-mensagens` | Nutricionista e Caixa consultam, filtram e excluem mensagens. |
| `/painel-nutricionista-noticias` | A Nutricionista consulta, filtra, publica e remove avisos. |
| `/painel-nutricionista-relatorio` | Redireciona para a rota de relatórios no plural. |
| `/painel-nutricionista-relatorios` | Filtro, gráficos, edição de fichas e desperdício, exportação CSV e impressão para PDF. O frontend admite Gestor, mas a API de semanas só autoriza Nutricionista. |
| `/painel-gestor` | Painel do Gestor com fichas, desperdício, programação e acesso ao gerenciamento de oficinas. |
| `/painel-gestor/oficinas-ou-cursos` | Lista e filtro de eventos, consulta e cancelamento de inscrições e remoção de eventos. |
| `/painel-gestor/oficinas-ou-cursos/novo` | Criação e publicação de evento. |
| `/painel-gestor/oficinas-ou-cursos/[id]/editar` | Edição e confirmação de reagendamento quando há inscrições em conflito. |
| `/painel-gestor/oficinas-ou-cursos/[id]/frequencia` | Busca de inscritos, marcação individual ou em lote, gravação de frequência e download em PDF. |
| `/meuPerfil` | Consulta e alteração de nome, e-mail ou senha da conta autenticada. |

A sessão fica na memória do navegador. Recarregar uma página protegida exige novo login. A autorização de dados e operações é aplicada pelo Spring. As contas locais são opcionais e configuradas no backend.

## Organização

- `src/app/` contém as rotas e os layouts do App Router.
- `src/components/` contém as telas e os componentes compartilhados.
- `src/services/` integra a API e mantém a sessão. `src/utils/` reúne funções auxiliares.
- `test/` contém os testes Jest e, em `test/system/`, a suíte Selenium.

## Testes e build

Execute dentro de `frontend/`. No Linux e no macOS, substitua `npm.cmd` por `npm`.

| Comando | Finalidade |
| --- | --- |
| `npm.cmd run lint` | Analisa o código com ESLint. |
| `npm.cmd test` | Executa os testes de serviços e componentes no Jest. |
| `npm.cmd run test:report` | Gera relatório de resultados e cobertura do Jest. |
| `npm.cmd run test:system` | Executa os cenários Selenium no Chrome headless. |
| `npm.cmd run build` e `npm.cmd start` | Criam e servem o build de produção com `BACKEND_API_BASE_URL` definido. |

Encerre outro `next dev` do mesmo checkout antes de rodar o Selenium. O executor inicia Next e uma API de teste em portas livres e recria os dados fictícios a cada cenário. Use Chrome instalado. O Selenium Manager procura ou baixa o driver, e `CHROMEDRIVER_PATH` permite indicar um ChromeDriver local. `SELENIUM_FILTER` seleciona cenários pelo nome. Relatórios, capturas e arquivos baixados ficam em `test-reports/`, ignorado pelo Git.

Em 04/12/2026, os 50 testes Jest e os 15 cenários Selenium passaram. O Selenium verificou as 19 rotas, incluindo o download do CSV de relatórios e do PDF de frequência. Veja a [matriz](./frontend/test/system/coverage.md) para os fluxos verificados e [SELENIUM.md](./SELENIUM.md) para as pendências de permissões, recuperação de senha e integração real.
