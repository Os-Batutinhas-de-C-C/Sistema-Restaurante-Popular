# Cobertura Selenium do frontend

Execute **npm run test:system** a partir de **frontend**. A suíte usa o Chrome em modo headless, inicia o Next e uma API de teste em portas locais livres e recria os dados fictícios antes de cada cenário. Com outro **next dev** ativo neste checkout, encerre-o antes de rodar a suíte.

O relatório **test-reports/selenium/report.json** registra os cenários, o número de rotas verificadas e as rotas sem cenário aprovado. A descoberta compara as páginas do App Router com a lista de rotas declaradas nos testes. Uma página nova exige um cenário associado. Rotas dinâmicas contam pelo padrão da rota, com exemplos testados por data ou ID.

| Rota | Comportamentos exercitados |
| --- | --- |
| / | Redirecionamento para o portal público. |
| /mainPage | Contagem e barra de fichas restantes, cardápio por dia, carrossel de avisos, expansão das orientações, localização, fonte, contraste persistente e interface a 360 px. Programação de oficinas, lotação, encerramento de inscrições, inscrição, rejeição de duplicidade, consulta e cancelamento. |
| /login | Credencial inválida, exibição de senha, retorno da recuperação indisponível, login por perfil, bloqueio de páginas protegidas e saída da conta. |
| /painelCliente | Validação e envio da mensagem pública que aparece na caixa de mensagens. |
| /painel-caixa | Consulta e atualização do total de fichas, limite diário e reflexo no portal. |
| /painel-nutricionista | Indicadores, confirmação de fechamento, atualização do impacto e registro de desperdício conforme o dia. |
| /painel-nutricionista-cardapio | Visualização da refeição, mudança da semana, lista pendente, geração em semana vazia e preenchida e erro de histórico insuficiente. |
| /painel-nutricionista-cardapio/gerenciar/[data] | Consulta do histórico, cópia de refeição, salvamento e conferência do resultado na lista semanal. |
| /painel-nutricionista-estoque | Busca, cadastro, alteração de quantidade e exclusão de insumo. |
| /painel-nutricionista-mensagens | Abertura e exclusão da mensagem enviada no portal e filtro de período. |
| /painel-nutricionista-noticias | Visualização, publicação, exclusão e filtro de período de avisos. |
| /painel-nutricionista-relatorio | Redirecionamento da URL antiga para a página de relatórios. |
| /painel-nutricionista-relatorios | Erro de permissão retornado pela API para o Gestor. Edição de fichas e desperdício, filtro por período, download CSV e janela de impressão para a Nutricionista. |
| /painel-gestor | Login e isolamento de perfil, indicadores operacionais, atualização, navegação e acesso ao perfil. |
| /painel-gestor/oficinas-ou-cursos | Listagem, filtro, limpeza de filtro, consulta e cancelamento de inscritos e remoção de evento. |
| /painel-gestor/oficinas-ou-cursos/novo | Validação do instrutor, criação e publicação do evento. |
| /painel-gestor/oficinas-ou-cursos/[id]/editar | Edição de evento, confirmação de reagendamento com conflitos e conferência do resultado. |
| /painel-gestor/oficinas-ou-cursos/[id]/frequencia | Bloqueio antes do início, busca de inscritos, seleção individual e em lote, gravação, persistência e download em PDF. |
| /meuPerfil | Alteração de nome, troca de e-mail e senha e autenticação com as credenciais atualizadas. |

O percentual do relatório mede páginas verificadas. A matriz explicita os fluxos de interface exercitados. Persistência no PostgreSQL, autorização real da API Spring, entrega de e-mails e o serviço externo VLibras exigem verificações próprias.
