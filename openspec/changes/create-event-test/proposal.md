# Proposal

## Why

A tela de Cadastro de Local do Evento (`/event/new`, implementada em `EventoFormComponent`) já possui testes unitários em Angular/Vitest e integração com `POST /api/eventos`, mas ainda carece de testes End-to-End (E2E) que validem o fluxo completo no navegador. Criar testes E2E tradicionais com Cypress garante a verificação automatizada do caminho feliz e da exibição das mensagens de validação no formulário real, sem depender de bibliotecas externas de IA.

## What Changes

- Configurar o runner E2E Cypress no projeto `frontend-e2e/` (reutilizando `cypress` e `@nx/cypress` já presentes no `package.json` e `nx.json`), apontando para `http://localhost:4200` e resolvendo a colisão do target `e2e` com o scaffold inicial de Playwright em `frontend-e2e/`.
- Criar a suíte de testes E2E `frontend-e2e/src/e2e/event-registration.cy.ts` utilizando **exclusivamente** a sintaxe tradicional do Cypress (`cy.get()`, `cy.contains()`, `.should()`, etc.) e seletores CSS convencionais (`#evento-nome`, `#evento-endereco`, `#evento-capacidade`, `#evento-data`, `.submit-button`, `.status-success`, `#evento-*-error` / `.field-error`), cobrindo:
  - **Cenário de sucesso**: navegar até `/event/new`, preencher Nome, Endereço, Capacidade e Data, clicar no botão de submeter e verificar que a submissão ocorreu com sucesso (`POST /api/eventos` retornando `201` e mensagem `.status-success` visível).
  - **Cenário de erro**: navegar até `/event/new`, submeter o formulário vazio e verificar por asserções que as mensagens nativas de validação aparecem na tela.

## Capabilities

### New Capabilities

- `event-registration-e2e`: Cobertura E2E tradicional com Cypress para o fluxo de Cadastro de Eventos (`/event/new`), validando submissão bem-sucedida e exibição de mensagens de erro de validação em submissão vazia sem dependências externas de IA.

### Modified Capabilities

<!-- Nenhuma capacidade existente tem seus requisitos alterados. -->

## Impact

- **Projeto E2E (`frontend-e2e/`)**:
  - `frontend-e2e/cypress.config.ts` (novo arquivo de configuração Cypress).
  - `frontend-e2e/src/support/e2e.ts` (novo arquivo de suporte Cypress).
  - `frontend-e2e/src/e2e/event-registration.cy.ts` (nova suíte E2E Cypress para `/event/new`).
  - `frontend-e2e/tsconfig.json` e `frontend-e2e/eslint.config.mjs` (inclusão dos tipos/regras para `.cy.ts` e Cypress).
  - `frontend-e2e/playwright.config.mts` e `frontend-e2e/src/example.spec.ts` (remoção ou substituição do scaffold de exemplo do Playwright para evitar conflito no target `e2e`).
- **Código de produção (`frontend/` e `api/`)**: Nenhuma alteração planejada.
- **Dependências**: Nenhuma biblioteca externa de IA ou novo pacote de runtime será adicionado.
