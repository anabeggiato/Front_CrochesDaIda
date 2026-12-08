type DailyRevenuePoint = { date: string; totalAmount: number };

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit',
  month: '2-digit',
});
const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

function formatDate(date: string) {
  return dateFormatter.format(new Date(`${date}T12:00:00-03:00`));
}

export function DailyRevenueChart({ data }: { data: DailyRevenuePoint[] }) {
  const maxRevenue = Math.max(...data.map((item) => item.totalAmount), 0);
  const chartWidth = Math.max(data.length * 48, 480);

  return (
    <section
      aria-labelledby="daily-revenue-title"
      className="min-w-0 rounded-[22px] border border-[var(--border)] bg-white p-[22px]"
    >
      <h2 className="text-base font-bold text-[var(--text)]" id="daily-revenue-title">
        Faturamento por dia
      </h2>
      {data.length === 0 ? (
        <p className="mt-4 text-sm text-[var(--text-muted)]">Sem dados diários neste período.</p>
      ) : (
        <div className="mt-5 overflow-x-auto pb-1" aria-label="Gráfico de faturamento por dia">
          <div
            aria-label="Faturamento por dia"
            className="flex h-[150px] items-end gap-2"
            role="list"
            style={{ minWidth: chartWidth }}
          >
            {data.map((item) => {
              const height = maxRevenue > 0 ? (item.totalAmount / maxRevenue) * 100 : 0;
              const dateLabel = formatDate(item.date);
              return (
                <div
                  aria-label={`${dateLabel}: ${currencyFormatter.format(item.totalAmount)}`}
                  className="flex h-full min-w-0 flex-1 flex-col justify-end"
                  key={item.date}
                  role="listitem"
                >
                  <div
                    aria-hidden="true"
                    className="w-full rounded-t-[10px] bg-[var(--accent)]"
                    style={{ height: `${height}%` }}
                  />
                  <span className="mt-2 text-center text-[11px] whitespace-nowrap text-[var(--text-muted)]">
                    {dateLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
