# Spec Delta

## Purpose

Garante verificação End-to-End (E2E) automatizada e determinística da tela de Cadastro de Local do Evento (`/event/new`) utilizando exclusivamente testes tradicionais em Cypress, cobrindo o fluxo de submissão bem-sucedida e a exibição de mensagens de erro de validação em submissão vazia.

## ADDED Requirements

### Requirement: Configuração da suíte E2E com Cypress em frontend-e2e
O projeto `frontend-e2e` SHALL executar arquivos de teste Cypress em `frontend-e2e/src/e2e/*.cy.ts` contra a aplicação servida em `http://localhost:4200` utilizando apenas a API nativa do Cypress.

#### Scenario: Execução de testes Cypress no projeto E2E
- **WHEN** a suíte E2E de `frontend-e2e` é executada com o frontend e a API ativos
- **THEN** o Cypress descobre e executa os arquivos `src/e2e/**/*.cy.ts` contra `http://localhost:4200` sem depender de bibliotecas externas de IA

### Requirement: Cenário E2E de cadastro de evento com sucesso
A suíte E2E SHALL validar o fluxo completo de cadastro de evento na rota `/event/new`, preenchendo Nome, Endereço, Capacidade e Data com seletores CSS convencionais e verificando a confirmação de sucesso após clicar no botão de submeter.

#### Scenario: Preenchimento válido e submissão bem-sucedida em /event/new
- **WHEN** o usuário navega para `/event/new`, preenche os campos `#evento-nome`, `#evento-endereco`, `#evento-capacidade` e `#evento-data` com dados válidos e clica no botão `.submit-button`
- **THEN** a requisição `POST /api/eventos` é concluída com status `201` e a mensagem de sucesso `.status-success` é exibida na tela contendo o nome do evento cadastrado e a confirmação de cadastro

### Requirement: Cenário E2E de validação ao submeter formulário vazio
A suíte E2E SHALL validar que a submissão do formulário vazio na rota `/event/new` exibe todas as mensagens de erro de validação obrigatória para os campos do evento.

#### Scenario: Submissão do formulário vazio exibe mensagens de validação
- **WHEN** o usuário navega para `/event/new`, confirma que o botão `.submit-button` inicia desabilitado e submete o formulário vazio
- **THEN** as mensagens de erro de validação (`O nome do evento é obrigatório.`, `O endereço é obrigatório.`, `A capacidade é obrigatória.` e `A data do evento é obrigatória.`) ficam visíveis nos elementos `#evento-nome-error`, `#evento-endereco-error`, `#evento-capacidade-error` e `#evento-data-error`

### Requirement: Restrição estrita à sintaxe tradicional do Cypress
Os testes E2E de cadastro de evento SHALL utilizar exclusivamente comandos tradicionais do Cypress (`cy.visit()`, `cy.get()`, `cy.contains()`, `cy.intercept()`, `cy.wait()`, `.should()`) e seletores CSS convencionais (`id`, `class` ou `name`), sem bibliotecas externas de IA.

#### Scenario: Uso exclusivo de sintaxe tradicional do Cypress e seletores CSS
- **WHEN** o arquivo `frontend-e2e/src/e2e/event-registration.cy.ts` é inspecionado
- **THEN** todas as interações e asserções utilizam apenas comandos nativos do Cypress (`cy.get()`, `cy.contains()`, `.should()`) sobre seletores CSS convencionais, sem importação ou uso de bibliotecas de IA
