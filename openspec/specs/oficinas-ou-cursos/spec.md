# oficinas-ou-cursos Specification

## Purpose

Permitir que Gestores publiquem e administrem Oficinas ou Cursos e que visitantes consultem a programação, façam inscrições e gerenciem suas vagas no Portal do Cidadão.

## Requirements

### Requirement: Campos obrigatórios do evento

Cada evento SHALL exigir título (`title`), tipo, vagas, descrição, data, horário, local, instrutor e custo. O horário SHALL conter início e fim. O tipo SHALL ser Oficina ou Curso e o custo SHALL ser a classificação Pago ou Gratuito.

#### Scenario: Título e descrição

- **WHEN** o Gestor cadastra ou edita um evento
- **THEN** o título aceita até 60 caracteres e pode coincidir com o de outro evento
- **AND** a descrição é obrigatória e aceita texto sem limite de negócio de caracteres

#### Scenario: Local e instrutor

- **WHEN** o Gestor digita local e instrutor
- **THEN** ambos são convertidos para maiúsculas com acentos e aceitam até 150 caracteres cada
- **AND** local aceita texto livre com números e pontuação
- **AND** instrutor aceita apenas letras, incluindo acentuadas, e espaços, com rejeição de números, hífens, apóstrofos e demais pontuações

#### Scenario: Campos ausentes ou inválidos

- **WHEN** algum campo obrigatório está ausente, excede o limite ou contém um valor inválido
- **THEN** a gravação é recusada, o formulário indica os erros e mantém os valores preenchidos

### Requirement: Horário e ciclo do evento

O sistema SHALL interpretar data, horário de início e horário de fim em `America/Fortaleza`, como um intervalo único no mesmo dia. O fim SHALL ser posterior ao início. O Gestor SHALL poder cadastrar e editar eventos até o encerramento, quando a remoção passa a ser a única operação de alteração do evento.

#### Scenario: Cadastrar evento com intervalo válido

- **WHEN** um Gestor cadastra um evento cujo horário de fim ainda está no futuro e o intervalo é válido
- **THEN** o sistema aceita o cadastro em qualquer dia da semana, inclusive fins de semana
- **AND** eventos distintos podem ocupar o mesmo período

#### Scenario: Rejeitar intervalo inválido ou encerrado

- **WHEN** o Gestor informa fim igual ou anterior ao início, ou tenta gravar uma programação que já terminou
- **THEN** o sistema rejeita a gravação

#### Scenario: Editar um evento existente

- **WHEN** o Gestor tenta editar um evento que já terminou
- **THEN** o evento bloqueia a edição e continua disponível para consulta e remoção na lista de gerenciamento

### Requirement: Gerenciamento de Oficinas ou Cursos

O sistema SHALL disponibilizar uma lista de gerenciamento e páginas de cadastro e edição. As rotas administrativas SHALL exigir o papel Gestor; a lista SHALL manter largura e espaçamentos responsivos para separar os dados do evento das ações.

#### Scenario: Filtrar e ordenar a lista
- **WHEN** o Gestor abre a lista
- **THEN** a lista inclui eventos encerrados por padrão e ordena por data e horário de início em ordem crescente
- **AND** permite filtrar por data, horário de início e horário de fim

#### Scenario: Abrir a lista de inscritos
- **WHEN** o Gestor solicita as inscrições de um evento salvo
- **THEN** um diálogo mostra a lista com CPF, data de nascimento e e-mail completos de cada inscrito
- **AND** o formulário permanece dedicado aos dados do evento

#### Scenario: Remover um evento
- **WHEN** o Gestor solicita a remoção de um evento
- **THEN** o sistema pede confirmação
- **AND** ao confirmar, remove definitivamente o evento e suas inscrições

#### Scenario: Abrir o gerenciamento com outro papel
- **WHEN** um visitante ou uma pessoa autenticada com outro papel acessa o gerenciamento ou suas operações administrativas
- **THEN** o sistema exige autenticação de Gestor e protege os dados de inscritos e as operações de alteração

#### Scenario: Acessar oficinas pelo menu do Gestor
- **WHEN** o Gestor abre o menu de navegação
- **THEN** o item aparece como “Oficinas”, com ícone de calendário visível, e abre o gerenciamento

