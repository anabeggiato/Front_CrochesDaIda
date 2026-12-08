# Frontend --- Crochês da Ida

## Purpose

Definir a stack e os requisitos técnicos do frontend da nova versão do Crochês da Ida. Esta especificação descreve o estado desejado, não uma implementação verificada.

## Stack aprovada

  Responsabilidade   Tecnologia
  ------------------ -----------------------
  Interface          React
  Linguagem          TypeScript
  Build              Vite
  Estilização        Tailwind CSS 4
  Componentes        shadcn/ui
  Ícones             Lucide React
  Rotas              React Router
  Estado global      Redux Toolkit
  Estado remoto      TanStack Query
  Formulários        React Hook Form
  Validação          Zod
  Autenticação       JWT Bearer emitido pelo backend ASP.NET Core
  Testes             Jest
  Lint               ESLint
  Formatação         Prettier
  Hospedagem         Vercel
  Backend externo    ASP.NET Core / REST
  Banco externo      PostgreSQL

## Escopo

Área administrativa: login/configuração inicial, visão geral, produtos, estoque, coleções, categorias, canais de venda e vendas. Catálogo público, personalizações, encomendas e feiras estão fora do escopo atual.

## Requirements

### Requirement: Fundação tecnológica

O frontend MUST utilizar React, TypeScript e Vite como SPA. O TypeScript SHOULD utilizar modo strict.

#### Scenario: Inicialização e build

-   **WHEN** as dependências são instaladas e os comandos documentados são executados
-   **THEN** a aplicação MUST iniciar localmente e gerar um build de produção válido

### Requirement: Design system

A interface MUST utilizar Tailwind CSS, shadcn/ui e Lucide React. Componentes reutilizáveis SHOULD centralizar tokens visuais e preservar acessibilidade.

#### Scenario: Nova interface

-   **WHEN** uma tela é implementada
-   **THEN** ela MUST reutilizar componentes adequados e adaptar-se a dispositivos móveis e desktop

### Requirement: Roteamento

A aplicação MUST utilizar React Router, disponibilizar rotas públicas somente para login/configuração inicial e proteger todas as rotas de negócio.

#### Scenario: Acesso direto

-   **WHEN** uma URL válida é acessada ou recarregada
-   **THEN** a aplicação MUST renderizar a rota correspondente, respeitando a autenticação

### Requirement: Estado global

A aplicação MUST utilizar Redux Toolkit para estado global de interface. Estados locais SHOULD permanecer nos componentes. Dados remotos MUST NOT ser duplicados no Redux sem justificativa.

#### Scenario: Preferência compartilhada

-   **WHEN** uma preferência global é alterada
-   **THEN** os componentes consumidores MUST refletir a alteração

### Requirement: Estado remoto

A aplicação MUST utilizar TanStack Query para consultas, mutações e cache da API REST. Consultas MUST representar carregamento, erro, sucesso e ausência de resultados.

#### Scenario: Mutação

-   **WHEN** uma alteração é confirmada pelo backend
-   **THEN** as consultas afetadas MUST ser invalidadas ou atualizadas

### Requirement: Formulários

Formulários de negócio MUST utilizar React Hook Form e Zod. A validação no cliente MUST NOT substituir a validação do servidor.

#### Scenario: Dados inválidos

-   **WHEN** um formulário viola seu schema
-   **THEN** a submissão MUST ser impedida e os erros apresentados

### Requirement: Integração REST

O frontend MUST consumir a API ASP.NET Core por uma camada HTTP centralizada, respeitando os contratos do backend e tratando erros sem expor detalhes sensíveis.

#### Scenario: Falha da API

-   **WHEN** uma operação retorna erro
-   **THEN** a interface MUST comunicar a falha sem indicar sucesso

### Requirement: Autenticação

A aplicação MUST autenticar com `POST /api/auth/login` e transmitir o JWT como `Authorization: Bearer` nas rotas protegidas. O token e sua expiração MUST ficar em `sessionStorage`, fora do Redux/Redux DevTools; senhas e segredos de servidor MUST NOT ser armazenados. Um `401` MUST limpar a sessão e redirecionar ao login sem repetir a chamada. A autorização definitiva MUST ocorrer no backend.

#### Scenario: Sessão inválida

-   **WHEN** uma pessoa sem sessão válida acessa a área administrativa
-   **THEN** a aplicação MUST bloquear o conteúdo protegido e encaminhar para autenticação

### Requirement: Configuração inicial da conta

A configuração inicial MUST enviar `username`, senha de 12–128 caracteres e `bootstrapKey` para `POST /api/auth/register`. A chave MUST NOT aparecer na tela de login, no bundle ou em logs. Como `sessionStorage` é acessível a JavaScript e o backend não oferece cookie HttpOnly, a implantação MUST usar HTTPS e mitigações contra XSS.

#### Scenario: Cadastro inicial concluído

-   **WHEN** a chave de instalação e os dados válidos são enviados antes da criação da primeira conta
-   **THEN** a aplicação MUST confirmar o cadastro e encaminhar ao login sem guardar a senha ou a chave

### Requirement: Telas de autenticação seguem o design do painel

As telas de login e configuração inicial SHALL usar a identidade visual e os padrões responsivos e acessíveis definidos para o painel, com formulários identificados, foco perceptível e mensagens associadas aos campos ou ao estado da operação.

#### Scenario: Login em diferentes tamanhos de tela

