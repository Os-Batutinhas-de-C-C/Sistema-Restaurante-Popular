# Design

## Context

See `proposal.md` for motivation and the capability deltas for observable behavior. O cabeçalho público hoje calcula o horário no frontend; os painéis usam serviços compartilhados para os dados de fichas e desperdício. O backend usa PostgreSQL, valida o schema existente com `ddl-auto=validate` e já documenta migrações incrementais em `backend/migrations/`.

## Goals / Non-Goals

**Goals:**

- Persistir o status manual para que o cabeçalho público e os painéis mostrem a mesma informação após recargas.
- Persistir o total acumulado de refeições servidas e publicá-lo na página inicial como indicador editável pela Nutricionista.
- Reunir as informações práticas da página inicial em cards responsivos inspirados na organização visual de Vitória.
- Restringir alterações do status ao papel Nutricionista e exigir confirmação na interface.
- Preservar as regras de dados atuais dos indicadores e da leitura de cardápios, alterando sua apresentação conforme as specs.
- Entregar uma migração versionada e instruções para aplicá-la em banco existente.

**Non-Goals:**

- Criar agendamento para alternar automaticamente o status manual em horários futuros.
- Alterar o conteúdo ou as permissões dos fluxos de notícias, estoque e demais operações administrativas.
- Alterar o contrato público de fichas ou os dados históricos de refeições.

## Decisions

1. **Uma fonte persistente para o status.** Criar uma tabela de configuração com uma única linha lógica e um campo booleano anulável: `NULL` significa que não há substituição manual e o backend calcula o horário vigente; `true` ou `false` preserva a última escolha manual. Isso mantém o horário automático antes da primeira alteração e permite ler o mesmo estado em várias instâncias. Uma variável em memória ou `localStorage` não manteria consistência entre pessoas ou reinícios.

2. **API pública de leitura e API protegida de escrita.** `GET /api/status-restaurante` retorna o estado efetivo e sua origem (`automatico` ou `manual`). `PUT /api/status-restaurante` recebe o booleano desejado e exige o papel `NUTRICIONISTA`; a autorização será aplicada também no backend, sem confiar apenas na proteção da tela. A leitura do horário automático usará `America/Fortaleza`, alinhada ao comportamento público atual. A interface pública consultará essa API em vez de calcular um estado separado no navegador.

3. **Confirmação antes de salvar.** O painel mostra o estado corrente e, após o acionamento, abre o diálogo padrão do projeto com o estado que será definido. Cancelar não envia alteração; confirmar chama o endpoint e atualiza os consumidores após sucesso. Quando a Nutricionista confirma o fechamento, a mesma operação também solicita a finalização das fichas do dia. Falhas mantêm o estado confirmado anterior e são comunicadas à Nutricionista.

4. **Migração incremental e versionada.** Adicionar `backend/migrations/V20261201__status_restaurante_manual.sql`, compatível com a tabela e a política de `ddl-auto=validate`. A pasta `backend/migrations/` é versionada; não usar `backend/database/`, que está excluída pelo `.gitignore`. A migração deve ser idempotente ou falhar com mensagem clara se a tabela já existir em forma incompatível. Atualizar `backend.md` com pré-requisitos, execução única e relação com a configuração local já existente.

5. **Reaproveitar os fluxos de interface existentes.** O lápis abre o diálogo atual de desperdício. O botão rápido de desperdício com ícone de calendário preto é removido junto das demais ações rápidas, então a edição do desperdício passa a ser acessada pelo lápis ao lado do indicador. A prévia semanal mantém os dados já mapeados pelo serviço, mostra no máximo os quatro primeiros itens de cada refeição em viewport móvel com reticências quando houver mais conteúdo, e o diálogo de leitura usa o nome de campo normalizado do suco. O estilo do botão de atualização do Caixa segue o controle da Nutricionista. As barras continuam derivadas do percentual, mas a porcentagem não é renderizada como texto.

6. **Manter status e impacto na mesma configuração persistente.** A linha única de configuração do restaurante terá o booleano anulável do status manual e um total anulável de refeições servidas (`BIGINT`). `NULL` para o total significa ainda não informado; novos valores aceitam somente inteiros não negativos. `GET /api/impacto-restaurante` retorna o total salvo; `PUT /api/impacto-restaurante` recebe `refeicoesServidas` e exige `NUTRICIONISTA`. Essa separação deixa claro o primeiro uso sem publicar um zero inventado.

