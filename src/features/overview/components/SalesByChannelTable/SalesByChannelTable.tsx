type ChannelSummary = {
  salesChannelId: string;
  salesChannelName: string;
  saleCount: number;
  totalAmount: number;
};

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function SalesByChannelTable({ data }: { data: ChannelSummary[] }) {
  return (
    <section
      aria-labelledby="sales-by-channel-title"
      className="min-w-0 rounded-[22px] border border-[var(--border)] bg-white p-[22px]"
    >
      <h2 className="text-base font-bold text-[var(--text)]" id="sales-by-channel-title">
        Por canal
      </h2>
      {data.length === 0 ? (
        <p className="mt-4 text-sm text-[var(--text-muted)]">
          Nenhum canal com vendas neste período.
        </p>
      ) : (
        <div className="mt-2 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Vendas concluídas agrupadas por canal</caption>
            <thead>
              <tr className="border-b border-[var(--border)] text-xs text-[var(--text-muted)]">
                <th className="px-3 py-3 font-semibold" scope="col">
                  Canal
                </th>
                <th className="px-3 py-3 font-semibold" scope="col">
                  Vendas
                </th>
                <th className="px-3 py-3 font-semibold" scope="col">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr
                  className="border-b border-[var(--border)] last:border-0"
                  key={item.salesChannelId}
                >
                  <th className="px-3 py-3 font-normal text-[var(--text)]" scope="row">
                    {item.salesChannelName}
                  </th>
                  <td className="px-3 py-3 text-[var(--text)]">{item.saleCount}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-[var(--text)]">
                    {currencyFormatter.format(item.totalAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
