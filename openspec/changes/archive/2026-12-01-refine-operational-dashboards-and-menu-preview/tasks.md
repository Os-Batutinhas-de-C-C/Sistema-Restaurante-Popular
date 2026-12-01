# Tasks

## 1. Status persistente do restaurante

- [x] 1.1 Criar a migração PostgreSQL versionada, persistência e APIs de status/impacto, além do finalizador acionado pelo fechamento da Nutricionista e pelo evento de 13h30 em dias úteis; verificar soma transacional única por data e recuperação de datas pendentes.
- [x] 1.2 Atualizar `backend.md` com migração, `ddl-auto=validate`, contratos das APIs, fechamento automático às 13h30 em dias úteis e recuperação após indisponibilidade; conferir que os comandos e regras documentados correspondem aos artefatos criados.

## 2. Painéis operacionais

- [x] 2.1 Alinhar o botão de atualização do Caixa ao padrão visual da Nutricionista e ajustar a legenda, o fundo branco e a tipografia do campo; conferir as telas de ambos os painéis em viewport desktop e móvel.
- [x] 2.2 Remover apenas os textos percentuais dos painéis Caixa, Nutricionista e Gestor, mantendo entregues/capacidade e as barras; conferir os três painéis com dados carregados e indisponíveis.
- [x] 2.3 Remover as ações rápidas da Nutricionista, substituir o botão de calendário preto pelo lápis junto ao desperdício ligado ao diálogo existente, adicionar o controle manual de status com confirmação e o campo numérico de impacto; conferir que o calendário não aparece mais e validar confirmação, cancelamento, gravação, soma ao confirmar fechamento e acesso por teclado.
- [x] 2.4 Atualizar os requisitos e o design atuais em `frontend/specs/009-correcoes-paineis-e-cardapios` e os requisitos relacionados em `frontend/specs/010-testes-frontend-unitarios-sistemicos`; registrar no changelog a remoção dos percentuais e confirmar que a documentação atual não contradiz as novas specs.
- [x] 2.5 Criar documentação frontend para a página inicial e o impacto e organizar fichas, funcionamento, tarifa/acesso e impacto em cards responsivos, mantendo a localização na seção inferior existente; verificar quatro colunas em tela larga, duas em tela intermediária e coluna vertical em tela móvel.
- [x] 2.6 Ajustar o detalhamento de desperdício para manter tabela em telas largas e usar cards por dia abaixo de 900 px, como a lista responsiva de Notícias; conferir métricas, edição e ausência de rolagem horizontal.
- [x] 2.7 Padronizar os alvos e glifos de ação dos Relatórios com os botões da lista de Cardápios usando tokens compartilhados; verificar desktop e mobile.

## 3. Prévia do cardápio

- [x] 3.1 Corrigir o vínculo do suco no diálogo de visualização e limitar a prévia móvel aos quatro primeiros itens com reticências; conferir refeição com suco, campos opcionais vazios e cardápios com mais e menos de quatro itens.

## 4. Integração

- [x] 4.1 Conectar cabeçalho público e painel da Nutricionista às fontes persistentes de status e impacto; conferir que fechamento manual e automático às 13h30 em dias úteis somam fichas uma única vez, inclusive após recuperação de indisponibilidade, e que os valores salvos aparecem publicamente.
- [x] 4.2 Revisar a mudança completa contra os cenários das cinco specs delta e confirmar que as documentações operacionais e de interface refletem o comportamento entregue.
- [x] 4.3 Corrigir e documentar o indicador público para destacar fichas restantes, capacidade total e barra proporcional à disponibilidade, mantendo entregues/capacidade nos painéis operacionais.
- [x] 4.4 Exibir apenas Notícias, Cardápio, Oficinas ou Cursos e Localização na navbar pública, na ordem da página; centralizar o link selecionado ao rolar horizontalmente nos dois sentidos.
- [x] 4.5 Corrigir o layout do cartão de Status do Restaurante e Nosso Impacto para usar duas colunas em telas largas e manter os blocos alinhados quando empilhados em telas estreitas.
- [x] 4.6 Destacar visualmente o total público do Nosso Impacto, centralizando o valor laranja em fonte ampliada e o rótulo em negrito, seguindo a referência de Vitória.
- [x] 4.7 Manter os contornos individuais dos cards e remover a borda externa ao redor do grupo de indicadores.
- [x] 4.8 Ampliar o texto de Nosso Impacto e aplicar hover com movimento e realce a todos os cards da seção de indicadores, respeitando a preferência por movimento reduzido.
