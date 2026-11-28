# Tasks

## 1. Dependências e Configuração de Testes (Jest)

- [ ] 1.1 Instalar `class-validator` e `class-transformer` no `package.json` raiz (`npm install class-validator class-transformer`) e verificar a presença das dependências no lockfile e em `node_modules`.
- [x] 1.2 Configurar Jest no projeto `frontend/` (`jest-preset-angular`, `frontend/jest.config.cts`, `frontend/src/test-setup.ts`, `types: ["jest"]` em `frontend/tsconfig.spec.json` e target `test` com `@nx/jest:jest` em `frontend/project.json`) e verificar que `npx nx test frontend` executa o `app.spec.ts` existente com sucesso.

## 2. Contrato Compartilhado (`shared-types`)

- [x] 2.1 Verificar e, se necessário, exportar o tipo utilitário `CreateSpeakerPayload = Omit<SpeakerDTO, 'id'>` em `shared-types/src/lib/speaker.dto.ts` mantendo `SpeakerDTO` intacto, e verificar o build com `npx nx build shared-types`.

## 3. Backend NestJS CFP (`api/`)

- [ ] 3.1 Criar `api/src/app/cfp/dto/create-speaker.dto.ts` implementando `Omit<SpeakerDTO, 'id'>` com decoradores `class-validator` (`@IsString()`, `@IsNotEmpty()`, `@MinLength(...)`, `@IsEmail()`, `@IsBoolean()`) e validar compilação TypeScript sem erros.
- [ ] 3.2 Criar `api/src/app/cfp/cfp.service.ts` com persistência em memória de `SpeakerDTO[]` (`create` gerando `id` via `crypto.randomUUID()` e `findAll`), além de `api/src/app/cfp/cfp.service.spec.ts` verificando criação e listagem em Jest.
- [ ] 3.3 Criar `api/src/app/cfp/cfp.controller.ts` (`@Controller('cfp')` com `@Post()` usando `@Body()` e `@Get()`), `api/src/app/cfp/cfp.module.ts`, registrar `CfpModule` em `api/src/app/app.module.ts` e habilitar `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })` globalmente em `api/src/main.ts`.
- [ ] 3.4 Criar `api/src/app/cfp/cfp.controller.spec.ts` em Jest validando criação com sucesso e rejeição com `400 Bad Request` (`BadRequestException` via `ValidationPipe`) para payloads inválidos (campos ausentes, e-mail inválido, `isGDE` não booleano, propriedades desconhecidas) e verificar execução com `npx nx test api`.

## 4. Frontend Angular Standalone + Signals + WAI-ARIA (`frontend/`)

- [x] 4.1 Registrar `provideHttpClient()` em `frontend/src/app/app.config.ts` e criar `frontend/src/app/cfp/cfp.service.ts` consumindo `SpeakerDTO` e `CreateSpeakerPayload` de `@cfp-platform/shared-types` para `POST /api/cfp` e `GET /api/cfp`, com teste unitário em Jest (`cfp.service.spec.ts`) usando `provideHttpClientTesting()`.
- [x] 4.2 Criar o componente standalone `frontend/src/app/cfp/cfp-submission.component.ts` (+ `.html` e `.css`) gerenciando estado e validação exclusivamente via Signals (`signal`, `computed`), com acessibilidade WAI-ARIA (`<label for>`, `aria-required="true"`, `aria-invalid`, `aria-describedby`, `role="alert"`, `aria-live="polite"`, `[disabled]`/`[attr.aria-disabled]`).
- [x] 4.3 Configurar a rota principal em `frontend/src/app/app.routes.ts` para `CfpSubmissionComponent` e atualizar `frontend/src/app/app.html` para renderizar `<router-outlet></router-outlet>`, verificando o build com `npx nx build frontend`.
- [x] 4.4 Criar `frontend/src/app/cfp/cfp-submission.component.spec.ts` em Jest validando o estado inicial dos Signals (`name`, `email`, `talkTitle`, `isGDE`, `status`), o bloqueio (`disabled`) do botão de envio no estado inicial/inválido, a habilitação com dados válidos e os atributos WAI-ARIA, executando `npx nx test frontend`.

## 5. Verificação de Integração

- [ ] 5.1 Executar `npx nx run-many -t build test` abrangendo `shared-types`, `api` e `frontend` e confirmar que todos os builds e suítes Jest passam sem erros.
