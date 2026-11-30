# Design

## Context

`gerenciamentoCardapioService.js` carrega semanas e escolhe sugestões no navegador. `SemanaService` já valida e persiste semanas de cinco dias em transações, e `/api/semanas/**` já exige o papel Nutricionista. A sugestão diária não existe na tela de edição; o histórico manual tem um modal próprio que continuará permitindo pesquisa e cópia explícita. Ver `proposal.md` e `specs/geracao-cardapio/spec.md`.

## Goals / Non-Goals

**Goals:**

- Centralizar elegibilidade, deduplicação e sorteio das sugestões no servidor.
- Reusar os DTOs e a persistência de semana/refeição já existentes.
- Manter a sugestão diária temporária até a usuária confirmar o salvamento no formulário.

**Non-Goals:**

- Alterar campos de refeição, schema do banco ou o fluxo manual de edição e salvamento.
- Remover o modal de histórico ou transferir para o servidor a pesquisa visual desse modal.
- Usar um modelo externo ou gerar textos novos: as sugestões continuam vindo de refeições completas já salvas.

## Decisions

- **Adicionar operações de geração ao recurso de semanas.** `POST /api/semanas/{segunda-feira}/gerar` seleciona e grava a semana, criando-a se não existir ou substituindo-a se já existir; retorna o `SemanaResponseDTO` atual. `POST /api/semanas/{segunda-feira}/dias/{data-do-dia}/sugestao` retorna um `RefeicaoResponseDTO` sem persistir. A alternativa de continuar enviando todas as refeições escolhidas pelo navegador manteria a regra de negócio no cliente; uma API pública separada duplicaria o domínio já representado por semanas.
- **Manter as operações no serviço de semanas e usar os repositórios existentes.** A geração semanal consulta refeições completas, prepara cinco referências existentes e atualiza a semana sob uma única transação; se ela ainda não existir, cria a semana nessa mesma transação. Isso evita criar cópias de refeições ou um novo modelo de persistência. A alternativa de um serviço independente pode separar bem o algoritmo, mas não deve duplicar a lógica de persistência e validação que já vive em `SemanaService`.
- **Preservar o critério atual de elegibilidade.** Uma refeição é completa quando os oito campos de composição e calorias estão preenchidos. A geração considera refeições salvas em todo o histórico, inclusive na semana que será substituída. Composições repetidas são comparadas pelos oito campos alimentares, após aparar espaços e ignorar diferenças de caixa; calorias não tornam pratos iguais em combinações distintas. A semana gerada contém cinco composições distintas.
- **Derivar a semana e os dias no servidor.** Validar que o primeiro parâmetro é uma segunda-feira e que `data-do-dia` pertence a um dos cinco dias úteis. Para sugestão diária, excluir as composições usadas nos outros quatro dias e receber opcionalmente o ID da sugestão anterior; se houver outra opção elegível, retornar uma diferente. A alternativa de receber do navegador a lista de refeições usadas permitiria ao cliente alterar a regra e enviar estado desatualizado.
- **Usar um erro de domínio explícito quando não houver candidatos.** Retornar `409 Conflict` com código `NO_SUGGESTIONS` para o frontend manter o mesmo feedback compreensível sem distinguir se faltou variedade semanal ou uma sugestão diária. Não retornar listas parciais nem modificar a semana nessa condição. Falhas de validação de datas continuam usando a resposta de erro de requisição inválida.
- **Manter o frontend como camada de interação.** A tela semanal envia a data e aplica a semana retornada; o editor diário recebe a sugestão no formulário, permite alteração e a grava pelo fluxo atual. Datas exibidas, seleção de período, loading, erros, filtros do modal de histórico e renderização continuam no cliente. Remover `selecionarSugestoesSemana` e `selecionarSugestaoCardapio` da lógica de geração após a integração.
- **Não adicionar migração de banco.** Sugestões usam os registros de refeições e semanas existentes. Fazer deploy do backend junto com o frontend para que os novos caminhos de API estejam disponíveis quando as telas passarem a chamá-los.

## Risks / Trade-offs

- Uma requisição de geração semanal substitui diretamente a semana existente → manter a confirmação/feedback explícito e o estado de carregamento atual; a gravação deve ser transacional.
- Sugestões dependem de dados completos no histórico → responder com `NO_SUGGESTIONS` sem alterar dados e manter o feedback atual de histórico insuficiente.
- A sugestão diária é apenas um valor do formulário; alterações concorrentes em outros dias podem fazer com que ela deixe de ser única antes de salvar → manter a validação de duplicidade no salvamento semanal existente e mostrar o erro retornado sem apagar o formulário.
- Uma implementação com dois novos contratos pode divergir da tela → documentar os formatos de data e DTO nos testes de integração do backend e no cliente API do frontend.

## Migration Plan

1. Adicionar geração semanal transacional e consulta de sugestão diária no backend, preservando as operações atuais de criação e atualização manual.
2. Integrar os dois caminhos no frontend; a geração semanal deixa de buscar/sortear histórico no browser, e o editor passa a oferecer ação de sugestão sem salvar automaticamente.
3. Remover apenas os algoritmos de sorteio do frontend. Manter o endpoint de leitura do histórico enquanto o modal de cópia manual depender dele.
4. Validar os casos de autorização, histórico insuficiente, semana já existente, seleção semanal sem duplicatas, sugestão diária repetida e persistência após confirmação. Reverter removendo as novas rotas e voltando o frontend para o fluxo anterior; nenhuma alteração de schema precisa ser desfeita.
