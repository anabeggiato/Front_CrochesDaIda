# Tasks

## 1. Integração do resumo

- [x] 1.1 Confirmar o formato e o casing da resposta efetiva de `GET /api/sales/summary` com o contrato do backend disponível e definir tipos da feature apenas para os campos documentados; verificar com testes unitários de parsing/adaptação usando respostas representativas.
- [x] 1.2 Criar o adaptador e a consulta de resumo em `src/features/overview/`, usando `apiFetch` e TanStack Query com `startDate` e `endDate` na chave; verificar que as datas são enviadas como `AAAA-MM-DD`, a sessão é delegada ao cliente central e os testes cobrem sucesso e falha da API.
- [x] 1.3 Implementar a regra de período inicial no fuso de São Paulo e bloquear intervalo com início posterior ao fim; verificar limites inclusivos e validação com testes colocalizados.

## 2. Interface da Visão geral

- [x] 2.1 Criar a página e os componentes da feature seguindo a imagem: título “Visão geral”, subtítulo “Somente vendas concluídas” com período aplicado, filtros de data no topo à direita e três cartões (“Vendas concluídas”, “Descontos (gerais + itens)”, “Faturamento total”); distribuir arquivos por componente com teste e `index.ts`, verificando conteúdo, rótulos acessíveis e formatação BRL/datas.
- [x] 2.2 Apresentar `ByDay` no painel “Faturamento por dia” como barras proporcionais aos valores retornados, com rótulos de data legíveis, e `ByChannel` no painel “Por canal” como tabela Canal/Vendas/Total; usar tokens existentes, sem dependência externa de charting nem valores/canais/barras fixos, e verificar dados, escalas, nomes acessíveis e layout responsivo nos testes.
- [x] 2.3 Implementar carregamento, erro com ação de nova tentativa e estado sem vendas conforme as mensagens documentadas; verificar cada estado e a nova tentativa com testes de interface.

## 3. Integração à navegação e verificação

- [x] 3.1 Substituir a tela provisória da rota protegida `/visao-geral` pela página implementada e alinhar o `ProtectedLayout` existente à imagem: preservar sidebar fixa de 220px, navegação vertical e sessão/Sair no rodapé, aplicar `--tint` ao item ativo e manter o comportamento responsivo; verificar navegação autenticada, item ativo, sessão/logout e proteção nos testes da aplicação/layout.
- [x] 3.2 Executar testes unitários e de integração, lint, verificação de tipos e build, corrigindo falhas da mudança; verificar que os fluxos de carregamento, sucesso, vazio, falha e `401` funcionam sem chamada repetida.
