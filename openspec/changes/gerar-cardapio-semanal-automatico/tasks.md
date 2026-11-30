# Tasks

## 1. Backend: sugestões e geração

- [ ] 1.1 Definir e inserir um conjunto inicial fictício suficiente para cinco composições, de modo idempotente e sem sobrescrever refeições existentes; confirmar comportamento em banco vazio, catálogo parcial e reinício. *(Implementação e testes preparados; execução bloqueada por falta de JDK.)*
- [x] 1.2 Implementar seleção de cinco refeições distintas no serviço semanal e geração transacional para data de referência, normalizando-a para segunda-feira.
- [x] 1.3 Preservar desperdício e fichas ao substituir os cinco slots; criar a semana ausente e retornar `SemanaResponseDTO`.
- [x] 1.4 Expor a operação na rota de semanas protegida para Nutricionista e mapear erros de catálogo/persistência para respostas API tratáveis.
- [ ] 1.5 Verificar autorização, semana existente preenchida, semana ausente, preservação de métricas, slots de segunda a sexta, composição sem duplicatas e atomicidade em falhas.

## 2. Integração do botão existente

- [x] 2.1 Adicionar ao service de cardápios a chamada autenticada de geração, validando a resposta no contrato já usado para semanas.
- [x] 2.2 Remover “Gerar Cardápio” do `FormularioCardapio` na rota diária e retirar seus callbacks/estados de geração que ficarem sem uso.
- [x] 2.3 Adicionar “Gerar Cardápio” ao lado de “ANTERIOR” no `ListaCardapios`, enviando a segunda-feira da semana atualmente selecionada.
- [x] 2.4 Atualizar lista e indicadores com a resposta persistida e exibir estados de carregamento, sucesso e erro, sem perder o período exibido.
- [ ] 2.5 Verificar manualmente a geração para semana preenchida e vazia, incluindo após navegar para semana anterior/próxima.

## 3. Restrições e revisão

- [x] 3.1 Confirmar que a implementação não adicionou dependências, migrações ou mudanças fora das áreas relacionadas ao cardápio.
- [x] 3.2 Atualizar a especificação frontend antiga do stub e documentação backend pertinente para refletir a geração real e seus limites nutricionais.
