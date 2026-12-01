# Spec Delta

## ADDED Requirements

### Requirement: Gerar automaticamente o cardápio da semana

O sistema SHALL gerar os cinco slots de refeições de uma semana, de segunda a sexta, selecionando refeições distintas que estejam associadas a cardápios de semanas anteriores já persistidos no banco local. A geração SHALL NOT obter nem compor refeições por meio de APIs externas, serviços de recomendação ou IA. A rota interna autenticada é apenas o comando de geração e a persistência do resultado.

#### Scenario: Gerar cardápio para semana existente
- **WHEN** a Nutricionista solicita a geração para uma data da semana
- **THEN** o sistema normaliza a data para a segunda-feira correspondente e persiste cinco refeições distintas nos slots de segunda a sexta
- **AND** cada refeição selecionada está associada a pelo menos um cardápio histórico cuja data seja anterior à semana de destino
- **AND** substitui qualquer refeição anteriormente associada a esses slots
- **AND** preserva os valores de desperdício e fichas vendidas já registrados naquela semana

#### Scenario: Gerar cardápio para semana sem registro
- **WHEN** a Nutricionista solicita a geração para uma semana ainda inexistente
- **THEN** o sistema cria a semana e associa as cinco refeições selecionadas aos slots corretos
- **AND** mantém as métricas semanais sem valores registrados, conforme os padrões atuais de semana

#### Scenario: Histórico insuficiente
- **WHEN** a aplicação inicia e o histórico local não contém cinco refeições distintas elegíveis
- **THEN** o backend preenche uma semana anterior com sugestões de refeições associadas a slots de cardápio
- **AND** não cria associações ou composições duplicadas quando a aplicação reinicia
- **AND** a geração seleciona as sugestões pelo mesmo fluxo de leitura do histórico local

#### Scenario: Refeições avulsas não são histórico
- **WHEN** existem refeições cadastradas que nunca foram associadas a uma semana anterior à semana de destino
- **THEN** essas refeições não são elegíveis para a geração

#### Scenario: Autorização da geração
- **WHEN** uma requisição sem autenticação ou feita por papel diferente de Nutricionista acessa a operação de geração
- **THEN** a API rejeita a requisição segundo as respostas e regras de segurança já adotadas

#### Scenario: Falha ao gerar
- **WHEN** o histórico continua insuficiente ou ocorre uma falha ao persistir o cardápio
- **THEN** o sistema retorna um erro tratável e não deixa uma semana parcialmente substituída

### Requirement: Acionar geração no painel semanal de cardápios

A interface `/painel-nutricionista-cardapio` SHALL apresentar “Gerar Cardápio” ao lado do controle “ANTERIOR” e permitir à Nutricionista solicitar a geração para a semana atualmente selecionada no painel. A tela de gerenciamento diário SHALL deixar de apresentar essa ação.

#### Scenario: Gerar a semana selecionada
- **WHEN** a Nutricionista aciona “Gerar Cardápio” no painel semanal
- **THEN** a interface solicita ao backend a geração para a semana indicada pelo período selecionado
- **AND** atualiza os cardápios e indicadores da semana com os dados persistidos pelo backend
- **AND** informa sucesso ou falha sem alterar o período selecionado

#### Scenario: Gerar após navegar para outra semana
- **WHEN** a Nutricionista navega com “ANTERIOR” ou “PRÓXIMO” e depois aciona “Gerar Cardápio”
- **THEN** a solicitação usa a semana atualmente exibida, não a semana anterior ou a data do último formulário diário aberto

#### Scenario: Geração em andamento
- **WHEN** a solicitação está em andamento
- **THEN** o botão junto a “ANTERIOR” indica carregamento e impede solicitações duplicadas até a resposta
