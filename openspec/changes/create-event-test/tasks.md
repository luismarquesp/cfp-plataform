# Tasks

## 1. Configuração do Cypress em `frontend-e2e`

- [ ] 1.1 Criar `frontend-e2e/cypress.config.ts` configurado com `baseUrl: 'http://localhost:4200'`, `specPattern: 'src/e2e/**/*.cy.ts'` e `supportFile: 'src/support/e2e.ts'` (utilizando `nxE2EPreset` de `@nx/cypress/plugins/cypress-preset` com `webServerCommands` para `frontend:serve`), e criar `frontend-e2e/src/support/e2e.ts`; verificar executando `npx nx show project frontend-e2e --json` sem erros de configuração.
- [ ] 1.2 Remover o scaffold de exemplo do Playwright (`frontend-e2e/playwright.config.mts` e `frontend-e2e/src/example.spec.ts`), atualizar `frontend-e2e/tsconfig.json` adicionando `"cypress"` em `compilerOptions.types` e `"src/**/*.cy.ts"` em `include`, e ajustar `frontend-e2e/eslint.config.mjs` para arquivos `.cy.ts` sem regras de Playwright; verificar executando `npx nx lint frontend-e2e` com saída zero.

## 2. Suíte E2E tradicional de Cadastro de Eventos (`/event/new`)

- [ ] 2.1 Criar `frontend-e2e/src/e2e/event-registration.cy.ts` com o **cenário de sucesso**: navegar até `/event/new` com `cy.visit('/event/new')`, interceptar `POST /api/eventos` como spy (`cy.intercept('POST', '/api/eventos').as('createEvento')`), preencher `#evento-nome`, `#evento-endereco`, `#evento-capacidade` e `#evento-data`, clicar em `button.submit-button`, aguardar `@createEvento` confirmando status `201` e verificar com `cy.get('.status-success').should('be.visible')` e `cy.contains()` que o evento foi cadastrado com sucesso; confirmar que apenas sintaxe tradicional do Cypress é usada.
- [ ] 2.2 Adicionar em `frontend-e2e/src/e2e/event-registration.cy.ts` o **cenário de erro**: navegar até `/event/new`, verificar `cy.get('button.submit-button').should('be.disabled')`, submeter o formulário vazio com `cy.get('form').submit()` e verificar com `cy.get()` / `cy.contains()` / `.should('be.visible')` a exibição das mensagens obrigatórias em `#evento-nome-error`, `#evento-endereco-error`, `#evento-capacidade-error` e `#evento-data-error`; confirmar que nenhuma biblioteca externa de IA foi importada.

## 3. Verificação da suíte E2E e integridade do projeto

- [ ] 3.1 Executar `npx nx e2e frontend-e2e` (contra `frontend:serve` + `api:serve`) e verificar que todos os cenários de `frontend-e2e/src/e2e/event-registration.cy.ts` passam sem falhas.
- [ ] 3.2 Executar `npx nx lint frontend-e2e` e `npx nx test frontend --testFile=evento-form.component.spec.ts` para confirmar que o lint de `frontend-e2e` e os testes unitários existentes de `EventoFormComponent` continuam passando intactos.
