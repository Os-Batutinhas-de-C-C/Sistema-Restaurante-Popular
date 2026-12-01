# Tasks

## 1. Backend: sugestões e geração

- [ ] 1.1 Substituir o seed de refeições avulsas por uma semana histórica fictícia associada aos slots; criar em uma segunda-feira anterior livre somente quando faltarem cinco refeições históricas distintas e confirmar idempotência. *(Implementação e testes preparados; execução bloqueada por falta de JDK.)*
- [x] 1.2 Selecionar cinco refeições distintas vinculadas a semanas anteriores à semana-alvo; excluir refeições avulsas e normalizar a data de referência para segunda-feira.
- [x] 1.3 Preservar desperdício e fichas ao substituir os cinco slots; criar a semana ausente e retornar `SemanaResponseDTO`.
- [x] 1.4 Expor o comando na rota de semanas protegida para Nutricionista e mapear erros de histórico/persistência para respostas tratáveis.
- [ ] 1.5 Verificar autorização, histórico anterior elegível, exclusão de refeições avulsas/futuras, semana existente/preenchida, semana ausente, preservação de métricas, deduplicação, seed idempotente e atomicidade em falhas. *(Testes focados preparados; execução bloqueada por falta de JDK.)*

## 2. Integração do botão existente

- [x] 2.1 Adicionar ao service de cardápios a chamada autenticada de geração, validando a resposta no contrato já usado para semanas.
- [x] 2.2 Remover “Gerar Cardápio” do `FormularioCardapio` na rota diária e retirar seus callbacks/estados de geração que ficarem sem uso.
- [x] 2.3 Adicionar “Gerar Cardápio” ao lado de “ANTERIOR” no `ListaCardapios`, enviando a segunda-feira da semana atualmente selecionada.
- [x] 2.4 Atualizar lista e indicadores com a resposta persistida e exibir estados de carregamento, sucesso e erro, sem perder o período exibido.
- [ ] 2.5 Verificar manualmente a geração para semana preenchida e vazia, incluindo após navegar para semana anterior/próxima. *(Verificação bloqueada por falta de Java e Node/npm no ambiente.)*

## 3. Restrições e revisão

- [x] 3.1 Confirmar que a geração não consulta APIs externas, serviços de recomendação ou IA e não adiciona dependências ou migrações.
- [x] 3.2 Atualizar as especificações de contrato para documentar o histórico local como fonte e distinguir a rota interna de comando de uma fonte de dados externa.
