# Design — Página inicial e Nosso Impacto

## Organização

A grade de informações reúne quatro cards: fichas presenciais, funcionamento, tarifa/acesso e Nosso Impacto. Usa quatro colunas a partir de 1200 px, duas a partir de 768 px e uma coluna em telas menores. Os cards têm borda, fundo branco e dimensões consistentes, inspirados na referência visual do Restaurante Popular de Vitória. A seção de localização conserva sua posição inferior após Oficinas ou Cursos.

## Integração

- `FichasHoje` destaca fichas restantes, informa a capacidade total e representa a proporção ainda disponível com uma barra, sem legenda percentual.
- O cabeçalho usa `consultarStatusRestaurante`; a regra de horário e a substituição manual são responsabilidade da API.
- `ImpactoRestaurante` usa `consultarImpactoRestaurante`, atualiza periodicamente e diferencia carregamento, falha e total ainda não informado.
- O total acumulado do card Nosso Impacto usa fonte maior e laranja, centralizado no espaço disponível, com “Refeições servidas” em negrito logo abaixo, seguindo a referência do Restaurante Popular de Vitória.
- Cada card, incluindo Nosso Impacto, mantém seu próprio contorno e sombra; o contêiner do grupo de indicadores não desenha outra borda ao redor deles.
- Todos os cards da seção de indicadores elevam-se levemente e realçam borda e sombra no hover, sem deslocar o layout. Nosso Impacto usa realce laranja; os outros cards, azul. A animação não é aplicada quando `prefers-reduced-motion` está ativo.
- A navbar contém Notícias, Cardápio, Oficinas ou Cursos e Localização, nessa ordem. Em telas com rolagem horizontal, centraliza o link selecionado para manter visíveis os destinos próximos nos dois lados.

## Conteúdo

O card de localização reutiliza endereço e ações existentes do portal na seção inferior já existente. O total de impacto vem exclusivamente do backend, com separadores numéricos pt-BR. A ausência de valor não deve ser representada por zero.
