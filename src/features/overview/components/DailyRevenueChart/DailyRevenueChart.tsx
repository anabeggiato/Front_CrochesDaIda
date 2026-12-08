import { useState } from 'react';
import { groupRevenueByPeriod } from '@/features/overview/utils/groupRevenueByPeriod';
import type { RevenuePeriod } from '@/features/overview/utils/groupRevenueByPeriod';

type DailyRevenuePoint = { date: string; totalAmount: number };

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

type Props = {
  data: DailyRevenuePoint[];
  startDate: string;
  endDate: string;
};

export function DailyRevenueChart({ data, startDate, endDate }: Props) {
  const [chartType, setChartType] = useState<'bar' | 'line'>('bar');
  const [period, setPeriod] = useState<RevenuePeriod>('day');
  const [activePointKey, setActivePointKey] = useState<string | null>(null);
  const chartData = groupRevenueByPeriod(data, period, startDate, endDate);
  const maxRevenue = Math.max(...chartData.map((item) => item.totalAmount), 0);
  const pointWidth = period === 'month' ? 84 : 48;
  const chartWidth = Math.max(chartData.length * pointWidth, 480);
  const chartHeight = 210;
  const plotTop = 20;
  const plotBottom = 160;
  const linePoints = chartData.map((item, index) => {
    const x = chartData.length === 1
      ? chartWidth / 2
      : 24 + (index * (chartWidth - 48)) / (chartData.length - 1);
    const ratio = maxRevenue > 0 ? item.totalAmount / maxRevenue : 0;
    return { ...item, x, y: plotBottom - ratio * (plotBottom - plotTop) };
  });
  const linePath = linePoints.map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');
  const title = period === 'day' ? 'Faturamento por dia' : 'Faturamento por mês';
  const activePoint = chartData.find((item) => item.key === activePointKey);
  const tooltipId = 'revenue-chart-tooltip';

  function showPoint(pointKey: string) {
    setActivePointKey(pointKey);
  }

  function hidePoint() {
    setActivePointKey(null);
  }

  return (
    <section
      aria-labelledby="daily-revenue-title"
      className="flex h-full min-w-0 flex-col rounded-[22px] border border-[var(--border)] bg-white p-[22px]"
    >
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <h2 className="text-base font-bold text-[var(--text)]" id="daily-revenue-title">
          {title}
        </h2>
        <div className="flex flex-wrap gap-3">
          <label className="flex min-w-36 flex-col gap-1 text-xs font-semibold text-[var(--text-muted)]">
            Visualização do gráfico
            <select
              className="form-control min-h-10"
              onChange={(event) => setChartType(event.target.value as 'bar' | 'line')}
              value={chartType}
            >
              <option value="bar">Barras</option>
              <option value="line">Linhas</option>
            </select>
          </label>
          <label className="flex min-w-32 flex-col gap-1 text-xs font-semibold text-[var(--text-muted)]">
            Agrupar por
            <select
              className="form-control min-h-10"
              onChange={(event) => setPeriod(event.target.value as RevenuePeriod)}
              value={period}
            >
              <option value="day">Dias</option>
              <option value="month">Meses</option>
            </select>
          </label>
        </div>
      </header>
      {chartData.length === 0 ? (
        <p className="mt-4 text-sm text-[var(--text-muted)]">Sem dados diários neste período.</p>
      ) : (
        <div
          className="mt-5 flex min-h-[210px] flex-1 flex-col overflow-x-auto pb-1"
          role="region"
          aria-label={`Gráfico de ${title.toLowerCase()}`}
        >
          {chartType === 'bar' ? (
            <div
              aria-label={title}
              className="flex min-h-[210px] flex-1 items-stretch gap-2"
              role="list"
              data-chart-type={chartType}
              style={{ minWidth: chartWidth }}
            >
              {chartData.map((item) => {
                const height = maxRevenue > 0 ? (item.totalAmount / maxRevenue) * 100 : 0;
                return (
                  <div
                    aria-label={`${item.label}: ${currencyFormatter.format(item.totalAmount)}`}
                    className="flex min-w-0 flex-1 flex-col"
                    key={item.key}
                    aria-describedby={activePointKey === item.key ? tooltipId : undefined}
                    onBlur={hidePoint}
                    onFocus={() => showPoint(item.key)}
                    onMouseEnter={() => showPoint(item.key)}
                    onMouseLeave={hidePoint}
                    role="listitem"
                    tabIndex={0}
                  >
                    <div className="flex flex-1 items-end justify-center">
                      <div
                        aria-hidden="true"
                        className="w-full rounded-t-[10px] bg-[var(--accent)]"
                        style={{ height: `${height}%` }}
                      />
                    </div>
                    <span className="mt-2 text-center text-[11px] whitespace-nowrap text-[var(--text-muted)]">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <svg
              aria-label={title}
              className="block h-full min-h-[210px] w-full"
              data-chart-type={chartType}
              height="100%"
              preserveAspectRatio="none"
              role="list"
              style={{ minWidth: chartWidth }}
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              width="100%"
            >
              {linePoints.length > 1 && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="var(--primary)"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="3"
                />
              )}
              {linePoints.map((item) => (
                <g key={item.key}>
                  <circle
                    aria-describedby={activePointKey === item.key ? tooltipId : undefined}
                    aria-label={`${item.label}: ${currencyFormatter.format(item.totalAmount)}`}
                    className="cursor-pointer focus-visible:stroke-[var(--primary-dark)] focus-visible:stroke-[3]"
                    cx={item.x}
                    cy={item.y}
                    fill="var(--primary)"
                    onBlur={hidePoint}
                    onFocus={() => showPoint(item.key)}
                    onMouseEnter={() => showPoint(item.key)}
                    onMouseLeave={hidePoint}
                    r="5"
                    role="listitem"
                    tabIndex={0}
                  />
                  <text
                    aria-hidden="true"
                    fill="var(--text-muted)"
                    fontSize="11"
                    textAnchor="middle"
                    x={item.x}
                    y="195"
                  >
                    {item.label}
                  </text>
                </g>
              ))}
            </svg>
          )}
          {activePoint && (
            <p
              aria-atomic="true"
              aria-live="polite"
              className="mt-2 rounded-lg bg-[var(--tint)] px-3 py-2 text-sm font-semibold text-[var(--primary-dark)]"
              id={tooltipId}
              role="status"
            >
              {activePoint.label}: {currencyFormatter.format(activePoint.totalAmount)}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
