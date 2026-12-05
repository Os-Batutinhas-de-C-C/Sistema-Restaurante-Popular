# Backend: configuração e execução

## Estado atual e API

O backend usa Java 25, Spring Boot 4.1.1, Spring Web, Spring Security, Spring Data JPA e PostgreSQL. A autenticação é stateless por JWT HS256. Os perfis do sistema são `NUTRICIONISTA`, `GESTOR` e `CAIXA`; H2 é usado nos testes.

O frontend consome a API pelo proxy Next.js em `/api`. As regras em vigor estão em [SecurityConfig.java](./backend/src/main/java/com/batutinhas/restaurante_pop/config/SecurityConfig.java).

| Acesso | Operações |
| --- | --- |
| Público | Login, leitura de cardápio, notícias, fichas, status e impacto. Envio de mensagem anônima. Programação, inscrição, consulta e cancelamento de inscrições em oficinas ou cursos. |
| Caixa | Registro e atualização do total de fichas do dia, publicação de notícias e gestão de mensagens. |
| Nutricionista | Semanas, geração de cardápio, refeições, estoque, status, impacto e mensagens. Publicação e exclusão de notícias. |
| Gestor | Consulta de desperdício diário e administração de oficinas, inscrições e frequência. Também pode usar as operações públicas. |
| Qualquer perfil autenticado | Consulta e atualização da própria conta em `/api/usuarios/me`, incluindo troca de senha. |

A tela de Relatórios admite o Gestor no frontend, mas a API de semanas exige o perfil Nutricionista. A divergência está registrada em [SELENIUM.md](./SELENIUM.md).

## Pré-requisitos

- JDK 25 e Maven instalado. Use `mvn` em um clone novo. Os scripts do Maven Wrapper estão no repositório, mas `.mvn/wrapper/maven-wrapper.properties` é ignorado pelo Git e precisa existir na cópia local para usar `mvnw`.
- PostgreSQL instalado e em execução, com um usuário que possa criar/conectar ao banco `restaurante_popular`.
- Acesso ao repositório Maven na primeira execução para baixar as dependências.

Confira as ferramentas no terminal do backend:

```powershell
java -version
mvn.cmd -version
```

```bash
java -version
mvn -version
```

## Preparar o banco

Para uma instalação de desenvolvimento nova, crie um banco vazio no PostgreSQL:

```sql
CREATE DATABASE restaurante_popular;
```

Copie [application.properties.example](./backend/src/main/resources/application.properties.example) para `backend/src/main/resources/application.properties`. A cópia local é ignorada pelo Git e referencia as credenciais pelo ambiente. No terminal em que iniciará o servidor, defina as variáveis abaixo. Em Linux/macOS:

```bash
export SPRING_DATASOURCE_URL='jdbc:postgresql://localhost:5432/restaurante_popular'
export SPRING_DATASOURCE_USERNAME='seu_usuario_postgres'
export SPRING_DATASOURCE_PASSWORD='sua_senha_postgres'
export SPRING_JPA_HIBERNATE_DDL_AUTO='validate'
export JWT_SECRET_BASE64='chave-base64-com-pelo-menos-32-bytes'
```

No PowerShell, defina as mesmas variáveis com `$env:NOME = "valor"`. Leia usuário e senha do banco de forma interativa, em vez de deixar valores reais em comandos salvos ou arquivos versionados. `JWT_SECRET_BASE64` deve ser gerada com pelo menos 32 bytes aleatórios; não use o exemplo acima literalmente.

`validate` verifica o schema existente sem recriá-lo. Em um banco descartável de desenvolvimento, a estratégia local é iniciar uma vez com `SPRING_JPA_HIBERNATE_DDL_AUTO=update` e o perfil `local` desativado, conferir o schema resultante e voltar a `validate`. Em um banco existente, aplique apenas as migrações que correspondem ao estado atual do schema. Confira as tabelas, colunas, restrições e dados de inicialização antes de aplicar os scripts, pois alguns criam objetos que o Hibernate também pode ter criado. O repositório contém migrações incrementais e exige um schema de referência para instalações que precisam reproduzir todas as restrições do banco.

