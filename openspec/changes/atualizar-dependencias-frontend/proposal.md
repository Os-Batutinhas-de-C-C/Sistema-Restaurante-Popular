# Proposal

## Why

O frontend mantém suas dependências diretas e transitivas registradas em `frontend/package.json` e `frontend/package-lock.json`, mas precisa de uma revisão coordenada para continuar instalável e compatível com sua aplicação Next.js/React e suas ferramentas de desenvolvimento. Atualizar o conjunto com validação reduz riscos de incompatibilidade e mantém a manutenção do frontend previsível.

## What Changes

- Revisar e atualizar as dependências de produção e desenvolvimento do frontend para versões atuais e suportadas, incluindo as dependências transitivas resolvidas pelo npm.
- Alinhar a versão do Node.js usada pelo devcontainer aos requisitos da stack atualizada e declarar a faixa suportada pelo frontend.
- Tratar mudanças incompatíveis necessárias em código ou configuração para preservar os comandos e fluxos existentes do frontend.
- Sincronizar `package.json` e `package-lock.json` e confirmar que uma instalação limpa, lint, testes e build funcionam.
- Não adicionar bibliotecas ou alterar funcionalidades do produto como parte da atualização.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

Nenhuma. A mudança é manutenção de dependências e ferramentas; não altera requisitos de comportamento documentados.

## Impact

- Arquivos de dependências e configuração em `frontend/`, incluindo `package.json`, `package-lock.json`, devcontainer, Next.js, React, MUI, ESLint e Jest.
- Código de aplicação e testes do frontend somente onde uma atualização incompatível exigir ajustes para preservar os fluxos existentes.
- Instalação e integração contínua do frontend, que deverão continuar reproduzíveis com npm.
