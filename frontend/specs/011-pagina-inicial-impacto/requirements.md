# Requisitos — Página inicial e Nosso Impacto

## Objetivo

Apresentar as informações práticas do Restaurante Popular em cards responsivos na página inicial e publicar o total acumulado de refeições servidas mantido pela Nutricionista.

## Requisitos funcionais

### RF001 — Cards operacionais

A página inicial deve apresentar fichas, horários de funcionamento, tarifa/acesso e Nosso Impacto em uma grade de cards com hierarquia visual consistente. Em telas largas, a grade usa quatro colunas; em telas intermediárias, duas colunas; em telas móveis, uma coluna vertical. A localização permanece na seção inferior que já ocupava, depois de Oficinas ou Cursos. O conteúdo e as ações permanecem disponíveis sem rolagem horizontal.

### RF002 — Fichas do dia

O card de fichas destaca quantas fichas ainda restam no dia, informa a capacidade total e exibe uma barra proporcional à quantidade restante sobre a capacidade. Não exibe texto percentual nem usa como valor principal a contagem de fichas vendidas.

### RF003 — Status público

O cabeçalho consulta o estado efetivo pela API pública de status do restaurante, incluindo a origem automática ou manual no contrato. Durante carregamento ou falha, não afirma que o restaurante está aberto ou fechado.

### RF004 — Nosso Impacto

O card “Nosso Impacto” consulta o total acumulado salvo e apresenta o número formatado em pt-BR com alto destaque visual, em laranja e centralizado, seguido do rótulo “Refeições servidas” em fonte destacada e ampliada. O card mantém seu contorno e sombra individuais; o contêiner externo do grupo de indicadores não deve adicionar uma borda ao redor de todos os cards. Antes do primeiro cadastro, apresenta uma mensagem informativa sem inventar um valor. Em falha de rede, informa que não conseguiu carregar os dados.

### RF005 — Ordem e rolagem da navegação pública

Os links da navbar devem seguir a ordem das seções vinculadas na página: Notícias, Cardápio, Oficinas ou Cursos e Localização. A navbar não deve incluir links para Fichas ou Orientações. Em larguras com rolagem horizontal, selecionar qualquer link deve centralizá-lo na faixa e mostrar os itens vizinhos à esquerda e à direita conforme o espaço disponível.

### RF006 — Destaque interativo dos indicadores principais

Todos os cards da seção de indicadores — Fichas, Funcionamento, Tarifa e Acesso e Nosso Impacto — devem ganhar destaque visual ao passar o ponteiro, com elevação suave, sombra e realce de borda sem alterar o espaço ocupado no layout. Nosso Impacto mantém o realce laranja e os demais cards usam azul. A animação deve respeitar a preferência do dispositivo por redução de movimento.

## Acessibilidade e responsividade

- Usar títulos semânticos e conteúdo legível por leitores de tela.
- Manter grade sem rolagem horizontal a partir de 360 px.
- Não comunicar status exclusivamente por cor.
