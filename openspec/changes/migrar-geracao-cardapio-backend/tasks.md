# Tasks

## 1. Regras de seleção no backend

- [x] 1.1 Implementar seleção de refeições históricas completas e deduplicação por composição alimentar, excluindo calorias da chave; verificar cobertura para campos vazios, diferenças de caixa/espaço, composições duplicadas e histórico com menos de cinco opções.
- [x] 1.2 Adicionar a operação de geração semanal a `SemanaService`, criando ou substituindo a semana dentro de uma transação e referenciando refeições existentes; verificar persistência integral e ausência de alterações quando não houver opções.
- [x] 1.3 Criar `POST /api/semanas/{segunda-feira}/gerar` e erro de domínio `NO_SUGGESTIONS`; verificar status/DTO, validação de segunda-feira e acesso restrito ao papel Nutricionista.

## 2. Sugestão de refeição diária

- [x] 2.1 Implementar seleção diária que derive as refeições em uso pela semana no servidor e aceite o ID anterior para evitar repeti-lo quando houver outra alternativa; verificar semana vazia, refeições usadas e ausência de opções.
- [x] 2.2 Criar `POST /api/semanas/{segunda-feira}/dias/{data-do-dia}/sugestao` sem persistência; verificar os limites de segunda a sexta, resposta DTO e que os dados salvos não mudam ao solicitar ou gerar novamente.

## 3. Integração do frontend

- [x] 3.1 Adicionar chamadas tipadas aos dois endpoints e trocar o botão de geração semanal para enviar somente a segunda-feira e atualizar a lista com a resposta; verificar sucesso, erro `NO_SUGGESTIONS` e preservação do estado exibido em falha.
- [x] 3.2 Adicionar ao formulário diário a ação para pedir e gerar novamente uma sugestão; preencher o formulário sem gravar automaticamente e verificar que editar/cancelar/salvar seguem os fluxos esperados.
- [x] 3.3 Remover sorteio, filtragem de elegibilidade e carregamento do histórico usados somente pela geração; verificar que o modal de histórico ainda lista, filtra e copia cardápios manualmente.

## 4. Integração e compatibilidade

- [x] 4.1 Verificar os fluxos ponta a ponta com uma semana já existente e outra ausente, autorização de Nutricionista, histórico insuficiente, sugestão diária que não altera o banco até salvar e erro de duplicidade preservando os valores do formulário.
- [x] 4.2 Atualizar a documentação de endpoints e configuração local, se aplicável; verificar que as instruções descrevem os novos contratos e que não é necessária migração do banco.
