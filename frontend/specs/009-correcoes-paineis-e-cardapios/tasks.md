# Tarefas — Correções visuais e de navegação dos painéis

## Preparação

- [x] **T01 — Confirmar decisões de comportamento:** registrar o padrão da barra, o alcance da remoção do restante, a navegação da adição, as semanas pendentes e o menu do Caixa.

## Implementação

- [x] **T02 — Corrigir indicador de fichas da Nutricionista:** exibir capacidade e barra linear no `ResumoMetricas`, sem texto percentual.
- [x] **T03 — Remover textos de fichas restantes dos painéis operacionais:** retirar “Restam X fichas” do Caixa e da Nutricionista/Gestor, preservando entregues/capacidade e a barra.
- [x] **T04 — Ajustar formato compartilhado de fichas:** exibir `entregues / capacidade` e barra na Nutricionista, sem texto percentual ou campo separado de capacidade.
- [x] **T05 — Preservar pendências sem botão adicional:** garantir que os cinco dias sejam exibidos e que dias sem refeição apareçam como “Pendente”, sem botão de adicionar no cabeçalho.
- [x] **T06 — Adicionar Início ao menu Caixa:** apontar o item para `/painel-caixa`.

## Verificação

- [x] **T07 — Validar lint e build do frontend:** ambos passaram com `BACKEND_API_BASE_URL=http://localhost:8080`.
- [x] **T08 — Validar navegação, indicadores e estados pendentes nos componentes alterados:** revisão dos caminhos, busca sem ocorrências de “Restam” em `frontend/src` e verificação dos estados pendentes no serviço.
- [x] **T09 — Corrigir a semântica do indicador público:** destacar fichas restantes na página inicial e manter entregues/capacidade nos painéis operacionais.
