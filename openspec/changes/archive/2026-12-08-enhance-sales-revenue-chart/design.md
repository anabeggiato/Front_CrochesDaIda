# Design

## Context

O cartão `DailyRevenueChart` recebe `byDay` da consulta de resumo e desenha barras HTML com largura mínima proporcional ao número de datas. A Visão geral coloca esse cartão e a tabela por canal em colunas `1.4fr / 1fr`. O resumo existente já fornece `totalAmount` por dia, e o intervalo selecionado permanece controlado pela página.

Ver `specs/overview/spec.md` para os comportamentos observáveis.

## Goals / Non-Goals

**Goals:**

- Manter as escolhas de visualização locais à Visão geral e aplicar ambas ao mesmo conjunto de dados.
- Derivar os totais mensais dos pontos diários do servidor, preenchendo com zero os meses do intervalo sem vendas.
- Dar espaço proporcional ao gráfico e manter uma área de plotagem útil para barras e linhas, sem perder acesso aos períodos diários em intervalos extensos.
- Expor o mesmo total por tooltip no mouse e por foco/navegação por teclado.

**Non-Goals:**

- Alterar o contrato da API, incluir uma consulta mensal, mudar os indicadores ou a tabela por canal.
- Adicionar biblioteca de gráficos ou salvar as preferências entre sessões.
- Alterar o intervalo selecionado quando o agrupamento mudar.

## Decisions

1. **Derivar os dados mensais no frontend.** O resumo já retorna faturamento diário autoritativo. Agrupar `totalAmount` por mês/ano evita tráfego e contrato duplicados; a transformação deve considerar os meses do intervalo inclusivo, inclusive buckets sem registros, com total zero. A alternativa de solicitar dados mensais ao backend não é necessária para esta mudança.

2. **Implementar barras e linhas com a infraestrutura já existente.** O gráfico atual não depende de uma biblioteca externa e o projeto orienta evitar dependência de charting. Manter a representação em SVG/HTML permite preservar escalas, rótulos e tooltips sem novo pacote; uma biblioteca poderia oferecer mais recursos, mas aumentaria bundle e superfície de manutenção para apenas dois modos.

3. **Usar controles nativos e estado local.** Dois campos `<select>` rotulados — representação (barras/linhas) e agrupamento (dias/meses) — terão estado local na página ou no cartão. Isso segue o comportamento já local dos filtros de período e evita persistência global sem solicitação.

4. **Compartilhar apresentação de valores entre hover e foco.** Cada barra ou ponto será alcançável por teclado; uma única apresentação contextual mostrará o rótulo do período e `totalAmount` em BRL. Texto acessível associado ao ponto continuará disponível mesmo sem hover, e a indicação visual não dependerá só de cor.

5. **Priorizar a área do gráfico em telas largas e reorganizar em telas estreitas.** A coluna do gráfico será ampliada em relação à tabela por canal. A área de plotagem terá altura útil consistente; em modo diário com muitos pontos, rótulos e pontos continuarão alcançáveis por rolagem horizontal, sem comprimir a área vertical.

## Risks / Trade-offs

- **Muitos pontos diários continuam exigindo rolagem horizontal.** A agregação mensal reduz a densidade; a rolagem preserva todos os dados diários sem tornar cada ponto ilegível.
- **Tooltips podem falhar em dispositivos sem hover.** Foco por teclado e conteúdo acessível por ponto oferecem o mesmo valor sem depender do ponteiro.
- **Intervalos podem começar ou terminar no meio do mês.** O primeiro e o último buckets mensais representam somente os dias incluídos no resumo daquele intervalo, apesar de serem rotulados pelo mês/ano.