#### Scenario: Gerenciar evento em desktop
- **WHEN** o Gestor consulta a lista de eventos em desktop
- **THEN** as informações do evento e seus controles aparecem alinhados em áreas distintas, com espaçamento suficiente

#### Scenario: Gerenciar evento em tela estreita
- **WHEN** o Gestor consulta a lista de eventos em tela móvel
- **THEN** os controles se reorganizam abaixo dos dados do evento, sem sobreposição ou rolagem horizontal

### Requirement: Capacidade e vagas restantes

A capacidade SHALL ser um inteiro positivo sem teto de negócio. As vagas restantes SHALL resultar da capacidade menos as inscrições ativas. O Gestor SHALL poder aumentar a capacidade e somente poderá diminuí-la enquanto o evento estiver editável e estiver sem inscrições ativas.

#### Scenario: Alterar a capacidade

- **WHEN** o Gestor tenta reduzir a capacidade de um evento com pelo menos uma inscrição ativa
- **THEN** a gravação é rejeitada e as vagas e inscrições permanecem disponíveis com os valores anteriores

#### Scenario: Disponibilizar vagas após alteração

- **WHEN** o Gestor aumenta a capacidade de um evento editável ou uma inscrição é cancelada antes do início
- **THEN** a contagem de vagas restantes reflete os novos dados confirmados

#### Scenario: Concorrência pela última vaga

- **WHEN** múltiplas pessoas solicitam a última vaga simultaneamente
- **THEN** a capacidade limita a confirmação a uma inscrição e as demais solicitações recebem indicação de lotação

### Requirement: Programação pública de Oficinas ou Cursos

O Portal do Cidadão SHALL mostrar Oficinas ou Cursos em uma seção da página inicial, integrada à navegação pública e responsiva. A listagem mantém os eventos não encerrados em ordem cronológica, com os campos e vagas definidos no contrato.

#### Scenario: Consultar a programação sem login
- **WHEN** um visitante abre o Portal do Cidadão
- **THEN** a seção mostra os eventos programados e em andamento, com os nove campos e os dois totais de vagas
- **AND** os dados dos inscritos ficam disponíveis somente pelo gerenciamento do Gestor

#### Scenario: Acompanhar início e fim
- **WHEN** um evento atinge o início
- **THEN** a listagem mantém o evento com indicação de inscrições encerradas
- **AND** quando o evento atinge o fim, ele sai da listagem pública

#### Scenario: Acessar oficinas pelo cabeçalho público
- **WHEN** a pessoa seleciona “Oficinas” na navegação do Portal do Cidadão
- **THEN** a página desloca a visualização até a seção de programação de oficinas
- **AND** mantém o cabeçalho público compartilhado do site, sem duplicá-lo dentro da seção

#### Scenario: Exibir programação em telas diferentes
- **WHEN** a pessoa consulta a programação em tela móvel ou desktop
- **THEN** títulos, dados do evento e ações ficam agrupados em cartões legíveis e responsivos
- **AND** a superfície pública usa fundo branco, cabeçalho com marcador circular azul e uma divisória entre programação e inscrições

### Requirement: Inscrição de visitante

Antes do início, o visitante SHALL poder solicitar inscrição sem login em um diálogo pelo botão “Inscrever-se”. O formulário SHALL exigir CPF, data de nascimento e e-mail. Uma inscrição aceita SHALL ser confirmada imediatamente na tela.

#### Scenario: Validar os dados do visitante

- **WHEN** o visitante preenche os dados
- **THEN** o formulário formata o CPF automaticamente e a API verifica seus dígitos verificadores
- **AND** a data de nascimento é válida e o sistema aceita qualquer idade, com e-mail válido que pode ser usado também por outros CPFs

#### Scenario: Aplicar as regras de disponibilidade

- **WHEN** o visitante tenta se inscrever após o início, com o evento lotado, ou com uma inscrição ativa do mesmo CPF no evento ou em outro que se sobreponha
- **THEN** o sistema informa o motivo e protege as inscrições existentes

#### Scenario: Aceitar horários consecutivos

