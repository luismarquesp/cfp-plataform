# cfp-dashboard Specification

## Purpose

Permite visualizar todas as propostas de palestras submetidas em um Dashboard acessível e reativo, mantendo a mesma identidade visual e Design Tokens do formulário de submissão.

## Requirements

### Requirement: Endpoint de listagem de propostas no backend
O backend SHALL expor a rota `GET /api/cfp` retornando um array de `SpeakerDTO[]` com todas as propostas submetidas armazenadas em memória.

#### Scenario: Listagem sem propostas cadastradas
- **WHEN** o cliente envia `GET /api/cfp` antes de qualquer submissão
- **THEN** o servidor retorna status `200 OK` com um array vazio `[]`

#### Scenario: Listagem com propostas submetidas
- **WHEN** o cliente envia `GET /api/cfp` após o registro de uma ou mais propostas
- **THEN** o servidor retorna status `200 OK` com um array `SpeakerDTO[]` contendo todas as propostas cadastradas

### Requirement: Consumo da API e gestão reativa com Signals no Dashboard
O frontend SHALL fornecer um componente standalone de Dashboard (`CfpDashboardComponent`) que injeta `HttpClient` para consumir `GET /api/cfp` e gerencia a lista de propostas em um `WritableSignal<SpeakerDTO[]>`, além de Signals de carregamento e erro.

#### Scenario: Carregamento inicial bem-sucedido das propostas
- **WHEN** o componente de Dashboard é inicializado
- **THEN** ele dispara `GET /api/cfp`, exibe estado de carregamento enquanto aguarda e atualiza o `WritableSignal<SpeakerDTO[]>` com os dados retornados

#### Scenario: Falha ao carregar propostas da API
- **WHEN** a requisição `GET /api/cfp` falha com erro de rede ou servidor
- **THEN** o Dashboard mantém a lista segura e exibe uma mensagem de erro clara em região acessível (`role="alert"`)

### Requirement: Estrutura HTML semântica e acessibilidade no Dashboard
O Dashboard SHALL utilizar HTML semântico (`<main>`, `<section>`, `<header>`, `<nav>`, `<table>` com `<thead>`, `<th scope="col">` e `<tbody>`) para apresentar os dados de cada proposta (`name`, `email`, `talkTitle`, `isGDE`) e anunciar estados de carregamento, lista vazia e erro.

#### Scenario: Renderização tabular semântica de propostas
- **WHEN** o `WritableSignal<SpeakerDTO[]>` contém uma ou mais propostas
- **THEN** o Dashboard renderiza uma tabela semântica com colunas escopadas para palestrante, e-mail, título da palestra e indicação GDE

#### Scenario: Estado vazio acessível quando não há submissões
- **WHEN** o carregamento conclui com um array vazio `[]`
- **THEN** o Dashboard exibe uma mensagem informativa indicando que ainda não há propostas submetidas, sem renderizar tabela vazia

### Requirement: Consistência visual e Design Tokens compartilhados
O Dashboard e o formulário de submissão SHALL compartilhar os mesmos Design Tokens de cores, tipografia, superfícies, bordas, sombras, foco visível e botões definidos originalmente no formulário (`CfpSubmissionComponent`).

#### Scenario: Paridade visual entre Dashboard e formulário
- **WHEN** o usuário navega entre a página do formulário e o Dashboard
- **THEN** ambos utilizam a mesma paleta de cores, família tipográfica, estilo de card, destaque de foco (`:focus-visible`) e estilos de botão/badge

### Requirement: Roteamento para o Dashboard e navegação bidirecional
A aplicação frontend SHALL registrar a rota `/dashboard` apontando para `CfpDashboardComponent` e oferecer botões/links de navegação estilizados entre o formulário (`/`) e o Dashboard (`/dashboard`).

#### Scenario: Acesso direto à rota do Dashboard
- **WHEN** o usuário acessa `/dashboard`
- **THEN** o roteador renderiza `CfpDashboardComponent` com a listagem de propostas

#### Scenario: Navegação entre formulário e Dashboard
- **WHEN** o usuário aciona o botão de navegação no formulário ou no Dashboard
- **THEN** a aplicação navega entre `/` e `/dashboard` mantendo o estilo visual consistente dos botões
