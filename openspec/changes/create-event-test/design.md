# Design

## Context

Veja `proposal.md` para a motivação da mudança.

No estado atual do repositório:
- O `package.json` raiz já possui `cypress` (`^16.0.0`) e `@nx/cypress` (`^24.0.6`), e o `nx.json` já registra o plugin `@nx/cypress/plugin` com `targetName: "e2e"`.
- Contudo, o projeto `frontend-e2e/` foi gerado com o scaffold padrão do Playwright (`playwright.config.mts`, `src/example.spec.ts`, `eslint.config.mjs` com `eslint-plugin-playwright`, `tsconfig.json` sem `"cypress"` em `types` e sem `**/*.cy.ts`), e não possui `cypress.config.ts`, `src/support/e2e.ts` nem `src/e2e/`.
- A rota `/event/new` renderiza `EventoFormComponent` (`frontend/src/app/evento/evento-form.component.ts` e `.html`), que utiliza Reactive Forms com `formControlName` e `id` explícitos (`#evento-nome`, `#evento-endereco`, `#evento-capacidade`, `#evento-data`), botão `.submit-button` com `[disabled]="isSubmitDisabled()"`, região `.status-feedback` / `.status-success` e spans `.field-error` (`#evento-*-error` com `role="alert"`).
- O serviço `EventoService` envia `POST /api/eventos`, redirecionado pelo `frontend/proxy.conf.json` para `http://localhost:3000`. O target `frontend:serve` declara `"dependsOn": ["api:serve"]`, iniciando frontend e backend em conjunto.

## Goals / Non-Goals

**Goals:**
- Habilitar a execução de testes Cypress tradicionais em `frontend-e2e/` com `cypress.config.ts` apontando para `http://localhost:4200` e `src/e2e/**/*.cy.ts`.
- Implementar `frontend-e2e/src/e2e/event-registration.cy.ts` cobrindo o cenário de sucesso e o cenário de erro de validação em `/event/new`.
- Usar exclusivamente comandos nativos do Cypress (`cy.visit()`, `cy.get()`, `cy.contains()`, `cy.intercept()`, `cy.wait()`, `.should()`, `.type()`, `.click()`, `.submit()`) e seletores CSS convencionais.

**Non-Goals:**
- Alterar o código de produção de `EventoFormComponent`, `EventoService` ou `EventoController`.
- Adicionar bibliotecas externas de IA, plugins de IA para Cypress ou seletores baseados em LLM.
- Criar testes E2E para outras rotas (`/talks/new`, `/dashboard`) nesta mudança.

## Decisions

### 1. Configuração do Cypress em `frontend-e2e/` e resolução de conflito com Playwright
- **Decisão**: Criar `frontend-e2e/cypress.config.ts` usando `nxE2EPreset(__filename, { cypressDir: 'src' })` (ou `defineConfig` do `cypress` com `e2e.baseUrl = 'http://localhost:4200'`, `specPattern = 'src/e2e/**/*.cy.ts'` e `supportFile = 'src/support/e2e.ts'`), criar `frontend-e2e/src/support/e2e.ts`, atualizar `frontend-e2e/tsconfig.json` para incluir `"types": ["cypress", "node"]` e `"src/**/*.cy.ts"`, atualizar `frontend-e2e/eslint.config.mjs` removendo `eslint-plugin-playwright` (ou restringindo-o) para suportar arquivos `.cy.ts`, e remover o scaffold de exemplo do Playwright (`frontend-e2e/playwright.config.mts` e `frontend-e2e/src/example.spec.ts`).
- **Racional**: `nx.json` registra tanto `@nx/playwright/plugin` quanto `@nx/cypress/plugin` com `targetName: "e2e"`. Manter `playwright.config.mts` e `cypress.config.ts` no mesmo projeto `frontend-e2e` gera colisão no target `e2e` do Nx. Como `frontend-e2e/src/example.spec.ts` é apenas o exemplo padrão gerado pelo Nx e o objetivo exige testes Cypress em `frontend-e2e/src/e2e/event-registration.cy.ts`, substituir o scaffold de exemplo pelo Cypress mantém o target `nx e2e frontend-e2e` limpo e funcional.
- **Alternativa considerada**: Criar um novo projeto separado (ex.: `frontend-cypress-e2e`). Rejeitada porque o pedido especifica o arquivo no projeto E2E existente (`frontend-e2e/src/e2e/event-registration.cy.ts`).

