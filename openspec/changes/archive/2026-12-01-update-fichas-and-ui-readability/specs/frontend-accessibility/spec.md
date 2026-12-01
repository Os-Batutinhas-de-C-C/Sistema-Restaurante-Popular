# Spec Delta

## ADDED Requirements

### Requirement: Legibilidade dos controles de localização e período
O portal SHALL apresentar os botões da seção de localização e o rótulo do seletor de período com texto de pelo menos 14 px, mantendo legibilidade em telas estreitas; o botão do calendário SHALL ter fundo branco e ícone com contraste visível.

#### Scenario: Usar botões de localização
- **WHEN** uma pessoa visualiza a seção de localização na página principal
- **THEN** os botões de contato e localização exibem rótulos legíveis com texto de pelo menos 14 px

#### Scenario: Usar o seletor de período
- **WHEN** uma pessoa visualiza o seletor de intervalo de datas
- **THEN** o rótulo “Selecione o período” tem texto de pelo menos 14 px e o ícone do calendário aparece sobre um botão branco com contraste visível

#### Scenario: Exibir controles em tela estreita
- **WHEN** a página é visualizada em uma tela estreita a partir de 360 px
- **THEN** os rótulos permanecem legíveis sem corte nem rolagem horizontal causada pelos controles

