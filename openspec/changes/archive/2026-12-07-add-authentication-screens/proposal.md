# Proposal

## Why

As telas de autenticação já existem, mas ainda precisam ser conferidas e refinadas como experiência visual completa do painel. Consolidar login, sessão expirada e configuração da conta inicial evita lacunas de apresentação sem ampliar o escopo para cadastro público.

## What Changes

- Refinar as telas públicas de login e configuração inicial conforme os tokens, tipografia, espaçamento, responsividade e acessibilidade documentados.
- Cobrir visual e funcionalmente estados de envio, validação, falha de autenticação, limite de tentativas, sessão expirada e configuração concluída.
- Preservar o fluxo de conta única, a rota discreta `/configuracao`, os contratos existentes e o retorno à rota protegida solicitada após login.
- Atualizar a especificação de autenticação do frontend para explicitar os comportamentos observáveis dessas telas.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `frontend`: explicitar apresentação, estados e navegação dos fluxos de login e configuração inicial.

## Impact

- Telas e formulários existentes em `src/features/auth/components/`, rotas em `src/app/router/` e testes colocalizados.
- Nenhuma alteração necessária nos endpoints ou contratos da API (`POST /api/auth/login` e `POST /api/auth/register`).
- Referências: `docs/design.md`, `docs/ESCOPO_TELAS_FRONTEND.md`, `docs/architecture.md`, `docs/prototype.md` e `openspec/specs/frontend/spec.md`. O documento do protótipo registra que o link externo não foi verificado; detalhes visuais específicos não confirmados nele não serão tratados como requisito.
