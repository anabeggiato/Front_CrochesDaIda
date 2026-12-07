# Crochês da Ida — Frontend

SPA administrativa em React + TypeScript + Vite. O backend é um repositório independente em C# / ASP.NET Core. A fundação inclui autenticação JWT Bearer contra o backend, proteção de rotas e uma página administrativa mínima; não inclui telas de negócio.

## Requisitos

- Node.js 22.20 ou superior e npm compatível.
- Frontend local em `http://localhost:3000`.
- API local em `http://localhost:5000`.

## Configuração da API e sessão

Defina `VITE_API_BASE_URL` para a URL do backend (padrão local: `http://localhost:5000`). Durante o desenvolvimento, o Vite serve o frontend na porta 3000 e encaminha `/api` para `VITE_API_BASE_URL`. O CORS do backend foi configurado; em produção, confirme que permite a origem HTTPS da Vercel. O frontend nunca recebe `Jwt__Key` nem `Auth__BootstrapKey` de configuração. A chave de bootstrap é fornecida uma única vez no formulário de configuração inicial e enviada ao endpoint; remova-a da configuração do servidor depois de criar a conta. A sessão é mantida em `sessionStorage` até `expiresAt`; sair remove a sessão local. O token continua acessível a JavaScript da página, portanto `sessionStorage` não equivale a cookie HttpOnly; manter HTTPS e reduzir riscos de XSS.

## Instalação e execução

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Validação

```bash
npm run lint
npm run typecheck
npm test
npm run test:coverage
npm run build
```

`npm run preview` serve localmente o build de produção. O alias `@/` aponta para `src/` no Vite, TypeScript e Jest.

## OpenSpec

Instale a CLI e inicialize/atualize as instruções do fluxo no repositório:

```bash
npm install -g @fission-ai/openspec@latest
openspec init
```

O contexto e a especificação base estão em `openspec/config.yaml` e `openspec/specs/frontend/spec.md`.

## Referências obrigatórias

- `docs/architecture.md`
- `docs/design.md`
- `docs/ESCOPO_TELAS_FRONTEND.md`
- `docs/prototype.md`
- `openspec/specs/frontend/spec.md`

## Divergências documentais registradas

`frontend-spec.md` descrevia catálogo público, personalizações, feiras, encomendas e Supabase Auth. O escopo atual exclui catálogo público/encomendas e especifica autenticação JWT própria do backend. A configuração OpenSpec foi alinhada a esse escopo; o arquivo tecnológico antigo fornecido em Downloads não foi alterado. Esta fundação inclui apenas login, configuração inicial, sessão e proteção de rotas, sem telas de negócio.

A versão atualizada de `docs/ESCOPO_TELAS_FRONTEND.md` acrescenta autenticação, mas conserva trechos anteriores que dizem que a API não tem autenticação e listam login fora do escopo. O frontend segue a seção final de autenticação, confirmada no backend, e trata os trechos anteriores como desatualizados; essa inconsistência ainda deve ser corrigida no documento fonte.

O acesso ao protótipo Claude Artifacts não foi verificado. Limitações de contratos do backend estão registradas no escopo e na arquitetura e devem ser resolvidas antes das telas afetadas.
