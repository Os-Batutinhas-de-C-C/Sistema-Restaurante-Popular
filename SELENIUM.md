# Correções identificadas na validação com Selenium

A execução de 04/12/2026 aprovou 15 cenários e verificou as 19 rotas do frontend. A [matriz de cobertura](./frontend/test/system/coverage.md) registra os fluxos executados no Chrome com uma API de teste. O [relatório da execução](./frontend/test-reports/selenium/report.json) é gerado localmente.

## Correção pendente

### Alinhar a permissão da tela de Relatórios

A [página de Relatórios](./frontend/src/app/painel-nutricionista-relatorios/page.js) aceita os perfis Gestor e Nutricionista. Para exibir os dados, ela consulta `/api/semanas`, que a [configuração do Spring](./backend/src/main/java/com/batutinhas/restaurante_pop/config/SecurityConfig.java#L89) restringe à Nutricionista. O cenário Selenium reproduz o `403` com a API de teste e confirma que o Gestor recebe um erro depois de entrar na página.

A correção proposta é restringir a rota de Relatórios à Nutricionista, seguindo os [limites de acesso do Gestor](./openspec/specs/painel-gestor/spec.md#requirement-limites-de-autorização-do-gestor). A URL antiga no singular também deve respeitar essa regra ao redirecionar.

**Critério de aceite.** O Gestor é redirecionado ao portal antes de carregar os dados. A Nutricionista continua conseguindo consultar, filtrar, editar e exportar relatórios. O Spring continua rejeitando chamadas do Gestor à API de semanas. Atualizar o cenário `relatorios-redirecionar-editar-e-exportar` para verificar esse comportamento.

## Funcionalidade a definir

### Recuperação de senha

O formulário de login oferece o botão **Enviar link**, mas o fluxo termina com um aviso de que a [recuperação está indisponível](./frontend/src/components/login/LoginForm.jsx#L39). O Selenium verifica esse aviso. A [especificação de login](./frontend/specs/007-login/requirements.md#pendências-com-o-cliente) deixa a tela de redefinição em aberto.

Definir se a recuperação entra na próxima entrega. Se aprovada, implementar a solicitação, o envio de e-mail e a redefinição da senha. A validação deve cobrir o recebimento em uma caixa de teste, o uso do link, a expiração ou reutilização e o login com a nova senha.

## Validação complementar

- Executar testes com Spring e PostgreSQL em ambiente isolado para comprovar autorização e persistência reais de fichas, cardápios, estoque, perfil, oficinas e frequência.
- Verificar a integração do VLibras no navegador com o serviço externo.

## Corrigido durante a validação

Foram instaladas as dependências de PDF que faltavam no ambiente local e declarada a dependência `@testing-library/dom`. O Selenium confirmou o download do PDF de frequência e do CSV de relatórios. O Jest aprovou 50 testes depois da atualização das asserções de cardápios pendentes e da barra de acessibilidade.