- **WHEN** um evento começa no mesmo instante em que outro termina
- **THEN** a regra de sobreposição permite ao mesmo CPF se inscrever em ambos se houver vaga e os prazos estiverem abertos

#### Scenario: Validar sobreposição em inscrições simultâneas

- **WHEN** duas solicitações com o mesmo CPF tentam obter vagas em eventos sobrepostos
- **THEN** somente uma inscrição é confirmada

### Requirement: Consulta e cancelamento de inscrições

O Portal do Cidadão SHALL oferecer “Minhas inscrições” em linha no fim da página inicial. O visitante SHALL consultar as próprias inscrições ativas mediante CPF e data de nascimento. O visitante e o Gestor SHALL poder cancelar uma inscrição somente antes do início do evento.

#### Scenario: Consultar inscrições próprias

- **WHEN** a pessoa informa CPF e data de nascimento na seção
- **THEN** a lista mostra inscrições correspondentes em eventos que ainda não terminaram
- **AND** eventos em andamento ficam visíveis com o cancelamento desabilitado

#### Scenario: Cancelar e se inscrever novamente

- **WHEN** o visitante cancela uma inscrição própria pela lista ou o Gestor cancela uma inscrição em seu diálogo antes do início
- **THEN** o sistema remove a inscrição ativa e libera a vaga
- **AND** o mesmo CPF pode se inscrever novamente se houver vaga, prazo e compatibilidade de horários

#### Scenario: Bloquear cancelamento fora do prazo

- **WHEN** uma tentativa de cancelamento manual chega no início ou depois dele
- **THEN** o sistema rejeita a operação para visitante e Gestor

### Requirement: Reagendamento com inscrições

O sistema SHALL manter as inscrições ao editar a data ou o horário de um evento, salvo as inscrições que entram em conflito com outro evento do mesmo CPF. Se houver conflito, o sistema SHALL informar o Gestor e pedir confirmação antes de gravar a alteração e remover as inscrições conflitantes do evento reagendado.

#### Scenario: Reagendar sem conflito

- **WHEN** um Gestor salva um novo horário válido para um evento editável e nenhum inscrito passa a ter sobreposição
- **THEN** o evento é atualizado e todas as inscrições acompanham o novo horário

#### Scenario: Reagendar com conflito

- **WHEN** um novo horário causa sobreposição para um ou mais CPFs
- **THEN** o Gestor recebe a quantidade de inscrições a remover e pode confirmar ou desistir
- **AND** só a confirmação válida aplica o novo horário, remove as inscrições conflitantes do evento reagendado e atualiza suas vagas restantes

#### Scenario: Alterar a lista de conflitos antes da confirmação

- **WHEN** as inscrições conflitantes mudam entre o aviso e a confirmação
- **THEN** o sistema solicita uma nova confirmação para a lista atual antes de gravar

### Requirement: Acesso e dados da lista de frequência

O Gestor SHALL abrir a lista de frequência de um evento pela tela de gerenciamento e pelo diálogo de inscritos. A lista SHALL apresentar todos os inscritos em ordem de inscrição, com CPF no formato `000.000.000-00`, data de nascimento no formato `dd/MM/yyyy` e e-mail, exibindo “Não informado” se não houver e-mail. Somente o papel Gestor SHALL acessar a frequência.

#### Scenario: Abrir a frequência pelos dois acessos
- **WHEN** o Gestor aciona “Lista de frequência” na linha do evento ou no diálogo de inscritos
- **THEN** o sistema abre a frequência vinculada ao evento selecionado e carrega seus inscritos

#### Scenario: Formatar e ordenar os inscritos
- **WHEN** o Gestor consulta a lista de frequência
- **THEN** os inscritos aparecem da inscrição mais antiga à mais recente, com CPF em `000.000.000-00` e nascimento em `dd/MM/yyyy`

#### Scenario: Evento sem inscritos
- **WHEN** o Gestor abre a frequência de um evento sem inscritos
- **THEN** o sistema exibe o estado vazio e mantém os botões de salvar e exportar desabilitados

