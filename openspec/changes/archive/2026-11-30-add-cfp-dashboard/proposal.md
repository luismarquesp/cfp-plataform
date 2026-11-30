# Proposal

## Why

Atualmente a plataforma permite que palestrantes submetam propostas de palestras pelo formulário de submissão (`CfpSubmissionComponent`), mas não oferece uma interface visual para consultar as propostas já enviadas. Criar um Dashboard dedicado resolve essa lacuna permitindo a visualização imediata das submissões em uma interface semântica, acessível e visualmente consistente com a identidade já estabelecida no formulário.

## What Changes

- **Backend (`api/`)**: Verificar e garantir que a rota `GET /api/cfp` já existente no `CfpController` (`findAll(): SpeakerDTO[]`) retorne corretamente o array `SpeakerDTO[]` (incluindo lista vazia `[]` quando não houver submissões), adicionando cobertura explícita em testes unitários Jest.
- **Frontend (`frontend/`)**:
  - Criar o componente standalone `CfpDashboardComponent`, injetando `HttpClient` para consumir `GET /api/cfp` e gerenciando o estado da lista de propostas com Signals (`WritableSignal<SpeakerDTO[]>`), além de sinais de carregamento e erro.
  - Estruturar o Dashboard com HTML semântico (`<main>`, `<section>`, `<table>` com cabeçalhos escopados e estados acessíveis de carregamento, vazio e erro) aplicando rigorosamente os mesmos Design Tokens de cores, tipografia, superfícies, bordas, foco e botões do formulário original (`CfpSubmissionComponent`, referenciado na solicitação como `CfpFormComponent`).
  - Centralizar os Design Tokens em CSS custom properties (`frontend/src/styles.css`) para compartilhamento entre `CfpSubmissionComponent` e `CfpDashboardComponent`.
  - Adicionar a rota `{ path: 'dashboard', component: CfpDashboardComponent }` em `frontend/src/app/app.routes.ts` e incluir botão de navegação estilizado entre o formulário (`/`) e o dashboard (`/dashboard`).

## Capabilities

### New Capabilities

- `cfp-dashboard`: Listagem e visualização das propostas de palestras submetidas via `GET /api/cfp`, com gerenciamento reativo por `WritableSignal<SpeakerDTO[]>`, HTML semântico acessível, consistência visual via Design Tokens compartilhados e navegação roteada (`/dashboard`).

### Modified Capabilities

<!-- Nenhuma capacidade existente tem seus requisitos alterados; `cfp-submission` já especifica `GET /api/cfp` e permanece intacta. -->

## Impact

- **Backend**: `api/src/app/cfp/cfp.controller.spec.ts` (adição de testes unitários para retorno vazio e populado de `GET /api/cfp`).
- **Frontend**:
  - `frontend/src/styles.css` (definição dos Design Tokens globais em `:root`).
  - `frontend/src/app/app.routes.ts` (adição da rota `dashboard`).
  - `frontend/src/app/cfp/cfp-dashboard.component.ts`, `.html`, `.css`, `.spec.ts` (novo componente standalone e testes Jest).
  - `frontend/src/app/cfp/cfp-submission.component.ts`, `.html`, `.css`, `.spec.ts` (botão de navegação para `/dashboard`, adoção das variáveis CSS de Design Tokens e ajuste de `provideRouter([])` nos testes).
- **Contrato compartilhado**: Reutiliza `SpeakerDTO` de `@cfp-platform/shared-types` sem alterações.
