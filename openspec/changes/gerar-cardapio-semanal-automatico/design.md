# Design

## Context

`SemanaService` já valida datas semanais, persiste cinco slots por semana e preserva métricas quando o corpo de atualização não as altera. `Semana` representa segunda a sexta com cinco posições; `Refeicao` pode ser compartilhada por semanas. A API protege `/api/semanas/**` para Nutricionista. O painel `/painel-nutricionista-cardapio` apresenta o `ListaCardapios` com `SeletorSemana`; o botão de geração já foi movido para junto de “ANTERIOR”. O serviço de geração atual usa refeições avulsas do repositório, e o inicializador atual cria refeições sem vinculá-las a semanas. Esta revisão substitui essas decisões: a origem elegível passa a ser exclusivamente o histórico semanal anterior persistido.

## Goals / Non-Goals

**Goals:**

- Colocar a seleção e a gravação das refeições no backend, em uma transação.
- Escolher cinco refeições distintas e distribuir uma por cada dia útil.
- Substituir os cinco slots da semana de forma atômica, preservando desperdício e fichas vendidas.
- Ler a origem das refeições diretamente dos relacionamentos de semanas persistidas no banco local, sem dependência de API externa ou serviço de recomendação.
- Quando necessário, inserir sugestões como refeições associadas a uma semana histórica, por inicialização idempotente.
- Fazer a interface apenas solicitar a ação e refletir a resposta do servidor.

**Non-Goals:**

- Criar algoritmo de otimização nutricional, calendário de restrições, controle de alergênicos ou planejamento com base em estoque, pois tais regras/dados não existem no domínio atual.
- Alterar a modelagem ou esquema de banco, instalar bibliotecas ou redesenhar telas.
- Garantir variedade histórica entre execuções; a seleção aleatória deve apenas evitar repetição dentro da semana gerada.

## Decisions

### Serviço, histórico local e contrato do comando

Manter a operação de geração no fluxo `/api/semanas/**`, herdando a autorização existente de Nutricionista. A rota recebe a data de referência e funciona somente como comando de geração; não recebe nem consulta um provedor externo de refeições. O serviço converte a referência para segunda-feira e lê as refeições elegíveis dos slots de semanas com data anterior à semana de destino. A resposta reutiliza `SemanaResponseDTO`.

O serviço deve buscar ou criar a semana dentro de uma transação, selecionar cinco composições distintas do histórico elegível e associá-las aos slots em ordem de segunda a sexta. Refeições avulsas ou associadas somente à semana de destino/futuro não são elegíveis. A seleção pode ser aleatória entre as opções históricas, sem repetição na mesma semana. Erros de seleção ou persistência devem abortar a transação e preservar o estado anterior. O botão no frontend continua chamando a rota interna para disparar e persistir a operação; nenhum dado de refeição é obtido de API externa.

### Preenchimento idempotente do histórico

O inicializador deve contar refeições distintas vinculadas a semanas anteriores à semana atual. Se houver menos de cinco, deve criar uma semana histórica em uma segunda-feira livre, duas semanas antes da semana atual ou antes se essa data já estiver ocupada, associando cinco refeições distintas a posições de segunda a sexta. Reutilizar composições e entidades existentes sempre que possível; não apagar, atualizar ou duplicar cardápios reais. A inicialização deve ser idempotente após reinícios e não inserir sugestões avulsas em `refeicoes` sem vínculo histórico.

As sugestões históricas são conteúdo demonstrativo local do domínio, não prescrição nutricional. Devem ser identificadas na documentação como dados iniciais fictícios que a Nutricionista pode revisar. O algoritmo não afirma conformidade nutricional. Os dados continuam no banco local; não há chamada a serviço externo.

### Seleção das cinco refeições

Selecionar cinco refeições distintas dentre as que aparecem em slots de semanas com `Semana.data` anterior à data normalizada de destino. Deduplicar pela composição, conforme a igualdade de `Refeicao` e a consulta de composição atuais. A ordem selecionada corresponde a segunda, terça, quarta, quinta e sexta. A mesma refeição histórica pode ser reutilizada em semanas diferentes.

### Interface

Manter o botão “Gerar Cardápio” no cabeçalho semanal junto a “ANTERIOR”; removê-lo do formulário diário. O clique envia apenas o comando e a data normalizada à rota interna. O backend escolhe e persiste os itens a partir do histórico no banco. Após sucesso, a UI atualiza a lista e os gráficos com a resposta persistida; falhas mantêm a semana exibida e mostram erro recuperável. Não adicionar chamadas externas nem outro carregamento de refeições.

## Risks / Trade-offs

- As sugestões inseridas no histórico podem não refletir disponibilidade diária da cozinha ou diretrizes nutricionais locais; devem ser fictícias e revisáveis pela Nutricionista.
- Uma seleção aleatória não maximiza variedade entre semanas nem balanceamento de calorias; essas regras exigem critérios adicionais que não estão definidos.
- Dados iniciais globais podem ser usados em produção se o componente não for limitado por perfil; manter valores fictícios, inserir somente quando necessário e nunca sobrescrever refeições existentes.
