# cfp-submission Specification

## Purpose

Permite que palestrantes submetam propostas de palestras (Call for Papers) por meio de uma interface acessível e reativa conectada a uma API validada com contrato compartilhado.

## Requirements

### Requirement: Consumo do contrato SpeakerDTO compartilhado
O frontend e o backend SHALL consumir o contrato `SpeakerDTO` exportado pela biblioteca compartilhada `@cfp-platform/shared-types` como fonte única de verdade para a estrutura de dados de palestrantes (`id`, `name`, `email`, `talkTitle`, `isGDE`).

#### Scenario: Alinhamento de tipos entre cliente e servidor
- **WHEN** uma proposta de palestra é enviada pelo frontend e processada pelo backend
- **THEN** o payload e a resposta seguem exatamente os campos e tipos definidos em `SpeakerDTO`

### Requirement: Submissão validada de proposta de palestra via API
O backend SHALL expor `POST /api/cfp` aceitando um payload no corpo da requisição (`@Body()`) validado estritamente: `name` (string não vazia), `email` (e-mail válido), `talkTitle` (string não vazia) e `isGDE` (booleano), rejeitando propriedades desconhecidas.

#### Scenario: Submissão de payload válido
- **WHEN** o cliente envia `POST /api/cfp` com `name`, `email`, `talkTitle` e `isGDE` válidos
- **THEN** o servidor retorna status `201 Created` com o objeto `SpeakerDTO` completo contendo um `id` gerado no servidor

#### Scenario: Rejeição de payload inválido ou com campos desconhecidos
- **WHEN** o cliente envia `POST /api/cfp` com campo obrigatório ausente, `email` em formato inválido, tipo incorreto para `isGDE` ou propriedade extra não permitida
- **THEN** o servidor rejeita a requisição com status `400 Bad Request` e retorna os detalhes dos erros de validação

### Requirement: Listagem de propostas submetidas
O backend SHALL expor `GET /api/cfp` retornando a lista de todas as propostas submetidas em `SpeakerDTO[]`.

#### Scenario: Listagem após submissão
- **WHEN** o cliente envia `GET /api/cfp` após ao menos uma submissão bem-sucedida
- **THEN** o servidor retorna status `200 OK` com um array contendo os registros `SpeakerDTO` armazenados

### Requirement: Gestão de estado reativa com Signals no formulário de submissão
O frontend SHALL fornecer um componente standalone de submissão CFP gerenciado por Signals para os valores dos campos (`name`, `email`, `talkTitle`, `isGDE`), estado de submissão (`idle`, `submitting`, `success`, `error`) e estado computado de bloqueio do envio.

#### Scenario: Estado inicial do formulário e bloqueio do botão de envio
- **WHEN** o componente de submissão CFP é inicializado
- **THEN** os Signals iniciam com strings vazias para `name`, `email` e `talkTitle`, `false` para `isGDE`, status `idle`, e o botão de envio permanece desabilitado

#### Scenario: Habilitação e bloqueio durante o preenchimento e envio
- **WHEN** todos os campos obrigatórios são preenchidos com valores válidos
- **THEN** o botão de envio é habilitado e, ao disparar a submissão, volta a ficar desabilitado enquanto o status for `submitting`

### Requirement: Conformidade de acessibilidade WAI-ARIA no formulário CFP
O formulário de submissão CFP SHALL implementar semântica HTML e atributos WAI-ARIA para leitura por tecnologias assistivas, incluindo rótulos explícitos (`<label for>`), `aria-required`, `aria-invalid`, `aria-describedby` e regiões `role="alert"` / `aria-live="polite"`.

#### Scenario: Indicação acessível de erro de validação em campo obrigatório
- **WHEN** um campo obrigatório é tocado e permanece inválido
- **THEN** o controle recebe `aria-invalid="true"`, associa a mensagem de erro via `aria-describedby` e exibe a mensagem em um elemento com `role="alert"`

#### Scenario: Anúncio acessível do resultado da submissão
- **WHEN** a submissão é concluída com sucesso ou falha na API
- **THEN** uma região com `aria-live="polite"` anuncia o resultado ao usuário sem perda de foco

### Requirement: Cobertura obrigatória de testes unitários com Jest
O projeto SHALL possuir testes unitários executados em Jest cobrindo a rejeição de payloads inválidos (`400 Bad Request`) no backend e a verificação do estado inicial dos Signals e do bloqueio do botão de envio no frontend.

#### Scenario: Validação de erro 400 Bad Request em testes Jest do backend
- **WHEN** a suíte Jest do backend executa testes contra o endpoint/pipe de submissão com payloads inválidos
- **THEN** os testes confirmam a rejeição com `400 Bad Request`

#### Scenario: Validação de Signals e botão desabilitado em testes Jest do frontend
- **WHEN** a suíte Jest do frontend executa testes do componente de submissão CFP
- **THEN** os testes confirmam os valores iniciais dos Signals e que o botão de envio está desabilitado no estado inicial
