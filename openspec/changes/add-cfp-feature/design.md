# Design

## Context

Veja [proposal.md](./proposal.md) para motivação e contexto geral. O workspace Nx atual organiza os projetos na raiz (`frontend/`, `api/`, `shared-types/`) em vez de `apps/` e `libs/`:
- **Shared (`shared-types/`)**: Já exporta `SpeakerDTO` (`id`, `name`, `email`, `talkTitle`, `isGDE`) via alias `@cfp-platform/shared-types`.
- **Backend (`api/`)**: NestJS `^11.0.0` com prefixo global `api` em `api/src/main.ts`, porta `3000` e Jest já configurado (`api/jest.config.cts`). Ainda não possui `class-validator` nem `class-transformer`.
- **Frontend (`frontend/`)**: Angular `~22.2.0` com standalone components, `proxy.conf.json` redirecionando `/api` para `http://localhost:3000` e executor de testes atualmente configurado com `@angular/build:unit-test` (`vitest-angular`).

## Goals / Non-Goals

**Goals:**
- Implementar o fluxo completo de submissão CFP compartilhando o contrato `SpeakerDTO` de `@cfp-platform/shared-types`.
- Garantir validação estrita no NestJS (`@Body()` + `class-validator` + `ValidationPipe`) com rejeição `400 Bad Request` para payloads inválidos ou propriedades extras.
- Implementar o formulário CFP no Angular como Standalone Component usando Signals (`signal`, `computed`) e atributos WAI-ARIA completos.
- Garantir execução de testes unitários em Jest tanto para `api` quanto para `frontend`.

**Non-Goals:**
- Persistência em banco de dados relacional/NoSQL (será usado armazenamento em memória no serviço NestJS).
- Autenticação de palestrantes, fluxo de revisão/aprovação por organizadores ou edição/remoção de palestras submetidas.
- Testes E2E com Playwright (foco exclusivo em testes unitários Jest conforme requisitos).

## Decisions

### 1. Contrato Compartilhado (`shared-types/`)
- **Decisão**: Manter `SpeakerDTO` inalterado em `shared-types/src/lib/speaker.dto.ts` e opcionalmente exportar `type CreateSpeakerPayload = Omit<SpeakerDTO, 'id'>` no mesmo arquivo/índice para tipar o envio no frontend sem duplicar interfaces.
- **Alternativa considerada**: Adicionar decoradores `class-validator` diretamente em `shared-types`. Rejeitada para evitar acoplar a biblioteca compartilhada (consumida pelo browser/Angular) a `class-validator`/`reflect-metadata` e manter `SpeakerDTO` como interface TypeScript pura.

### 2. Backend NestJS (`api/src/app/cfp/`)
- **Estrutura de arquivos**:
  - `api/src/app/cfp/dto/create-speaker.dto.ts`: Classe `CreateSpeakerDto implements Omit<SpeakerDTO, 'id'>` decorada com `@IsString()`, `@IsNotEmpty()`, `@MinLength(2)` para `name`; `@IsEmail()` para `email`; `@IsString()`, `@IsNotEmpty()`, `@MinLength(3)` para `talkTitle`; e `@IsBoolean()` para `isGDE`.
  - `api/src/app/cfp/cfp.service.ts`: Armazenamento em memória (`private readonly speakers: SpeakerDTO[] = []`) com `create(dto: CreateSpeakerDto): SpeakerDTO` gerando `id` via `crypto.randomUUID()` e `findAll(): SpeakerDTO[]`.
  - `api/src/app/cfp/cfp.controller.ts`: `@Controller('cfp')` expondo `@Post()` (`@Body() dto: CreateSpeakerDto`) retornando `SpeakerDTO` (`201 Created`) e `@Get()` retornando `SpeakerDTO[]`.
  - `api/src/app/cfp/cfp.module.ts`: Registrado em `api/src/app/app.module.ts`.
- **Validação Global**: Habilitar `app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))` em `api/src/main.ts` para garantir rejeição `400 Bad Request` automática em qualquer payload inválido ou com campos extras.

