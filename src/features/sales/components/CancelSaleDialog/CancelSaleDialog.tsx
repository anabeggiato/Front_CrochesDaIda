import { useState } from 'react';
import { HttpError } from '@/api/client';
import { SalesDialog } from '@/features/sales/components/SalesDialog';
import { useCancelSale, useSale } from '@/features/sales/hooks/useSales';
import { formatCents } from '@/features/sales/utils/salesMath';

const formatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  dateStyle: 'short',
  timeStyle: 'short',
});

export function CancelSaleDialog({
  saleId,
  onClose,
  onCancelled,
}: {
  saleId: string;
  onClose: () => void;
  onCancelled: () => void;
}) {
  const saleQuery = useSale(saleId);
  const cancelMutation = useCancelSale();
  const [errorMessage, setErrorMessage] = useState('');
  const sale = saleQuery.data;

  async function confirm() {
    setErrorMessage('');
    try {
      await cancelMutation.mutateAsync(saleId);
      onCancelled();
    } catch (error) {
      setErrorMessage(
        error instanceof HttpError && error.status === 409
          ? 'Esta venda já está cancelada.'
          : error instanceof HttpError && error.status === 404
            ? 'Venda não encontrada.'
            : error instanceof Error
              ? error.message
              : 'Não foi possível cancelar a venda.',
      );
    }
  }

  return (
    <SalesDialog onClose={onClose} title="Cancelar esta venda?" subtitle="Confirmação">
      {saleQuery.isPending && <p role="status">Carregando venda…</p>}
      {saleQuery.isError && <p role="alert">{saleQuery.error.message}</p>}
      {sale && sale.status !== 'Completed' && <p role="alert">Esta venda já está cancelada.</p>}
      {sale?.status === 'Completed' && (
        <>
          <div className="rounded-[18px] bg-[var(--bg)] p-4 text-sm">
            <Line label="Data" value={formatter.format(new Date(sale.saleDate))} />
            <Line label="Canal" value={sale.salesChannelName} />
            <Line label="Total" value={formatCents(Math.round(sale.totalAmount * 100))} bold />
          </div>
          <p className="mt-3 text-xs text-[var(--text-muted)]">
            O estoque dos itens será devolvido. A venda cancelada não poderá ser alterada.
          </p>
          {errorMessage && (
            <p
              className="mt-3 rounded-xl bg-[var(--danger-bg)] p-3 text-sm text-[#8a2a2a]"
              role="alert"
            >
              {errorMessage}
            </p>
          )}
          <footer className="mt-5 flex justify-between">
            <button
              className="min-h-11 rounded-xl border border-[#ddd3e2] px-5 font-semibold text-[var(--primary-dark)]"
              onClick={onClose}
              type="button"
            >
              Voltar
            </button>
            <button
              className="min-h-11 rounded-[14px] bg-[var(--danger)] px-5 font-semibold text-white disabled:opacity-50"
              disabled={cancelMutation.isPending}
              onClick={() => void confirm()}
              type="button"
            >
              {cancelMutation.isPending ? 'Cancelando…' : 'Cancelar venda'}
            </button>
          </footer>
        </>
      )}
    </SalesDialog>
  );
}

function Line({ label, value, bold = false }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between py-1 ${bold ? 'font-bold' : ''}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
