# Requisitos — Correções visuais e de navegação dos painéis

## Objetivo

Corrigir inconsistências visuais e de navegação identificadas nos painéis da Nutricionista, do Caixa e na tela administrativa de Cardápios, preservando os contratos atuais da API e o padrão visual já utilizado no frontend.

## Decisões confirmadas pelo solicitante

- A ficha do painel da Nutricionista deve usar os mesmos campos do Caixa: fichas entregues/capacidade no formato `77 / 300` e barra linear, sem texto percentual.
- O painel da Nutricionista não deve exibir o texto separado “Capacidade diária”.
- A página inicial pública deve informar quantas fichas ainda restam no dia; os painéis operacionais devem continuar mostrando fichas entregues/capacidade.
- O texto percentual deve ser removido dos indicadores de fichas, mantendo a barra de progresso.
- A tela de Cardápios não deve exibir um botão adicional de adicionar; os dias pendentes já devem permanecer visíveis para permitir a continuidade do fluxo pelo controle de edição existente.
- O menu do Caixa terá o item “Início”, apontando para `/painel-caixa`.

## Requisitos funcionais

### RF001 — Indicador de fichas no painel da Nutricionista

O cartão de fichas do painel da Nutricionista deve apresentar fichas entregues e capacidade na mesma linha, no formato `entregues / capacidade`, e uma barra linear de progresso, seguindo o padrão visual e semântico do cartão do Caixa. Não deve haver texto percentual nem uma linha separada com “Capacidade diária”.

### RF002 — Indicadores sem texto percentual nos painéis operacionais

Os painéis de Nutricionista/Gestor e Caixa devem apresentar fichas entregues/capacidade e a barra correspondente, sem texto percentual nem um rótulo de fichas restantes. Na página inicial pública, o indicador deve mostrar a quantidade restante, conforme RF005. Os indicadores de fichas não devem exibir texto percentual.

### RF003 — Exibição de dias pendentes

A tela de Cardápios deve exibir os cinco dias úteis da semana selecionada quando houver uma semana válida, inclusive quando não houver refeições cadastradas. Dias sem refeição devem mostrar “Pendente”. A ausência de refeição não deve ocultar a semana; a tela deve conservar os controles e ações existentes para continuar o fluxo de gerenciamento.

### RF004 — Início no menu do Caixa

O menu de navegação da variante Caixa deve conter o item “Início”, apontando para `/painel-caixa`, além do item “Sair” já existente. O item deve reutilizar o ícone e o comportamento de navegação do menu compartilhado.

### RF005 — Fichas restantes na página inicial pública

O card público de fichas deve destacar a quantidade de fichas ainda disponíveis no dia, e não a quantidade já vendida. Deve informar a capacidade total e representar na barra a proporção restante em relação a essa capacidade, sem exibir um percentual em texto.

## Restrições

- Não alterar endpoints, payloads, permissões ou regras de negócio do backend.
- Reutilizar componentes, serviços, ícones e estilos existentes sempre que possível.
- Preservar os estados de carregamento, vazio e erro.
- Manter navegação autenticada por `router.push`, sem recarregar a página.

## Critérios de aceitação

1. A ficha da Nutricionista exibe entregues/capacidade e barra linear quando os dados estão disponíveis, sem texto percentual.
2. A página inicial apresenta a quantidade restante e a capacidade total; os painéis operacionais apresentam entregues/capacidade. Nenhum desses indicadores exibe percentual textual.
3. Uma semana com dias vazios mostra os cinco dias e “Pendente”, sem botão adicional no cabeçalho.
4. O menu do Caixa exibe “Início” e navega para `/painel-caixa`.