#### Scenario: Restringir acesso
- **WHEN** uma pessoa sem sessão válida de Gestor tenta abrir a frequência ou consultar seus dados
- **THEN** a página ou API bloqueia o acesso conforme as regras de autenticação e autorização do módulo

### Requirement: Marcação e persistência da frequência

Cada inscrição SHALL ter frequência Presente ou Ausente, iniciando como Ausente. O Gestor SHALL poder editar e salvar a frequência a partir do início do evento, inclusive após seu encerramento; antes do início, a edição e o salvamento SHALL ficar bloqueados.

#### Scenario: Estado inicial e resumo
- **WHEN** o Gestor abre a lista de frequência
- **THEN** inscrições sem marcação anterior aparecem como Ausente, com a caixa de Presente desmarcada
- **AND** o resumo calcula automaticamente inscritos, presentes e ausentes

#### Scenario: Salvar frequência no horário permitido
- **WHEN** o Gestor salva alterações no horário de início ou depois dele
- **THEN** o sistema persiste os estados dos inscritos do evento no banco e mantém o resumo atualizado

#### Scenario: Corrigir frequência após o encerramento
- **WHEN** o Gestor altera e salva a frequência de um evento encerrado
- **THEN** o sistema persiste a correção e a disponibiliza nas consultas e exportações seguintes

#### Scenario: Bloquear edição antes do início
- **WHEN** o horário atual em `America/Fortaleza` é anterior ao início do evento
- **THEN** o sistema permite consultar os inscritos, mas bloqueia alteração e salvamento da frequência

### Requirement: Busca e ações em lote da frequência

O Gestor SHALL poder filtrar visualmente inscritos por CPF, com ou sem formatação, ou por e-mail, e marcar ou desmarcar todos os inscritos do evento em lote. A busca SHALL afetar somente a visualização; as ações em lote SHALL sempre abranger todos os inscritos.

#### Scenario: Buscar por CPF ou e-mail
- **WHEN** o Gestor informa um CPF formatado ou não, ou um e-mail no campo de busca
- **THEN** a lista exibe os inscritos correspondentes sem alterar a frequência dos demais

#### Scenario: Marcar ou desmarcar todos com busca ativa
- **WHEN** o Gestor aciona “Marcar todos” ou “Desmarcar todos” enquanto há uma busca ativa
- **THEN** o sistema aplica Presente ou Ausente a todos os inscritos do evento, inclusive os que não aparecem no resultado filtrado

### Requirement: Exportação da lista de frequência em PDF

O Gestor SHALL poder baixar em PDF a frequência consolidada de uma oficina ou curso. O documento SHALL incluir os dados completos do evento, todos os inscritos e seus estados salvos, o resumo quantitativo e nenhum campo de assinatura.

#### Scenario: Exportar a lista completa com busca ativa
- **WHEN** o Gestor exporta a lista enquanto há uma busca ativa
- **THEN** o PDF inclui todos os inscritos, sem aplicar o filtro visual

#### Scenario: Conteúdo do PDF
- **WHEN** o Gestor baixa a frequência consolidada
- **THEN** o PDF inclui título, tipo, data, horários, local e instrutor do evento
- **AND** apresenta todos os inscritos em ordem de inscrição, com CPF em `000.000.000-00`, nascimento em `dd/MM/yyyy`, e-mail ou “Não informado” e status de cada inscrito
- **AND** apresenta totais de inscritos, presentes e ausentes, sem campo de assinatura

#### Scenario: Evento sem inscritos
- **WHEN** o Gestor abre a frequência de um evento sem inscritos
- **THEN** o sistema exibe o estado vazio e mantém a exportação em PDF desabilitada

### Requirement: Uso de componentes MUI nas telas de oficinas

As telas SHALL usar propriedades suportadas pelos componentes MUI. Propriedades CSS de flexbox, como `justifyContent` e `alignItems`, SHALL ser passadas por `sx` quando usadas em `Stack`, sem vazarem como atributos DOM.

#### Scenario: Renderização das telas sem avisos de propriedade
- **WHEN** o Painel Gestor, a programação pública ou o gerenciamento de eventos é renderizado
- **THEN** propriedades de layout MUI não são encaminhadas ao DOM como atributos desconhecidos