O JWT usa HS256. `JWT_SECRET_BASE64` deve decodificar para pelo menos 32 bytes e permanecer fora do repositório. O [README](./README.md#terminal-1--backend) mostra como gerar a chave no PowerShell. Para criar contas de desenvolvimento, ative `SPRING_PROFILES_ACTIVE=local` e configure e-mail e senha em pares para os perfis desejados. Use `BOOTSTRAP_NUTRICIONISTA_EMAIL`/`BOOTSTRAP_NUTRICIONISTA_PASSWORD`, `BOOTSTRAP_CAIXA_EMAIL`/`BOOTSTRAP_CAIXA_PASSWORD` e `BOOTSTRAP_GESTOR_EMAIL`/`BOOTSTRAP_GESTOR_PASSWORD`. Pares vazios são ignorados e contas existentes são preservadas. Use o perfil `local` somente em desenvolvimento.

Para migrar um banco existente, aplique uma única vez `backend/database/migrations/V20261102__integracao_frontend_backend.sql` usando um cliente PostgreSQL. O script adiciona salada, permite mensagens anônimas, amplia o texto de mensagem para 1000 caracteres, acrescenta posições aos registros semanais de desperdício/fichas na ordem física atual das linhas e normaliza as datas semanais para segunda-feira. Copia as associações antigas de refeição para os slots `0` a `4` pela ordem crescente de `refeicao_id`; a tabela antiga `semana_refeicoes` é mantida como legado. O solicitante aceitou que dias históricos de métricas e refeições possam ficar incorretos porque o schema antigo não registrava posições. A migração interrompe a execução se encontrar datas semanais ausentes, semanas antigas com mais de cinco refeições ou semanas que colidiriam ao normalizar para segunda-feira; resolva esses dados antes de executá-la.

Essa migração é incremental e pressupõe as tabelas JPA `refeicoes`, `mensagens`, `semanas`, `semana_desperdicios` e `semana_fichas`. A tabela `semana_refeicoes` é opcional. O ambiente local foi preparado com as tabelas JPA ao lado das tabelas legadas `refeicao`, `semana`, `usuario` e `mensagem_usuario`. A posição dos slots usa PostgreSQL `INTEGER`, correspondente ao campo Java `int`, e uma restrição limita os valores a `0–4`.

Os scripts em `database/` usam nomes de tabelas e colunas diferentes dos mapeamentos JPA atuais. Não os execute como esquema inicial deste backend sem antes alinhá-los às entidades.

**Disponibilidade das migrações.** Os scripts de integração e perfil em `backend/database/migrations/` existem nesta cópia local, mas são ignorados pelo Git. Para preparar outro banco existente, obtenha essas versões com a equipe. As migrações de oficinas, frequência e status/impacto estão versionadas em `backend/migrations/`. Aplique apenas as migrações pendentes no banco de destino.

Para atualizar o schema de Meu Perfil, use `backend/database/migrations/V20261103__perfil_usuario.sql`. A migração acrescenta `credenciais_autenticacao.versao_token BIGINT NOT NULL DEFAULT 0` e torna `usuarios.email_recuperacao` único, com distinção entre maiúsculas e minúsculas. A aplicação da migração é interrompida se houver e-mails exatamente duplicados.

Após atualizar esse código, reinicie o backend na sessão configurada e faça novo login. JWTs antigos sem `tokenVersion` são rejeitados, mesmo quando a chave de assinatura é mantida. Alterar e-mail/senha pelo próprio perfil incrementa a versão das credenciais e invalida todos os tokens anteriores; nome apenas mantém a sessão. A nova senha exige senha atual, confirmação, pelo menos seis caracteres Unicode e no máximo 72 bytes UTF-8. Tokens, senhas e hashes não devem ser registrados.

Para atualizar um banco existente sem as tabelas de Oficinas ou Cursos, aplique a migração versionada [V20261123__oficinas_ou_cursos.sql](./backend/migrations/V20261123__oficinas_ou_cursos.sql). Ela cria as tabelas de eventos e inscrições, a restrição de CPF único por evento e a chave estrangeira com exclusão em cascata. Execute da raiz do repositório, usando a conexão do ambiente autorizado.

```text
psql -d restaurante_popular -v ON_ERROR_STOP=1 -f backend/migrations/V20261123__oficinas_ou_cursos.sql
```

Se o banco já tem as inscrições, mas ainda não tem a coluna `presente`, aplique a migração aditiva [V20261124__oficina_frequencia.sql](./backend/migrations/V20261124__oficina_frequencia.sql). Ela cria `presente BOOLEAN NOT NULL DEFAULT FALSE`. Execute uma vez, da raiz do repositório, após a migração de Oficinas ou Cursos:

```text
psql -d restaurante_popular -v ON_ERROR_STOP=1 -f backend/migrations/V20261124__oficina_frequencia.sql
```

### Status do restaurante e Nosso Impacto

Em um banco existente sem as tabelas de status e impacto, aplique uma vez [V20261201__status_e_impacto_restaurante.sql](./backend/migrations/V20261201__status_e_impacto_restaurante.sql). A migração cria a configuração única do restaurante e o registro diário de fichas já acumuladas. A data local de aplicação marca o início da acumulação automática. Execute da raiz do repositório com a conexão do ambiente autorizado e use `validate` ao iniciar a aplicação:

```text
psql -d restaurante_popular -v ON_ERROR_STOP=1 -f backend/migrations/V20261201__status_e_impacto_restaurante.sql
```

As rotas públicas de leitura são:

- `GET /api/status-restaurante`: responde `aberto` e `origem` (`automatico` ou `manual`). Sem substituição manual, aplica dias úteis, das 10h30 às 13h30 em `America/Fortaleza`.
- `GET /api/impacto-restaurante`: responde `refeicoesServidas`; o valor é `null` até ser informado ou acumulado pela primeira vez.

As rotas de escrita exigem JWT do perfil Nutricionista:

- `PUT /api/status-restaurante`, corpo `{"aberto":false}` ou `{"aberto":true}`. Confirmar o fechamento também finaliza as fichas da data local.
- `PUT /api/impacto-restaurante`, corpo `{"refeicoesServidas":333574}`. O valor precisa ser um inteiro não negativo e representa o total acumulado editável.

Em dias úteis, o backend finaliza automaticamente a contagem às 13h30 em `America/Fortaleza`. O primeiro fechamento daquele dia — manual ou automático — soma ao impacto o total de fichas vendidas registrado para a data. Uma chave única por data impede somas duplicadas se ambos os gatilhos ocorrerem. Ao iniciar, o backend também recupera dias úteis pendentes desde a data da migração, usando as contagens diárias persistidas.

### Fichas diárias

`GET /api/fichas/hoje` é público e devolve data, entregues, capacidade e saldo. O Caixa registra o total vendido em lote com `PUT /api/fichas/hoje` e corpo `{"entregues":87}`. O endpoint `POST /api/fichas/hoje/incrementos` continua disponível para registrar uma ficha por operação. A capacidade diária é 300. As gravações são permitidas de segunda a sexta no fuso `America/Fortaleza`.

### Geração do cardápio semanal

`POST /api/semanas/{data}/gerar` exige o perfil Nutricionista e usa a segunda-feira correspondente à data informada. O backend seleciona cinco refeições distintas já vinculadas a cardápios de semanas anteriores, em uma única transação. Ele cria a semana se necessário ou substitui as cinco refeições da semana existente, preservando fichas vendidas e desperdício. Se o histórico elegível for insuficiente, a API devolve um erro tratável.

Na inicialização, [RefeicaoSuggestionInitializer](./backend/src/main/java/com/batutinhas/restaurante_pop/config/RefeicaoSuggestionInitializer.java) prepara uma semana anterior com sugestões quando faltam cinco refeições distintas no histórico. O inicializador usa o banco da aplicação e roda independentemente do perfil de criação de contas. A geração usa esse histórico local.

### Frequência de Oficinas ou Cursos

`/api/oficinas-ou-cursos/publicas` oferece a programação e as operações de inscrição, consulta e cancelamento. A área autenticada do Gestor oferece cadastro, edição, reagendamento, remoção, lista de inscritos e frequência. A capacidade e os horários são validados no backend. O frontend gera o PDF a partir da frequência salva.

As rotas abaixo exigem um JWT de perfil Gestor. O `GET /api/oficinas-ou-cursos/{id}/frequencia` responde sem cache com `agora`, o objeto completo `evento` e `inscricoes` em ordem crescente de inscrição (`id`), cada uma com `id`, `cpf`, `dataNascimento`, `email` e `presente`. Inscrições existentes recebem `presente: false` pela migração.

O `PUT /api/oficinas-ou-cursos/{id}/frequencia` salva o conjunto completo em uma transação e exige que cada inscrição atual apareça uma vez:

```json
{
  "inscricoes": [
    { "inscricaoId": 123, "presente": true },
    { "inscricaoId": 124, "presente": false }
  ]
}
```

A resposta do PUT tem o mesmo formato do GET. O backend rejeita o salvamento antes do horário de início em `America/Fortaleza` (HTTP 409, `FREQUENCIA_BLOQUEADA`), entradas inválidas ou IDs repetidos (HTTP 400) e conjuntos que não correspondam às inscrições atuais (HTTP 409, `INSCRICOES_ALTERADAS`). O GET continua disponível antes do evento; o PUT permanece liberado depois do encerramento. A rota usa a mesma regra de autorização Gestor já aplicada ao restante de `/api/oficinas-ou-cursos/**`.

## Compilar e executar

No Windows, a partir da raiz do repositório, o helper seleciona o JDK 25 em `%USERPROFILE%\jdks\temurin-25.0.5.8` e chama o Maven instalado:

```powershell
Set-Location .\backend
$env:SPRING_JPA_HIBERNATE_DDL_AUTO = "validate"
.\run-with-java25.cmd
```

Para usar outra instalação do JDK 25, configure `JAVA_HOME` e rode o Maven instalado:

```powershell
$env:JAVA_HOME = Read-Host "Caminho da instalação do JDK 25"
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
Set-Location .\backend
mvn.cmd spring-boot:run
```

No Linux ou macOS, a partir da pasta `backend/`:

```bash
mvn spring-boot:run
```

Para executar os testes unitários e de integração, use `mvn test` no Linux/macOS ou `mvn.cmd test` no Windows. Com o arquivo de configuração do Wrapper presente, também é possível usar `./mvnw test` ou `.\mvnw.cmd test`. Os testes de integração usam H2 em memória. O [Selenium do frontend](./SELENIUM.md) usa uma API de teste própria. A verificação das migrações e da persistência em PostgreSQL deve ser feita em um banco isolado.

O servidor Spring Boot inicia, por padrão, em `http://localhost:8080`. As variáveis de banco precisam permanecer definidas na sessão do terminal durante a execução. Para parar o servidor, pressione `Ctrl+C`.

## Configuração da IDE

Importe a pasta `backend/` como projeto Maven e selecione o JDK 25. A classe principal é `com.batutinhas.restaurante_pop.RestaurantePopApplication`. Antes de iniciar pela IDE, configure nela as quatro variáveis de banco/JPA e `JWT_SECRET_BASE64`; configure as variáveis de bootstrap apenas para desenvolvimento local.