### 2. Mapa de seletores CSS convencionais para `/event/new`
- **Decisão**: Utilizar exclusivamente os seletores CSS já existentes em `EventoFormComponent`:
  - Campo Nome: `#evento-nome`
  - Campo Endereço: `#evento-endereco`
  - Campo Capacidade: `#evento-capacidade`
  - Campo Data: `#evento-data`
  - Formulário: `form`
  - Botão de submissão: `button.submit-button` (ou `button[type="submit"]`)
  - Feedback de sucesso: `.status-success`
  - Mensagens de erro por campo: `#evento-nome-error`, `#evento-endereco-error`, `#evento-capacidade-error`, `#evento-data-error` (com classe `.field-error`)
- **Racional**: Todos os campos e mensagens já possuem `id` e `class` semânticos e estáveis, evitando qualquer alteração no HTML do componente ou introdução de atributos extras.

### 3. Estratégia para o cenário de erro ao submeter formulário vazio
- **Decisão**: Navegar até `/event/new`, validar que `button.submit-button` está desabilitado inicialmente (`should('be.disabled')`) e disparar a submissão do formulário vazio via `cy.get('form').submit()`. Em seguida, usar `cy.get('#evento-*-error').should('be.visible').and('contain', ...)` / `cy.contains('.field-error', ...).should('be.visible')` para verificar as 4 mensagens obrigatórias.
- **Racional**: Em `EventoFormComponent`, `[disabled]="isSubmitDisabled()"` impede o clique nativo no botão enquanto o formulário está inválido (requisito coberto pelos testes unitários em `evento-form.component.spec.ts`). Porém, `cy.get('form').submit()` dispara o evento `(ngSubmit)="onSubmit()"` do Angular, que executa `this.form.markAllAsTouched()`, revela imediatamente todas as mensagens `.field-error` e retorna antes de chamar `EventoService`. Assim preservamos o comportamento existente do componente e todos os testes unitários.
- **Alternativa considerada**: Habilitar o botão de submit mesmo com formulário inválido. Rejeitada porque quebraria o comportamento atual e os testes unitários existentes de `EventoFormComponent`.

### 4. Estratégia para o cenário de sucesso
- **Decisão**: Registrar `cy.intercept('POST', '/api/eventos').as('createEvento')` antes da ação apenas como espião (sem stub de resposta), preencher `#evento-nome`, `#evento-endereco`, `#evento-capacidade` (ex.: `300`) e `#evento-data` (formato ISO `YYYY-MM-DD`, ex.: `2027-03-15`), clicar em `button.submit-button` após verificar `should('not.be.disabled')`, aguardar `cy.wait('@createEvento')` verificando `statusCode === 201`, e validar `.status-success` visível com o texto esperado (`Evento "<nome>" cadastrado com sucesso`).
- **Racional**: Exercita o fluxo real ponta a ponta (Angular -> proxy `/api` -> NestJS `EventoController` -> resposta `201`) e garante sincronização determinística da asserção visual sem `cy.wait(ms)` arbitrário.

## Risks / Trade-offs

- **[Risco] Servidor frontend (`:4200`) ou backend (`:3000`) não iniciado antes do comando Cypress** → **Mitigação**: Configurar `webServerCommand` no `nxE2EPreset` (ou documentar a execução via `nx e2e frontend-e2e` / `nx serve frontend`) para subir automaticamente `frontend:serve` (que já depende de `api:serve`).
- **[Risco] Remoção do scaffold inicial de Playwright (`playwright.config.mts`, `src/example.spec.ts`)** → **Mitigação**: Documentar explicitamente em `tasks.md` que apenas o scaffold de exemplo não utilizado é removido para desambiguar o target `e2e` no Nx, mantendo `playwright` intacto caso seja necessário em outro projeto no futuro.
