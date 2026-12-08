import { useState } from 'react';
import { useSales, useSalesChannels } from '@/features/sales/hooks/useSales';
import type { SalesFilters } from '@/features/sales/api/salesApi';
import { formatCents } from '@/features/sales/utils/salesMath';
import { SaleDetailDialog } from '@/features/sales/components/SaleDetailDialog';
import { SaleWizardDialog } from '@/features/sales/components/SaleWizardDialog';
import { EditSaleDialog } from '@/features/sales/components/EditSaleDialog';
import { CancelSaleDialog } from '@/features/sales/components/CancelSaleDialog';

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function SalesPage() {
  const [filters, setFilters] = useState<SalesFilters>({ page: 1, pageSize: 20 });
  const [selectedSaleId, setSelectedSaleId] = useState<string | null>(null);
  const [dialogMode, setDialogMode] = useState<'detail' | 'new' | 'edit' | 'cancel' | null>(null);
  const [successMessage, setSuccessMessage] = useState('');
  const validPeriod = !(
    filters.startDate &&
    filters.endDate &&
    filters.startDate > filters.endDate
  );
  const salesQuery = useSales(filters, validPeriod);
  const channelsQuery = useSalesChannels();
  const page = salesQuery.data;
  const totalPages = page ? Math.max(1, Math.ceil(page.totalCount / page.pageSize)) : 1;

  function updateFilter(patch: Partial<SalesFilters>) {
    setFilters((current) => ({ ...current, ...patch, page: 1 }));
  }

  return (
    <section className="mx-auto w-full max-w-[1440px]">
      <header className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <h1 className="text-[26px] leading-tight font-bold">Vendas</h1>
          <p className="text-sm text-[var(--text-muted)]">
            {page?.totalCount ?? '—'} vendas no período
          </p>
        </div>
        <button
          className="min-h-11 rounded-[14px] bg-[var(--primary)] px-5 text-sm font-semibold text-white"
          type="button"
          onClick={() => {
            setSelectedSaleId(null);
            setDialogMode('new');
          }}
        >
          + Nova venda
        </button>
      </header>

      <div className="mb-5 flex flex-wrap gap-3">
        <label className="flex min-h-11 min-w-40 flex-col justify-center rounded-xl border border-[#ddd3e2] bg-white px-3 text-xs text-[var(--text-muted)]">
          Período
          <span className="sr-only">Data inicial</span>
          <input
            aria-label="Data inicial"
            className="w-full bg-transparent text-sm text-[var(--text)] outline-none"
            type="date"
            value={filters.startDate ?? ''}
            onChange={(event) => updateFilter({ startDate: event.target.value || undefined })}
          />
        </label>
        <label className="flex min-h-11 min-w-40 flex-col justify-center rounded-xl border border-[#ddd3e2] bg-white px-3 text-xs text-[var(--text-muted)]">
          <span className="sr-only">Data final</span>
          <input
            aria-label="Data final"
            className="w-full bg-transparent pt-3 text-sm text-[var(--text)] outline-none"
            type="date"
            value={filters.endDate ?? ''}
            onChange={(event) => updateFilter({ endDate: event.target.value || undefined })}
          />
        </label>
        <label className="sr-only" htmlFor="sales-channel-filter">
          Canal de venda
        </label>
        <select
          id="sales-channel-filter"
          aria-label="Todos os canais"
          className="min-h-11 min-w-40 rounded-xl border border-[#ddd3e2] bg-white px-3 text-sm"
          value={filters.salesChannelId ?? ''}
          onChange={(event) => updateFilter({ salesChannelId: event.target.value || undefined })}
        >
          <option value="">Todos os canais</option>
          {(channelsQuery.data ?? []).map((channel) => (
            <option key={channel.id} value={channel.id}>
              {channel.name}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="sales-status-filter">
          Situação
        </label>
        <select
          id="sales-status-filter"
          aria-label="Todos os status"
          className="min-h-11 min-w-40 rounded-xl border border-[#ddd3e2] bg-white px-3 text-sm"
          value={filters.status ?? ''}
          onChange={(event) =>
            updateFilter({ status: (event.target.value || undefined) as SalesFilters['status'] })
          }
        >
          <option value="">Todos os status</option>
          <option value="Completed">Concluída</option>
          <option value="Cancelled">Cancelada</option>
        </select>
      </div>

      {filters.startDate && filters.endDate && filters.startDate > filters.endDate && (
        <p
          role="alert"
          className="mb-4 rounded-xl bg-[var(--danger-bg)] p-3 text-sm text-[#8a2a2a]"
        >
          A data inicial deve ser igual ou anterior à data final.
        </p>
      )}
      {successMessage && (
        <p
          role="status"
          className="mb-4 rounded-xl bg-[var(--tint)] p-3 text-sm text-[var(--primary-dark)]"
        >
          {successMessage}
        </p>
      )}
      {salesQuery.isPending && (
        <p role="status" aria-live="polite">
          Carregando vendas…
        </p>
      )}
      {salesQuery.isError && (
        <div
          role="alert"
          className="flex items-center justify-between rounded-xl bg-[var(--danger-bg)] p-4 text-sm text-[#8a2a2a]"
        >
          <span>{salesQuery.error.message}</span>
          <button
            className="min-h-11 rounded-xl border bg-white px-4"
            type="button"
            onClick={() => void salesQuery.refetch()}
          >
            Tentar novamente
          </button>
        </div>
      )}
      {page && !salesQuery.isError && (
        <>
          {page.items.length === 0 ? (
            <p
              role="status"
              className="rounded-[22px] border border-[var(--border)] bg-white p-8 text-sm text-[var(--text-muted)]"
            >
              Nenhuma venda encontrada para os filtros selecionados.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-[22px] border border-[var(--border)] bg-white p-5">
              <table className="w-full min-w-[850px] border-collapse text-left text-sm">
                <thead className="text-xs font-semibold text-[var(--text-muted)]">
                  <tr>
                    {['Data e hora', 'Canal', 'Situação', 'Subtotal', 'Desconto', 'Total', ''].map(
                      (heading) => (
                        <th className="border-b border-[var(--border)] px-3 py-3" key={heading}>
                          {heading}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {page.items.map((sale) => (
                    <tr key={sale.id} className="border-b border-[var(--border)] last:border-0">
                      <td className="px-3 py-5">{dateFormatter.format(new Date(sale.saleDate))}</td>
                      <td className="px-3 py-5">{sale.salesChannelName}</td>
                      <td className="px-3 py-5">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${sale.status === 'Completed' ? 'bg-[var(--tint)] text-[var(--primary-dark)]' : 'bg-[#eeeeee] text-[#555]'}`}
                        >
                          {sale.status === 'Completed' ? 'Concluída' : 'Cancelada'}
                        </span>
                      </td>
                      <td className="px-3 py-5">{formatCents(Math.round(sale.subtotal * 100))}</td>
                      <td className="px-3 py-5">
                        {formatCents(Math.round(sale.discountAmount * 100))}
                      </td>
                      <td className="px-3 py-5 font-bold">
                        {formatCents(Math.round(sale.totalAmount * 100))}
                      </td>
                      <td className="px-3 py-5">
                        <button
                          className="min-h-11 px-3 font-semibold text-[var(--primary)]"
                          type="button"
                          onClick={() => {
                            setSelectedSaleId(sale.id);
                            setDialogMode('detail');
                          }}
                        >
                          Ver
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <footer className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--text-muted)]">
            <span>
              Página {page.page} de {totalPages} · {page.pageSize} por página
            </span>
            <div className="flex gap-3">
              <button
                className="min-h-11 rounded-xl border border-[#ddd3e2] bg-white px-5 font-semibold text-[var(--primary-dark)] disabled:opacity-50"
                disabled={page.page <= 1}
                onClick={() =>
                  setFilters((current) => ({
                    ...current,
                    page: Math.max(1, (current.page ?? 1) - 1),
                  }))
                }
                type="button"
              >
                Anterior
              </button>
              <button
                className="min-h-11 rounded-xl border border-[#ddd3e2] bg-white px-5 font-semibold text-[var(--primary-dark)] disabled:opacity-50"
                disabled={page.page >= totalPages}
                onClick={() =>
                  setFilters((current) => ({ ...current, page: (current.page ?? 1) + 1 }))
                }
                type="button"
              >
                Próxima
              </button>
            </div>
          </footer>
        </>
      )}
      {dialogMode === 'detail' && selectedSaleId && (
        <SaleDetailDialog
          saleId={selectedSaleId}
          onClose={() => setDialogMode(null)}
          onEdit={() => setDialogMode('edit')}
          onCancel={() => setDialogMode('cancel')}
        />
      )}
      {dialogMode === 'new' && (
        <SaleWizardDialog
          onClose={() => setDialogMode(null)}
          onSuccess={(sale) => {
            setDialogMode(null);
            setSuccessMessage(
              `Venda registrada. Total: ${formatCents(Math.round(sale.totalAmount * 100))}`,
            );
          }}
        />
      )}
      {dialogMode === 'edit' && selectedSaleId && (
        <EditSaleDialog
          saleId={selectedSaleId}
          onClose={() => setDialogMode('detail')}
          onSaved={() => {
            setDialogMode('detail');
            setSuccessMessage('Venda atualizada.');
          }}
        />
      )}
      {dialogMode === 'cancel' && selectedSaleId && (
        <CancelSaleDialog
          saleId={selectedSaleId}
          onClose={() => setDialogMode('detail')}
          onCancelled={() => {
            setDialogMode('detail');
            setSuccessMessage('Venda cancelada. O estoque foi atualizado.');
          }}
        />
      )}
    </section>
  );
}
