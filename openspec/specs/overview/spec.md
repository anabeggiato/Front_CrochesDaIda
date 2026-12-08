# overview Specification

## Purpose

A Visão geral permite que a pessoa autenticada explore o faturamento das vendas concluídas por diferentes representações e períodos, mantendo os valores do resumo da API como fonte dos dados.

## Requirements

### Requirement: Alternar a representação do gráfico de faturamento

O gráfico de faturamento SHALL permitir escolher entre barras e linhas e SHALL aplicar a representação selecionada aos mesmos dados e agrupamento temporal.

#### Scenario: Exibir barras

- **WHEN** a pessoa seleciona a representação de barras
- **THEN** o faturamento de cada período aparece como uma barra e os valores correspondem ao agrupamento temporal selecionado

#### Scenario: Exibir linhas

- **WHEN** a pessoa seleciona a representação de linhas
- **THEN** o faturamento de cada período aparece como um ponto conectado aos períodos vizinhos e os valores correspondem ao mesmo agrupamento selecionado

### Requirement: Agrupar o faturamento por dia ou mês

O gráfico SHALL permitir agrupar o resumo por dia ou por mês sem alterar o intervalo de datas selecionado nem consultar um endpoint adicional.

#### Scenario: Visualizar por dia

- **WHEN** a pessoa seleciona agrupamento diário
- **THEN** o gráfico apresenta os totais diários retornados pelo resumo para o intervalo aplicado

#### Scenario: Visualizar por mês

- **WHEN** a pessoa seleciona agrupamento mensal
- **THEN** o gráfico soma os totais diários do resumo dentro de cada mês do intervalo e identifica cada período com mês e ano

#### Scenario: Trocar o agrupamento com qualquer representação

- **WHEN** a pessoa troca entre dias e meses enquanto usa barras ou linhas
- **THEN** a representação escolhida permanece selecionada e o gráfico atualiza os pontos para o novo agrupamento

### Requirement: Consultar o total de um período no gráfico

Cada período do gráfico SHALL expor seu faturamento total em reais quando apontado com o mouse ou alcançado pelo teclado.

#### Scenario: Apontar um período

- **WHEN** a pessoa posiciona o ponteiro sobre uma barra ou ponto
- **THEN** a interface apresenta o rótulo da data ou mês e o total vendido naquele período formatado em reais

#### Scenario: Navegar pelo gráfico com teclado

- **WHEN** a pessoa move o foco por uma barra ou ponto usando o teclado
- **THEN** a interface apresenta o mesmo rótulo do período e total em reais disponível ao interagir com o mouse

### Requirement: Manter o gráfico legível em intervalos longos

O cartão de faturamento SHALL preservar uma área de plotagem útil para intervalos longos e usar o espaço disponível no layout sem comprimir o gráfico ou deixar uma área inferior desnecessariamente vazia.

#### Scenario: Exibir intervalo diário longo

- **WHEN** o agrupamento diário contém mais períodos do que cabem na largura do cartão
- **THEN** a área de plotagem mantém altura útil, preserva a leitura dos dados e permite alcançar todos os períodos

#### Scenario: Distribuir o espaço entre os cartões

- **WHEN** a Visão geral apresenta o gráfico de faturamento ao lado da tabela por canal em uma tela larga
- **THEN** o gráfico recebe espaço suficiente para seus controles, rótulos e períodos, ocupa a altura disponível no cartão e a tabela por canal permanece legível
