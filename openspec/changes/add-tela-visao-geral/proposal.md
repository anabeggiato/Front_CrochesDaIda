![alt text](image.png)# Proposal

## Why

O painel autenticado precisa oferecer uma visão rápida dos resultados de vendas dentro de um período escolhido. A tela aproveitará o endpoint de resumo já documentado e permitirá acompanhar quantidade de vendas, descontos, faturamento e distribuição temporal e por canal sem duplicar regras ou dados do backend.

## What Changes

- Criar a tela protegida de Visão geral com filtro de data inicial e final.
- Consultar `GET /api/sales/summary` com o período selecionado e apresentar os totais, a série por dia e o agrupamento por canal.
- Exibir estados de carregamento, erro recuperável e ausência de vendas no período, mantendo valores ilustrativos do protótipo fora dos dados reais.
- Integrar a tela à rota e ao layout protegido já existentes, respeitando sessão JWT e o tratamento central de `401`.
- Adequar a composição do painel ao visual fornecido: filtros no cabeçalho, cartões de indicadores, gráfico diário, tabela por canal e navegação lateral com item ativo.

## Capabilities

### New Capabilities

- `overview`: consulta e apresentação do resumo de vendas do painel por período.

### Modified Capabilities

## Impact

- Nova feature `src/features/overview/` e composição da rota protegida `/visao-geral` atualmente provisória.
- Integração pelo cliente HTTP centralizado e pelo TanStack Query; não é necessário criar endpoints nem alterar contratos do backend.
- Reutilização dos tokens, padrões responsivos e componentes compartilhados definidos em `docs/design.md` e `docs/architecture.md`, seguindo a imagem fornecida para a composição da tela.