- **WHEN** uma pessoa abre o login em viewport móvel ou desktop
- **THEN** o cartão e os campos permanecem legíveis e utilizáveis, respeitando as cores, tipografia, espaçamento e alvos de toque documentados

#### Scenario: Erro de validação acessível

- **WHEN** um campo obrigatório ou inválido é submetido
- **THEN** a mensagem correspondente é exibida junto ao campo e anunciada como erro

### Requirement: Formulários de autenticação comunicam o estado da operação

O login e a configuração inicial SHALL impedir submissões repetidas enquanto a requisição está pendente e informar falhas de credenciais, chave de instalação, limite de tentativas ou indisponibilidade sem indicar sucesso.

#### Scenario: Requisição pendente

- **WHEN** uma requisição de login ou configuração inicial está em andamento
- **THEN** a ação de envio fica desabilitada e seu rótulo comunica o processamento

#### Scenario: Limite de tentativas

- **WHEN** a API responde com limite de requisições excedido
- **THEN** o formulário informa que a pessoa deve aguardar um minuto antes de tentar novamente

#### Scenario: Falha de conexão

- **WHEN** a API não pode ser alcançada durante login ou configuração inicial
- **THEN** a tela informa a falha e mantém os campos disponíveis para nova tentativa

### Requirement: Login preserva o destino solicitado e distingue avisos

Após autenticação bem-sucedida, o sistema SHALL retornar a pessoa à rota protegida solicitada, quando houver, e SHALL apresentar avisos contextuais de sessão expirada ou configuração inicial concluída sem confundi-los com erros do formulário.

#### Scenario: Retorno à rota protegida

- **WHEN** uma pessoa tenta acessar uma rota protegida sem sessão e depois conclui o login
- **THEN** o sistema abre a rota originalmente solicitada

#### Scenario: Sessão expirada

- **WHEN** uma sessão expira e a pessoa retorna ao login
- **THEN** o login apresenta o aviso de sessão expirada definido no design

#### Scenario: Configuração inicial concluída

- **WHEN** a primeira conta é criada com sucesso
- **THEN** a pessoa é encaminhada ao login e recebe a confirmação para entrar com a conta criada

### Requirement: Testes

A aplicação MUST utilizar Jest com suporte a TypeScript e JSX. Testes SHOULD cobrir validação, estado global, erros e proteção de rotas. Testes unitários MUST NOT depender de serviços de produção.

#### Scenario: Execução

-   **WHEN** a suíte é executada
-   **THEN** o Jest MUST retornar falha caso algum teste falhe

### Requirement: Qualidade

O projeto MUST utilizar ESLint e Prettier e documentar comandos de desenvolvimento, build, lint, formatação, verificação de tipos e testes.

#### Scenario: Integração de alteração

-   **WHEN** uma alteração é preparada para entrega
-   **THEN** build, lint, verificação de tipos e testes MUST passar

### Requirement: Deploy

O frontend MUST ser hospedável na Vercel. A URL pública da API MUST ser configurável por ambiente. O proxy do Vite MUST suportar desenvolvimento local; antes do deploy, o backend MUST permitir CORS da origem frontend ou fornecer proxy same-origin. Nenhum segredo de servidor ou chave de bootstrap MUST integrar o bundle.

#### Scenario: Rota em produção

-   **WHEN** uma rota da SPA é recarregada
-   **THEN** a hospedagem MUST entregar a aplicação para resolução pelo React Router

## Implementation guidance

Estrutura modular sugerida (não obrigatória):

``` text
src/
  app/                 # Providers, store e router
  features/
    auth/
    auth/
    overview/
    sales/
    products/
    collections/
    categories/
    sales-channels/
  api/
  components/ui/       # shadcn/ui, organizado por componente
  hooks/
  lib/
  types/
  styles/
  main.tsx
```

-   Redux Toolkit: estado global de interface; não utilizar RTK Query em paralelo para os mesmos dados do TanStack Query.
-   TanStack Query: chaves consistentes e invalidação após mutações.
-   React Hook Form: estado dos formulários; Zod: schemas de validação.
-   A sessão JWT do backend é a fonte de autenticação; não armazenar senha nem chave de bootstrap.
-   Jest: configurar transformação TS/JSX, aliases e ambiente DOM quando necessário. Não pressupor que o Jest reutilize automaticamente a configuração do Vite.
-   Configuração pública: VITE_API_BASE_URL. Nunca expor Jwt:Key ou Auth:BootstrapKey.
-   Manter manifesto, lockfile e exemplo de variáveis de ambiente versionados.

## Decisões pendentes e limites

React Testing Library é obrigatória conforme solicitação de inicialização; MSW permanece opcional. Versões exatas, gerenciador de pacotes, cliente HTTP, cobertura mínima e CI permanecem em aberto.

A organização de diretórios, modo strict, acessibilidade, segurança, cache e critérios de qualidade são detalhamentos propostos para revisão. Contratos de endpoints, permissões e identidade visual devem ser especificados separadamente.

O contrato de autenticação foi confirmado no código e no README do backend. Os demais contratos ainda não têm OpenAPI publicado. Dependências frontend e validações locais ainda aguardam Node/npm no ambiente de desenvolvimento.

## Uso no OpenSpec

Para uma especificação base, utilizar `openspec/specs/frontend/spec.md`. Para uma mudança sobre uma especificação existente, adaptar os requisitos às seções de delta (`ADDED Requirements`, `MODIFIED Requirements` ou `REMOVED Requirements`) conforme o estado real do repositório.
