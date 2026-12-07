# Arquitetura do frontend — Crochês da Ida

## 1. Objetivo e referências

SPA administrativa em React, TypeScript e Vite, independente da API ASP.NET Core. Adotar arquitetura modular orientada a features, composição de componentes e testes colocados junto ao código.

- [Escopo funcional atual](ESCOPO_TELAS_FRONTEND.md)
- [Design system e regras visuais](design.md)
- [Protótipo](prototype.md)
- [Especificação tecnológica](../openspec/specs/frontend/spec.md)

O escopo atual compreende login/configuração inicial, visão geral, vendas, produtos/estoque, coleções, categorias e canais de venda. Catálogo público e encomendas não fazem parte desta entrega. O backend agora oferece autenticação JWT Bearer própria; o frontend deve usá-la e proteger as rotas de negócio. Não usar Supabase Auth.

## 2. Stack

React, TypeScript strict, Vite, Tailwind CSS 4, shadcn/ui, Lucide React, React Router, Redux Toolkit, TanStack Query, React Hook Form, Zod, Jest, React Testing Library, ESLint e Prettier. Vercel é o destino de hospedagem planejado.

## 3. Estrutura e dependências

```text
src/
  app/
    providers/
    router/
    store/
  api/
    client.ts
    errors.ts
  components/
    ui/
      Button/
        Button.tsx
        Button.test.tsx
        index.ts
    common/
    forms/
    feedback/
    layout/
  features/
    sales/
      api/
      components/
        SaleForm/
          SaleForm.tsx
          SaleForm.test.tsx
          index.ts
      hooks/
      pages/
        SalesPage/
          SalesPage.tsx
          SalesPage.test.tsx
          index.ts
      schemas/
      types/
      utils/
    overview/
    products/
    collections/
    categories/
    sales-channels/
  hooks/
  lib/
  types/
  utils/
  constants/
  styles/
  test/
  App.tsx
  main.tsx
  index.css
```

Criar diretórios conforme a necessidade, não como obrigação de preenchimento antecipado. `app` compõe providers, rotas e store; `api` contém infraestrutura HTTP; `features` contém lógica de negócio e adaptadores por recurso; `components` contém UI compartilhada. Dependências fluem de app para features e destas para módulos compartilhados. Módulos compartilhados não importam features. Evitar ciclos; integrações entre features usam interfaces públicas explícitas, sem importar detalhes internos.

## 4. Componentes e reutilização (obrigatório)

Cada componente reutilizável, inclusive os específicos de uma feature e os gerados pelo shadcn/ui, MUST possuir uma pasta própria com implementação e teste colocados lado a lado. Usar PascalCase para pastas e arquivos de componentes. Exemplo:

```text
components/common/StatusBadge/
  StatusBadge.tsx
  StatusBadge.test.tsx
  index.ts
```

Arquivos auxiliares opcionais: `StatusBadge.types.ts`, `StatusBadge.utils.ts` e seus testes. `index.ts` expõe somente a interface pública. Componentes compostos do shadcn podem manter primitivas relacionadas no mesmo módulo (por exemplo Dialog e DialogContent), com testes do conjunto; não misturar componentes sem relação.

- Antes de criar um componente, procurar alternativas existentes e estender por props, variantes ou composição.
- Extrair padrões repetidos de tabelas, campos, popups, indicadores, estados vazios e confirmações. Evitar duplicação de markup, estilos e regras.
- Preferir composição a componentes gigantes com muitas condicionais. Não criar abstrações genéricas prematuras nem fragmentar markup trivial sem benefício.
- Componentes compartilhados recebem dados e callbacks tipados; não conhecem endpoints nem regras específicas de vendas ou produtos.
- Componentes de feature podem usar hooks de negócio; páginas coordenam dados, navegação e composição, sem concentrar toda a implementação.
- Extrair lógica não visual reutilizável em hooks e funções puras; manter testes próximos.
- Usar alias `@/` para importações entre módulos; imports relativos para arquivos internos da mesma pasta.
- Ao adicionar componentes pelo CLI shadcn, mover os arquivos para pastas próprias, atualizar imports e criar testes; revisar alterações antes de sobrescrever componentes customizados.

## 5. Design e acessibilidade

Centralizar tokens do design em CSS e integrá-los ao tema Tailwind/shadcn. Respeitar cores, tipografia, espaçamento e popups definidos em design.md. Usar Lucide React para ícones. Garantir rótulos, foco, teclado, contraste e estados de carregamento, vazio, erro e sucesso. Não usar cor como único indicador. Formulários longos usam etapas com validação parcial e submissão final.

