# Proposal

## Why

Os painéis de operação precisam apresentar os mesmos padrões visuais e informações com leitura mais clara, enquanto a Nutricionista precisa controlar manualmente o estado aberto ou fechado do restaurante. A prévia do cardápio também deve mostrar todos os itens no modal e permanecer compacta em telas móveis.

## What Changes

- Alinhar o controle de atualização do Caixa ao padrão visual da Nutricionista e melhorar a legenda, o fundo e a tipografia do campo de fichas.
- Remover os rótulos de percentual de fichas nos painéis Caixa, Nutricionista e Gestor, mantendo os valores entregues/capacidade e as barras de progresso.
- Remover as ações rápidas da Nutricionista, incluindo o botão de desperdício cujo ícone de calendário permanecia preto; disponibilizar o lápis ao lado do indicador de desperdício e o controle manual de aberto/fechado com confirmação.
- Disponibilizar o status manual do restaurante para o portal público, preservando a regra atual de horário enquanto não houver uma definição manual.
- Permitir que a Nutricionista informe o total acumulado de refeições servidas, somar automaticamente as fichas do dia no fechamento manual ou às 13h30 dos dias úteis e exibir o resultado na página inicial como “Nosso Impacto”.
- Organizar fichas, funcionamento, tarifas/acesso e impacto em quatro cards responsivos, mantendo a Localização em sua seção inferior original, inspirada na referência visual de Vitória.
- Mostrar na página inicial pública a quantidade de fichas restantes no dia e a capacidade total, mantendo entregues/capacidade nos painéis operacionais e sem percentual textual.
- Manter na navbar pública apenas Notícias, Cardápio, Oficinas ou Cursos e Localização, na ordem da página; centralizar o link selecionado ao rolar horizontalmente para qualquer direção.
- Apresentar os registros diários de fichas e desperdício em tabela no desktop e em cards por dia em telas móveis/intermediárias, seguindo a lista responsiva de Notícias.
- Padronizar o alvo e o desenho dos ícones de ação entre Cardápios e Relatórios.
- Corrigir a exibição do suco no modal de visualização do cardápio e limitar a prévia móvel a quatro linhas, com reticências.
- Atualizar a documentação operacional e de banco de dados, incluindo persistência para o status manual e para o impacto informado.

## Capabilities

### New Capabilities
- `status-restaurante`: consulta pública e alteração autenticada do estado manual do restaurante.
- `impacto-restaurante`: edição e acúmulo automático do total de refeições servidas, com exibição pública do impacto.
- `painel-operacional`: apresentação e controles operacionais coerentes nos painéis de Caixa e Nutricionista.
- `cardapio-nutricionista`: prévia compacta e modal completo de leitura do cardápio.

### Modified Capabilities
- `painel-gestor`: remover o texto do percentual de fichas sem remover a barra ou os valores entregues/capacidade.

## Impact

Afeta a interface dos painéis de Caixa, Nutricionista e Gestor, o cabeçalho e a página inicial públicos, as APIs e a persistência do status, do total acumulado e dos fechamentos diários, o modal e a lista semanal de cardápios, e a documentação de operação e configuração do banco. A regra existente de percentuais registrada em `frontend/specs/009-correcoes-paineis-e-cardapios` será substituída para estes painéis: as barras continuam visíveis, mas o texto percentual deixa de ser exibido.
