# Proposal

## Why

A plataforma precisa permitir que palestrantes submetam propostas de palestras (Call for Papers) por meio de uma interface acessível e reativa, conectada a uma API validada que compartilhe um único contrato TypeScript entre frontend e backend. Atualmente, apenas o contrato base (`SpeakerDTO`) existe em `shared-types`, sem módulo de submissão, endpoints de validação ou interface de usuário implementados.

## What Changes

- **Contrato Compartilhado (`shared-types`)**: Consumir o contrato `SpeakerDTO` exportado por `@cfp-platform/shared-types` tanto no backend quanto no frontend (com derivação de tipo para payload de criação sem `id`, mantendo `SpeakerDTO` como fonte única de verdade).
- **Módulo CFP no Backend NestJS (`api/`)**: Criar o módulo CFP com endpoint `POST /api/cfp` (usando `@Body()` e validação estrita via `class-validator` + `ValidationPipe` global com `whitelist: true` e `forbidNonWhitelisted: true`) e endpoint `GET /api/cfp` com persistência em memória.
- **Módulo CFP no Frontend Angular (`frontend/`)**: Criar componente standalone de submissão de palestras utilizando Angular Signals (`signal`, `computed`) para gestão de estado e validação reativa, com conformidade estrita de acessibilidade WAI-ARIA.
- **Testes Unitários Obrigatórios com Jest**:
  - No backend (`api/`): testes unitários em Jest garantindo que payloads inválidos sejam rejeitados com `400 Bad Request` e que payloads válidos retornem o `SpeakerDTO` criado.
  - No frontend (`frontend/`): configurar o executor de testes unitários para Jest (`jest-preset-angular`) e criar testes unitários validando o estado inicial dos Signals e o bloqueio (`disabled`) do botão de envio enquanto o formulário estiver inválido ou em submissão.

## Capabilities

### New Capabilities
- `cfp-submission`: Fluxo completo de submissão e listagem de propostas de palestras (Call for Papers), cobrindo o consumo do contrato `SpeakerDTO`, validação estrita no backend NestJS, interface standalone acessível (WAI-ARIA) com Signals no Angular e suíte de testes unitários em Jest.

### Modified Capabilities
<!-- Nenhuma capability existente está sendo modificada. -->

## Impact

- **Alinhamento de Estrutura do Monorepo**: Embora a solicitação mencione `apps/frontend` e `apps/api`, o workspace Nx atual utiliza projetos na raiz: `frontend/` (Angular `~22.2.0`, compatível com os requisitos de Standalone Components e Signals do Angular 21+), `api/` (NestJS `^11.0.0`) e `shared-types/` (`@cfp-platform/shared-types`). Toda a implementação seguirá os caminhos reais do workspace.
- **Dependências Novas**: Será necessário instalar `class-validator` e `class-transformer` para validação no NestJS, além de `jest-preset-angular` (e tipos/presets correspondentes) para habilitar Jest no `frontend/`.
- **Configuração de Testes no Frontend**: O projeto `frontend/` atualmente utiliza `@angular/build:unit-test` (`vitest-angular`) em `frontend/project.json` e `frontend/tsconfig.spec.json`; será migrado/configurado para Jest para atender ao requisito obrigatório de testes com Jest.
- **APIs e Rotas**: Exposição de `POST /api/cfp` e `GET /api/cfp` no backend (aproveitando o prefixo global `api` e o proxy configurado em `frontend/proxy.conf.json`) e rota principal no frontend apontando para o formulário de submissão.
