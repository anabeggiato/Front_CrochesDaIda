import { useState } from 'react';
import { DateRangeFilter } from '@/features/overview/components/DateRangeFilter';
import { DailyRevenueChart } from '@/features/overview/components/DailyRevenueChart';
import { SalesByChannelTable } from '@/features/overview/components/SalesByChannelTable';
import { SummaryCard } from '@/features/overview/components/SummaryCard';
import { getInitialDateRange, isValidDateRange } from '@/features/overview/utils/dateRange';
import { useSalesSummary } from '@/features/overview/hooks/useSalesSummary';

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit',
  month: '2-digit',
});

function formatDate(date: string) {
  if (!date) return '—';
  return dateFormatter.format(new Date(`${date}T12:00:00-03:00`));
}

export function OverviewPage() {
  const [initialRange] = useState(getInitialDateRange);
  const [startDate, setStartDate] = useState(initialRange.startDate);
  const [endDate, setEndDate] = useState(initialRange.endDate);
  const validDateRange = isValidDateRange(startDate, endDate);
  const summaryQuery = useSalesSummary(startDate, endDate, validDateRange);
  const periodLabel = validDateRange
    ? `${formatDate(startDate)} a ${formatDate(endDate)}`
    : 'período inválido';
  const summary = summaryQuery.data;

  return (
    <div className="mx-auto w-full max-w-[1440px]">
      <header className="mb-6 flex flex-col justify-between gap-5 xl:flex-row xl:items-start">
        <div>
          <h1 className="text-[26px] leading-tight font-bold text-[var(--text)]">Visão geral</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Somente vendas concluídas · período aplicado: {periodLabel}
          </p>
        </div>
        <DateRangeFilter
          endDate={endDate}
          onEndDateChange={setEndDate}
          onStartDateChange={setStartDate}
          startDate={startDate}
        />
      </header>

      {!validDateRange && (
        <p
          className="mb-4 rounded-xl bg-[var(--danger-bg)] p-4 text-sm text-[#8a2a2a]"
          role="alert"
        >
          A data inicial deve ser igual ou anterior à data final.
        </p>
      )}
      {validDateRange && summaryQuery.isPending && (
        <p aria-live="polite" className="mb-4 text-sm text-[var(--text-muted)]" role="status">
          Carregando resumo de vendas…
        </p>
      )}
      {validDateRange && summaryQuery.isError && (
        <div
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--danger-bg)] p-4 text-sm text-[#8a2a2a]"
          role="alert"
        >
          <span>
            {summaryQuery.error instanceof Error
              ? summaryQuery.error.message
              : 'Não foi possível carregar o resumo.'}
          </span>
          <button
            className="min-h-11 rounded-xl border border-[#ddd3e2] bg-white px-4 font-semibold text-[var(--primary-dark)]"
            onClick={() => void summaryQuery.refetch()}
            type="button"
          >
            Tentar novamente
          </button>
        </div>
      )}
      {summary && !summaryQuery.isError && (
        <>
          {summary.saleCount === 0 && (
            <p
              className="mb-4 rounded-xl bg-white p-4 text-sm text-[var(--text-muted)]"
              role="status"
            >
              Nenhuma venda no período. Registre uma venda ou amplie as datas.
            </p>
          )}
          <section aria-label="Indicadores de vendas" className="grid gap-4 md:grid-cols-3">
            <SummaryCard label="Vendas concluídas" value={String(summary.saleCount)} />
            <SummaryCard
              label="Descontos (gerais + itens)"
              value={currencyFormatter.format(summary.discountAmount)}
            />
            <SummaryCard
              label="Faturamento total"
              value={currencyFormatter.format(summary.totalAmount)}
            />
          </section>

          <div
            aria-label="Gráficos e canais de vendas"
            className="mt-6 grid min-w-0 items-stretch gap-4 xl:grid-cols-[minmax(0,2.2fr)_minmax(280px,0.8fr)]"
            role="group"
          >
            <DailyRevenueChart
              data={summary.byDay.map(({ date, totalAmount }) => ({ date, totalAmount }))}
              endDate={endDate}
              startDate={startDate}
            />
            <SalesByChannelTable data={summary.byChannel} />
          </div>
        </>
      )}
    </div>
  );
}
