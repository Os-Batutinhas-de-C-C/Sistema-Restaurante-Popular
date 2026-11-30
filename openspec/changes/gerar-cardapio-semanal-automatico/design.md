# Design

## Context

`SemanaService` já valida que a data de uma semana seja segunda-feira, converte os cinco slots em refeições e persiste a semana. `Semana` representa de segunda a sexta com cinco posições; `setCardapio` substitui associações de slot sem alterar os campos de métricas. `RefeicaoRepository` consulta composições únicas e a tabela possui uma restrição única pela composição. A API protege `/api/semanas/**` para Nutricionista. O botão “Gerar Cardápio” atualmente está no `FormularioCardapio` da rota diária, mas seu handler é vazio. O painel `/painel-nutricionista-cardapio` apresenta o `ListaCardapios` com `SeletorSemana`, incluindo a ação “ANTERIOR”.

## Goals / Non-Goals

**Goals:**

- Colocar a seleção e a gravação das refeições no backend, em uma transação.
- Escolher cinco refeições distintas e distribuir uma por cada dia útil.
- Substituir os cinco slots da semana de forma atômica, preservando desperdício e fichas vendidas.
- Fornecer dados iniciais suficientes por um mecanismo idempotente executado ao iniciar a aplicação.
- Fazer a interface apenas solicitar a ação e refletir a resposta do servidor.

**Non-Goals:**

- Criar algoritmo de otimização nutricional, calendário de restrições, controle de alergênicos ou planejamento com base em estoque, pois tais regras/dados não existem no domínio atual.
- Alterar a modelagem ou esquema de banco, instalar bibliotecas ou redesenhar telas.
- Garantir variedade histórica entre execuções; a seleção aleatória deve apenas evitar repetição dentro da semana gerada.

## Decisions

### Serviço e contrato da API

Adicionar uma operação de geração ao fluxo de semanas e mantê-la sob `/api/semanas/**`, herdando a autorização existente de Nutricionista. A requisição recebe a data de referência da semana; o serviço converte-a para segunda-feira, assim como o formulário já faz ao salvar dias individuais. A resposta reutiliza `SemanaResponseDTO`, para a UI atualizar a semana persistida sem converter a entidade no controller.

O serviço deve buscar ou criar a semana dentro de uma transação, selecionar cinco refeições do repositório, validar que são distintas e chamar `setCardapio` uma única vez. Erros de seleção ou persistência devem abortar a transação e preservar o estado anterior.

### Sugestões iniciais

Adicionar um componente de inicialização backend que confira as composições existentes e insira sugestões fictícias em quantidade suficiente quando faltarem opções para cinco slots. Reutilizar os campos existentes de `Refeicao` e a consulta `findByComposicao`; não apagar, atualizar nem duplicar registros cadastrados pelo usuário. O componente deve funcionar com qualquer perfil da aplicação e ser idempotente a cada startup, respeitando também a constraint única como proteção final contra corrida.

O catálogo inicial é conteúdo demonstrativo local do domínio, não prescrição nutricional: calorias e composições devem ser plausíveis e claramente mantidas como sugestões que a Nutricionista pode revisar após a geração. O algoritmo não afirma conformidade nutricional.

### Seleção das cinco refeições

Selecionar cinco elementos distintos dentre as refeições existentes, usando embaralhamento/seleção no backend. A ordem selecionada corresponde, sequencialmente, a segunda, terça, quarta, quinta e sexta. A restrição e a igualdade de composição já existentes definem o que conta como refeição duplicada. Não considerar refeições usadas em outras semanas como indisponíveis.

### Interface

Ampliar o service de API de cardápios com uma chamada explícita de geração, sem duplicar lógica de datas/serialização. Remover o botão e props de geração do `FormularioCardapio` na rota diária. Colocar “Gerar Cardápio” no cabeçalho de `ListaCardapios`, junto ao controle “ANTERIOR” do `SeletorSemana`, mantendo-o visível para a semana que está sendo consultada. A ação recebe a data de segunda-feira do período selecionado, chama o backend e atualiza os dados da semana e gráficos após sucesso; não navega para a tela de gerenciamento nem depende do dia previamente aberto. A falha mantém a semana e os dados locais exibidos e mostra mensagem recuperável. Desabilitar a ação e indicar carregamento enquanto a requisição estiver em andamento.

## Risks / Trade-offs

- As sugestões iniciais podem não refletir disponibilidade diária da cozinha ou diretrizes nutricionais locais; o fluxo mantém edição manual e comunica que a pessoa responsável deve revisar a composição.
- Uma seleção aleatória não maximiza variedade entre semanas nem balanceamento de calorias; essas regras exigem critérios adicionais que não estão definidos.
- Dados iniciais globais podem ser usados em produção se o componente não for limitado por perfil; manter valores fictícios, inserir somente quando necessário e nunca sobrescrever refeições existentes.