## 6. Estado e formulários

Redux Toolkit: estado global de interface realmente compartilhado. TanStack Query: consultas, mutações, cache e invalidação. React Hook Form + Zod: estado e validação de formulários. useState: estado local. Não duplicar dados remotos no Redux nem armazenar valores derivados sem necessidade. Filtros navegáveis podem ficar na URL. Configurar providers e hooks Redux tipados em app.

## 7. API e regras de negócio

Cliente HTTP centralizado usando fetch, base URL em `VITE_API_BASE_URL`, tratamento de respostas e erros tipados. Adaptadores por feature; componentes visuais não fazem fetch diretamente. Não colocar segredos em variáveis VITE_*. Respeitar contratos reais, sem inventar endpoints ou campos. Tratar 400, 404, 409 e falhas de conexão. Invalidar produtos após venda/cancelamento e atualizar consultas afetadas. Valores monetários em centavos para cálculos locais; servidor autoritativo. Exibir BRL e datas em America/Sao_Paulo; enviar ISO 8601 com offset conforme contrato.

Pendências: CategoryId ausente nos DTOs de leitura de produto impede edição segura; não inferir categoria sem identificador. Slug ausente no detalhe de coleção: usar listagem conforme escopo. Contrato OpenAPI ainda precisa ser publicado. Unidades de dimensões e peso ainda a confirmar. A sessão JWT não tem refresh token nem revogação imediata.

## 8. Testes e qualidade

Jest e React Testing Library são obrigatórios. Cada componente possui arquivo `.test.tsx` com testes significativos de comportamento: renderização, interação, estados e acessibilidade quando aplicáveis. Testar funções e hooks com `.test.ts` ou `.test.tsx` junto à implementação. Usar mocks de API em testes; não depender de backend real. MSW é opcional. Configuração e utilitários comuns em `src/test/`. Não impor percentual de cobertura ainda não acordado.

Antes de integrar mudanças, executar lint, typecheck, testes e build. Usar ESLint e Prettier. Não versionar node_modules, dist, coverage ou arquivos de ambiente locais; versionar package-lock.json e .env.example sem segredos.

## 9. OpenSpec e fluxo de desenvolvimento

Documentação permanente em docs; requisitos verificáveis em openspec/specs; propostas e tarefas em openspec/changes. Antes de implementar uma feature, consultar escopo, design, protótipo e arquitetura, identificar lacunas de API e registrar a mudança. Implementar componentes e testes juntos; atualizar documentação e arquivar mudanças conforme o fluxo OpenSpec adotado. Em caso de conflito entre especificações, não ampliar o escopo silenciosamente: registrar a divergência e obter decisão.

## 10. Critérios de revisão

- Cada novo componente tem pasta própria, teste e interface pública clara.
- Padrões existentes são reutilizados; duplicação é justificada ou removida.
- UI compartilhada não depende de regras de negócio ou endpoints.
- Estado, validação e integração respeitam as responsabilidades definidas.
- Implementação respeita o escopo atual e limitações da API.
- Lint, typecheck, testes e build passam.


## 11. Autenticação JWT do painel

Usar `POST /api/auth/login` e `POST /api/auth/register` conforme o escopo funcional atualizado. O backend emite JWT Bearer; não usar Supabase Auth. Guardar somente `accessToken` e `expiresAt` em `sessionStorage`, nunca a senha ou `bootstrapKey`. `sessionStorage` continua acessível a JavaScript; usar HTTPS e mitigações de XSS, reconhecendo que a API atual não oferece cookie HttpOnly. A chave de bootstrap é digitada apenas no formulário de configuração inicial e enviada diretamente ao endpoint; nunca é configuração VITE nem valor versionado.

O cliente HTTP central injeta `Authorization: Bearer ...` nas chamadas autenticadas. O token fica fora do Redux DevTools; o store contém somente estado autenticado e expiração. Em desenvolvimento, usar proxy Vite para evitar CORS local. Em `401`, limpar a sessão e encaminhar ao login sem repetir automaticamente a requisição. Proteger as rotas de negócio e encerrar a sessão no prazo informado por `expiresAt`. O logout é local, pois o backend não oferece revogação.


O proxy Vite atende desenvolvimento local na porta 3000 e encaminha `/api` ao backend na porta 5000. O CORS do backend foi configurado; antes do deploy, confirmar que a origem HTTPS da Vercel está permitida.
