# Tasks

## 1. Agrupamento dos dados

- [x] 1.1 Criar uma transformação dos pontos diários para períodos diários ou mensais, preenchendo meses do intervalo sem vendas com zero; cobrir soma, meses parciais, virada de ano e mês sem vendas com testes unitários.

## 2. Controles e representações do gráfico

- [x] 2.1 Adicionar seletores acessíveis de representação (barras/linhas) e agrupamento (dias/meses), mantendo o período selecionado e as escolhas independentes; verificar opções, mudanças e preservação do estado com testes de componente.
- [x] 2.2 Implementar as representações de barras e linhas para o mesmo modelo de dados, com escala e rótulos coerentes; verificar séries com valores iguais, zero e múltiplos períodos em testes colocalizados.
- [x] 2.3 Exibir tooltip com rótulo e total em reais por ponteiro e por foco/navegação de teclado; verificar os dois modos de interação e os nomes acessíveis em testes.

## 3. Layout e integração

- [x] 3.1 Ajustar as proporções entre gráfico e tabela por canal e o dimensionamento do SVG para priorizar o gráfico e manter rótulos mensais espaçados no modo de linhas; verificar intervalos longos e comportamento responsivo em testes de interface.
- [x] 3.2 Atualizar os testes integrados da Visão geral para alternar os dois seletores sem alterar as datas nem os indicadores; executar a suíte relevante, typecheck, lint e build para confirmar a integração final.
