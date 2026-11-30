# Design

## Context

Veja [proposal.md](./proposal.md) para a motivação da mudança e [specs/cfp-dashboard/spec.md](./specs/cfp-dashboard/spec.md) para os requisitos funcionais e de acessibilidade.

Estado atual observado no repositório:
- **Backend (`api/`)**: `api/src/app/cfp/cfp.controller.ts` já possui `@Get() findAll(): SpeakerDTO[]` mapeado em `GET /api/cfp`, delegando para `CfpService.findAll()`. Entretanto, `api/src/app/cfp/cfp.controller.spec.ts` apenas valida `findAll()` indiretamente após uma criação e não testa explicitamente o retorno vazio `[]`.
- **Frontend (`frontend/`)**: O formulário existente chama-se `CfpSubmissionComponent` (`frontend/src/app/cfp/cfp-submission.component.ts`, `.html`, `.css`) — referido na solicitação do usuário como `CfpFormComponent`. Ele usa `ChangeDetectionStrategy.OnPush`, Signals e tokens visuais definidos localmente em `cfp-submission.component.css`. `frontend/src/styles.css` está vazio e `frontend/src/app/app.routes.ts` registra apenas a rota `''`.

## Goals / Non-Goals

**Goals:**
- Garantir que `GET /api/cfp` esteja coberto por testes unitários para estados vazio e populado.
- Implementar `CfpDashboardComponent` standalone (Angular 21, `OnPush`), injetando `HttpClient` e gerenciando `WritableSignal<SpeakerDTO[]>` junto a Signals de estado (`isLoading`, `errorMessage`).
- Extrair e centralizar os Design Tokens exatos de `cfp-submission.component.css` em `frontend/src/styles.css` (`:root`), garantindo paridade visual rigorosa entre formulário e Dashboard.
- Adotar HTML semântico (`<main>`, `<section aria-labelledby>`, `<header>`, `<nav aria-label>`, `<table>` com `<thead>`, `<th scope="col">`, `<tbody>` e wrapper responsivo) e feedback acessível (`aria-live="polite"`, `role="alert"`).
- Registrar `path: 'dashboard'` em `app.routes.ts` e adicionar navegação bidirecional estilizada via `RouterLink` entre `/` e `/dashboard`.

**Non-Goals:**
- Persistência em banco de dados no backend (mantém o armazenamento em memória existente no `CfpService`).
- Paginação, ordenação, filtros ou edição/exclusão de propostas no Dashboard.
- Alterações no contrato `SpeakerDTO` em `@cfp-platform/shared-types`.

## Decisions

1. **Injeção direta de `HttpClient` e `WritableSignal<SpeakerDTO[]>` no `CfpDashboardComponent`**
   - *Escolha*: Injetar `private readonly http = inject(HttpClient)` diretamente no `CfpDashboardComponent` e armazenar a resposta de `this.http.get<SpeakerDTO[]>('/api/cfp')` em `readonly speakers: WritableSignal<SpeakerDTO[]> = signal<SpeakerDTO[]>([])`, acompanhado de `isLoading = signal<boolean>(true)` e `errorMessage = signal<string | null>(null)`.
   - *Racional*: Atende exatamente ao requisito explícito de injetar `HttpClient` e usar `WritableSignal<SpeakerDTO[]>` no componente, mantendo o código simples, testável via `provideHttpClientTesting()` e compatível com `OnPush`.
   - *Alternativa considerada*: Reutilizar `CfpService.getProposals()`. Descartada porque o requisito solicita explicitamente a injeção de `HttpClient` no `CfpDashboardComponent`.

2. **Centralização dos Design Tokens em `frontend/src/styles.css`**
   - *Escolha*: Definir custom properties CSS em `:root` dentro de `frontend/src/styles.css` preservando os valores exatos de `cfp-submission.component.css`:
     - Superfícies e texto: `--cfp-bg-page: #f8fafc`, `--cfp-bg-card: #ffffff`, `--cfp-text-primary: #0f172a`, `--cfp-text-heading: #1e293b`, `--cfp-text-secondary: #334155`, `--cfp-border-card: #cbd5e1`, `--cfp-border-input: #64748b`, `--cfp-shadow-card: 0 4px 16px rgba(15, 23, 42, 0.06)`, `--cfp-font-sans: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`.
     - Raios: `--cfp-radius-card: 0.75rem`, `--cfp-radius-control: 0.375rem`.
     - Ação primária e foco: `--cfp-primary: #1d4ed8`, `--cfp-primary-hover: #1e40af`, `--cfp-primary-contrast: #ffffff`, `--cfp-disabled-bg: #94a3b8`, `--cfp-focus-ring: #1d4ed8`.
     - Status e badges: `--cfp-success-bg: #dcfce7`, `--cfp-success-text: #14532d`, `--cfp-success-border: #86efac`, `--cfp-error-bg: #fee2e2`, `--cfp-error-text: #7f1d1d`, `--cfp-error-border: #fca5a5`.
   - *Racional*: Evita duplicação de valores hexadecimais entre `cfp-submission.component.css` e `cfp-dashboard.component.css` sem alterar em nada a aparência original do formulário.
   - *Alternativa considerada*: Copiar os valores literais no CSS do Dashboard. Descartada por gerar duplicação e risco de divergência futura.

3. **Estrutura HTML semântica com tabela responsiva**
   - *Escolha*: Usar `<main class="cfp-container">` e `<section class="cfp-card cfp-dashboard-card" aria-labelledby="cfp-dashboard-heading">`, com `<header>` contendo título/subtítulo e `<nav aria-label="Navegação CFP">` com botão/link estilizado (`routerLink="/"`), além de `<div class="table-wrapper">` envolvendo `<table>` (`<thead>` com `<th scope="col">`, `<tbody>` com linhas por `speaker.id` e badge semântica para `isGDE`). Estados de carregamento e vazio usam `aria-live="polite"`; erros usam `role="alert"`.
   - *Racional*: Tabela semântica com `scope="col"` oferece leitura estruturada para leitores de tela e clareza para múltiplas submissões, enquanto o wrapper horizontal evita quebra em telas estreitas.
   - *Alternativa considerada*: Lista de cards (`<ul>`/`<li>`). Tabela foi escolhida pela melhor escaneabilidade comparativa de colunas (`name`, `email`, `talkTitle`, `isGDE`).

4. **Navegação bidirecional mantendo o estilo do botão original**
   - *Escolha*: Importar `RouterLink` em `CfpSubmissionComponent` e adicionar `<nav aria-label="Navegação CFP">` com `<a routerLink="/dashboard" class="nav-button">` estilizado com os mesmos tokens de `.submit-button` (ou variante secundária de mesmo raio/tipografia/foco e borda `#1d4ed8` ou preenchimento `#1d4ed8`), além do link correspondente de volta para `/` no `CfpDashboardComponent`.
   - *Racional*: Mantém a semântica correta de navegação (`<a>` com `routerLink`) com aparência de botão consistente com o formulário.

## Risks / Trade-offs

- **Quebra de testes existentes por `RouterLink`** → Ao adicionar `RouterLink` nos imports de `CfpSubmissionComponent`, os testes em `frontend/src/app/cfp/cfp-submission.component.spec.ts` precisarão de `provideRouter([])` nos `providers` do `TestBed`.
- **Persistência em memória na API** → Como `CfpService` armazena `SpeakerDTO[]` em memória, reiniciar o processo da API limpa as submissões exibidas no Dashboard. Aceitável para o escopo atual do projeto.