7. **Finalizar cada dia de fichas uma única vez.** Um serviço compartilhado de finalização será acionado tanto pela confirmação manual de fechamento quanto pelo evento agendado às 13h30 dos dias úteis em `America/Fortaleza`. Em uma transação, ele registra a data local e a contagem diária de fichas em `impacto_fechamentos_diarios` (data única) e soma esse valor ao total acumulado somente quando a data ainda não foi registrada. O evento automático recupera, ao iniciar, datas úteis anteriores já encerradas no horário e ainda não finalizadas, usando a contagem guardada para cada data. A chave única da data protege contra repetição e corrida entre os dois gatilhos.

8. **Reorganizar a área de informações da página inicial em cards.** Fichas, funcionamento, tarifa/acesso e impacto compõem uma grade no estilo da referência visual fornecida: quatro colunas em telas largas, duas em telas intermediárias e uma coluna em telas móveis. Em telas largas os cards mantêm dimensões consistentes e proporção próxima do quadrado quando o conteúdo permitir. A seção de localização conserva a posição inferior que já ocupava, depois de Oficinas ou Cursos; Nosso Impacto entra como o quarto card no lugar reservado anteriormente à localização na seção informativa.

9. **Separar as métricas públicas e operacionais de fichas.** O card público destaca fichas ainda disponíveis, informa a capacidade total e dimensiona a barra pela fração restante. Os painéis operacionais continuam mostrando entregues/capacidade. Em ambos os casos, a barra permanece sem percentual textual.

10. **Manter a navegação pública na ordem da página.** Exibir somente Notícias, Cardápio, Oficinas ou Cursos e Localização, nessa ordem; não incluir Fichas nem Orientações. Em larguras com overflow horizontal, centralizar o link selecionado ao clicar em qualquer ponto da faixa, revelando vizinhos à esquerda e à direita conforme o espaço disponível.

11. **Alinhar status e impacto no painel da Nutricionista.** Usar um grid real de duas colunas em telas largas e uma coluna em telas estreitas. O bloco Nosso Impacto usa divisor vertical e recuo interno no desktop; quando empilhado, o divisor passa ao topo e o conteúdo alinha com a margem do bloco de status.

## Risks / Trade-offs

- **A migração não aplicada impede iniciar com `ddl-auto=validate`** → documentar a ordem de execução em `backend.md` e manter o SQL no diretório versionado `backend/migrations/`.
- **A API pública pode ficar temporariamente indisponível** → o cabeçalho deve indicar estado de carregamento/indisponibilidade sem afirmar um valor desatualizado como atual.
- **Nenhum total de impacto foi cadastrado** → exibir estado vazio informativo em vez de um número estimado ou padrão.
- **Fechamento manual e agendado ocorrem simultaneamente** → gravar a data finalizada e incrementar o acumulado na mesma transação, protegida por restrição única da data.
- **O serviço ficou indisponível no fechamento** → recuperar datas pendentes após reinicialização usando as contagens diárias persistidas.
- **Quatro cards podem comprimir textos em telas intermediárias** → usar duas colunas a partir do breakpoint intermediário e uma coluna em telas menores, mantendo a localização na seção inferior existente.
- **A substituição manual persiste sem expiração** → mostrar claramente a origem manual no painel e permitir alterar novamente; restaurar a regra automática exigiria uma decisão de produto futura.
- **Reticências CSS variam entre mecanismos de navegador** → validar o comportamento móvel e manter o diálogo completo como forma de leitura de todos os itens.

## Migration Plan

1. Criar a migração SQL versionada para status, impacto acumulado e datas finalizadas, e atualizar `backend.md` com a ordem de aplicação, o agendamento e os contratos de consulta/alteração, sem expor credenciais.
2. Publicar as APIs e o finalizador compartilhado, trocar o cabeçalho público para consultar o estado efetivo, integrar os controles autenticados no painel da Nutricionista e renderizar o total na página inicial.
3. Confirmar que instâncias iniciam com `ddl-auto=validate` após aplicar a migração. Para rollback, reverter a versão da aplicação; preservar o estado e as datas finalizadas evita perda ou repetição do impacto. A remoção das tabelas não faz parte do rollback automático.

## Open Questions

Nenhuma questão que altere o contrato ou a abordagem foi deixada em aberto. A definição manual permanece até nova alteração, conforme a spec.
