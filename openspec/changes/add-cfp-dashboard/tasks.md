# Tasks

## 1. Backend NestJS (`api/`)

- [ ] 1.1 Verificar em `api/src/app/cfp/cfp.controller.ts` que a rota `GET /api/cfp` (`findAll(): SpeakerDTO[]`) retorna o array de `SpeakerDTO` do `CfpService` e adicionar testes unitários em `api/src/app/cfp/cfp.controller.spec.ts` cobrindo o retorno vazio `[]` e o retorno populado `SpeakerDTO[]`, validando com `npx nx test api`.

## 2. Design Tokens Compartilhados (`frontend/`)

- [ ] 2.1 Definir as custom properties CSS em `:root` dentro de `frontend/src/styles.css` com os tokens visuais exatos do formulário (`#f8fafc`, `#ffffff`, `#0f172a`, `#1e293b`, `#334155`, `#cbd5e1`, `#64748b`, `#1d4ed8`, `#1e40af`, `#94a3b8`, `#dcfce7`/`#14532d`/`#86efac`, `#fee2e2`/`#7f1d1d`/`#fca5a5`, raios, sombras e tipografia) e atualizar `frontend/src/app/cfp/cfp-submission.component.css` para referenciá-los sem alterar a aparência atual, verificando com `npx nx build frontend`.

## 3. Componente `CfpDashboardComponent` (`frontend/`)

- [ ] 3.1 Criar `frontend/src/app/cfp/cfp-dashboard.component.ts` standalone (`ChangeDetectionStrategy.OnPush`) injetando `HttpClient` para consumir `GET /api/cfp` e gerenciando o estado via `WritableSignal<SpeakerDTO[]>` (`speakers`), além de `isLoading` e `errorMessage`.
- [ ] 3.2 Criar `frontend/src/app/cfp/cfp-dashboard.component.html` e `frontend/src/app/cfp/cfp-dashboard.component.css` com HTML semântico (`<main>`, `<section aria-labelledby>`, `<header>`, `<nav>`, `<table>` com `<thead>`, `<th scope="col">` e `<tbody>`, wrapper responsivo), estados acessíveis de carregamento/vazio (`aria-live="polite"`) e erro (`role="alert"`), utilizando os Design Tokens compartilhados de `frontend/src/styles.css`.

## 4. Roteamento e Navegação (`frontend/`)

- [ ] 4.1 Registrar `{ path: 'dashboard', component: CfpDashboardComponent }` em `frontend/src/app/app.routes.ts` e verificar o build com `npx nx build frontend`.
- [ ] 4.2 Importar `RouterLink` em `frontend/src/app/cfp/cfp-submission.component.ts`, adicionar botão/link de navegação para `/dashboard` em `frontend/src/app/cfp/cfp-submission.component.html` e estilizá-lo em `cfp-submission.component.css` mantendo o mesmo estilo visual e Design Tokens do botão original (além do link de retorno para `/` no `CfpDashboardComponent`).

## 5. Testes e Verificação de Integração

- [ ] 5.1 Criar `frontend/src/app/cfp/cfp-dashboard.component.spec.ts` em Jest com `provideHttpClient()`, `provideHttpClientTesting()` e `provideRouter([])`, validando o estado inicial dos Signals, o consumo de `GET /api/cfp`, a renderização da tabela semântica, o estado vazio, o tratamento de erro acessível (`role="alert"`) e o link de navegação.
- [ ] 5.2 Atualizar `frontend/src/app/cfp/cfp-submission.component.spec.ts` adicionando `provideRouter([])` aos providers do `TestBed` e asserção para o botão/link de navegação para `/dashboard`, verificando com `npx nx test frontend`.
- [ ] 5.3 Executar `npx nx run-many -t build test` abrangendo `shared-types`, `api` e `frontend` e confirmar que todos os builds e suítes Jest passam sem erros.
