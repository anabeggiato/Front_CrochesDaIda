# Spec Delta

## Purpose

A Visão geral permite que uma pessoa autenticada acompanhe o desempenho das vendas concluídas no período escolhido, consultando os totais e agrupamentos fornecidos pela API.

## ADDED Requirements

### Requirement: Consultar resumo de vendas para um período

A Visão geral SHALL consultar o resumo de vendas da API para as datas inicial e final selecionadas, usando dias inclusivos no fuso de São Paulo.

#### Scenario: Abrir visão geral

- **WHEN** uma pessoa autenticada abre a tela com um período válido
- **THEN** a aplicação solicita `GET /api/sales/summary` com `startDate` e `endDate` no formato `AAAA-MM-DD`

#### Scenario: Período inválido

- **WHEN** a data inicial é posterior à data final
- **THEN** a aplicação informa a inconsistência e não solicita o resumo até que o período seja válido

### Requirement: Apresentar indicadores e agrupamentos do resumo

A tela SHALL apresentar quantidade de vendas, descontos totais e faturamento, além da distribuição por dia e por canal, usando os valores retornados pela API.

#### Scenario: Resumo carregado

- **WHEN** a API retorna um resumo para o período
- **THEN** a tela apresenta `SaleCount`, `DiscountAmount`, `TotalAmount`, `ByDay` e `ByChannel`, identifica o período aplicado e rotula os painéis “Faturamento por dia” e “Por canal”

#### Scenario: Tabela por canal

- **WHEN** o resumo contém vendas em um ou mais canais
- **THEN** a tabela apresenta para cada canal o nome, a quantidade de vendas e o total retornados pela API

#### Scenario: Valores do resumo

- **WHEN** a tela apresenta valores monetários
- **THEN** ela os formata em reais e apresenta datas no fuso de São Paulo sem recalcular ou substituir os valores autoritativos do servidor

### Requirement: Comunicar estados da consulta

A Visão geral SHALL comunicar carregamento, falha recuperável e ausência de vendas sem apresentar dados fictícios como resultado real.

#### Scenario: Consulta pendente

- **WHEN** o resumo está sendo carregado
- **THEN** a tela apresenta um estado de carregamento perceptível

#### Scenario: Falha recuperável

- **WHEN** a consulta falha por indisponibilidade ou erro não relacionado à sessão
- **THEN** a tela informa a falha e oferece uma ação para tentar novamente

#### Scenario: Nenhuma venda no período

- **WHEN** o resumo válido não contém vendas no período
- **THEN** a tela informa que não há vendas e orienta registrar uma venda ou ampliar as datas

#### Scenario: Sessão expirada

- **WHEN** a consulta recebe resposta `401`
- **THEN** o cliente central limpa a sessão e encaminha a pessoa ao login sem repetir a chamada
