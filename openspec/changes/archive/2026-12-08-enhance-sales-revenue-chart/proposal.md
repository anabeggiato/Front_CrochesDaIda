# Proposal

## Why

O gráfico de faturamento da Visão geral não revela o valor exato de cada período ao interagir com os dados e perde aproveitamento visual quando o intervalo contém muitos dias. Oferecer leitura por barras ou linhas e agregação diária ou mensal torna a comparação de faturamento mais útil sem exigir mudanças na API.

## What Changes

- Permitir alternar o gráfico de faturamento entre barras e linhas.
- Permitir agrupar os dados por dia ou por mês, mantendo o intervalo selecionado e agregando no frontend os totais diários fornecidos pela API.
- Exibir o faturamento total do dia ou mês ao apontar ou focar um ponto do gráfico, formatado em reais.
- Ajustar a proporção dos cartões de faturamento e de vendas por canal e manter uma área de gráfico estável e legível para intervalos longos.

## Capabilities

### New Capabilities

- `overview`: visualização interativa do faturamento da Visão geral, com tipo de gráfico, agregação temporal e valores acessíveis por interação.

### Modified Capabilities

Nenhuma. O repositório ainda não possui uma especificação base `overview` em `openspec/specs`; esta change estabelece a capacidade e registra os novos comportamentos visuais.

## Impact

- Frontend: `src/features/overview/components/DailyRevenueChart`, `src/features/overview/pages/OverviewPage` e seus testes.
- Dados: reutiliza `byDay[].totalAmount` da resposta existente de `GET /api/sales/summary`; o agrupamento mensal é calculado no frontend e não exige endpoint ou dependência de gráficos nova.
- Interface: os controles e dicas do gráfico devem permanecer acessíveis por teclado e responsivos, seguindo os tokens visuais do painel.