### 3. Frontend Angular Standalone + Signals + WAI-ARIA (`frontend/src/app/cfp/`)
- **HTTP & Roteamento**: Registrar `provideHttpClient()` em `frontend/src/app/app.config.ts`. Configurar a rota padrão (`''`) em `frontend/src/app/app.routes.ts` para carregar `CfpSubmissionComponent` e limpar `frontend/src/app/app.html` mantendo `<router-outlet></router-outlet>`.
- **Serviço (`frontend/src/app/cfp/cfp.service.ts`)**: `CfpService` injetável usando `HttpClient` para chamar `POST /api/cfp` e `GET /api/cfp`, tipado com `SpeakerDTO` e `CreateSpeakerPayload` de `@cfp-platform/shared-types`.
- **Componente Standalone (`frontend/src/app/cfp/cfp-submission.component.ts` + `.html` + `.css`)**:
  - Estado via Signals: `name = signal('')`, `email = signal('')`, `talkTitle = signal('')`, `isGDE = signal(false)`, `touched = signal({ name: false, email: false, talkTitle: false })`, `status = signal<'idle' | 'submitting' | 'success' | 'error'>('idle')`, `errorMessage = signal<string | null>(null)` e `submittedSpeaker = signal<SpeakerDTO | null>(null)`.
  - Derivação via `computed()`: erros por campo (`nameError`, `emailError`, `talkTitleError`), `isFormValid` e `isSubmitDisabled = computed(() => !isFormValid() || status() === 'submitting')`.
  - **Alternativa considerada**: Usar `ReactiveFormsModule`. Rejeitada para aderir estritamente à gestão de estado baseada em Signals sem dependência de estado mutável de `FormGroup`.
- **Acessibilidade WAI-ARIA**:
  - `<form novalidate (ngSubmit)="onSubmit()">` com `<label for="...">` explícito para cada controle.
  - `aria-required="true"` nos campos obrigatórios (`name`, `email`, `talkTitle`).
  - `[attr.aria-invalid]="!!fieldError() && touched().field"` e `[attr.aria-describedby]="'field-error'"`.
  - Mensagens de erro em `<span id="...-error" role="alert">` exibidas apenas após interação (`touched`).
  - Feedback de envio (sucesso/erro da API) em região `<div aria-live="polite" aria-atomic="true">`.
  - Botão de envio com `[disabled]="isSubmitDisabled()"` e `[attr.aria-disabled]="isSubmitDisabled()"`.

### 4. Estratégia de Testes Unitários com Jest
- **Backend (`api/`)**:
  - `cfp.service.spec.ts`: Valida criação com UUID, retorno de `SpeakerDTO` e listagem.
  - `cfp.controller.spec.ts`: Testa o controller e explicitamente o `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })` (via `pipe.transform(...)` e/ou `Test.createTestingModule` com `INestApplication` + `supertest`/requisição simulada ou validação direta do pipe) garantindo que payloads inválidos (e-mail inválido, campos vazios, `isGDE` não booleano, campos extras) lancem `BadRequestException` (HTTP `400 Bad Request`).
- **Frontend (`frontend/`)**:
  - Migrar a configuração de testes de `frontend/` de `vitest-angular` para Jest utilizando `jest-preset-angular` (`frontend/jest.config.cts`, `frontend/src/test-setup.ts`, `types: ["jest"]` em `frontend/tsconfig.spec.json` e executor `@nx/jest:jest` em `frontend/project.json`).
  - `cfp-submission.component.spec.ts`: Testa o estado inicial de todos os Signals (`name() === ''`, `email() === ''`, `talkTitle() === ''`, `isGDE() === false`, `status() === 'idle'`), verifica que `button[type="submit"]` inicia desabilitado (`disabled === true` e `aria-disabled="true"`), habilita quando o formulário é válido e dispara `CfpService.submit` corretamente com `provideHttpClientTesting()`.

## Risks / Trade-offs

- **Persistência em memória na API** → Os dados são perdidos ao reiniciar o servidor `api`; aceitável para o escopo atual e isolado atrás de `CfpService` para futura troca por banco de dados.
- **Migração de Vitest para Jest no `frontend/`** → O workspace veio configurado com `vitest-angular` no `frontend/project.json`; alterar para `jest-preset-angular` exige atenção à compatibilidade com Angular `~22.2.0` e `tsconfig.spec.json`. Mitigação: validar `npx nx test frontend` imediatamente após configurar o runner, mantendo o teste existente `app.spec.ts` passando.
- **TypeScript `strict: false` no `tsconfig.base.json`** → Pode ocultar checagens de `null`/`undefined`; mitigação é manter tipagem explícita em todos os Signals, DTOs e assinaturas de serviço.
