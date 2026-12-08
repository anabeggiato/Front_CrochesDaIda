import { useSale } from '@/features/sales/hooks/useSales';
import { SalesDialog } from '@/features/sales/components/SalesDialog';
import { formatCents } from '@/features/sales/utils/salesMath';

type Props = { saleId: string; onClose: () => void; onEdit: () => void; onCancel: () => void };
const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  dateStyle: 'short',
  timeStyle: 'short',
});

export function SaleDetailDialog({ saleId, onClose, onEdit, onCancel }: Props) {
  const query = useSale(saleId);
  const sale = query.data;
  return (
    <SalesDialog
      onClose={onClose}
      title={sale ? `Venda ${dateFormatter.format(new Date(sale.saleDate))}` : 'Detalhe da venda'}
      subtitle={sale ? `Detalhe · ${sale.salesChannelName}` : undefined}
      wide
    >
      {query.isPending && <p role="status">Carregando venda…</p>}
      {query.isError && (
        <div role="alert" className="rounded-xl bg-[var(--danger-bg)] p-4 text-sm text-[#8a2a2a]">
          {query.error.message}
          {query.error instanceof Error && 'status' in query.error && query.error.status === 404 ? (
            <p>Venda não encontrada. Volte à lista.</p>
          ) : (
            <button className="ml-3 underline" onClick={() => void query.refetch()} type="button">
              Tentar novamente
            </button>
          )}
        </div>
      )}
      {sale && (
        <>
          <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto]">
            <ReadField label="Canal" value={sale.salesChannelName} />
            <ReadField label="Data e hora" value={dateFormatter.format(new Date(sale.saleDate))} />
            <span className="mt-6 h-fit rounded-full bg-[var(--tint)] px-3 py-1 text-center text-xs font-semibold text-[var(--primary-dark)]">
              {sale.status === 'Completed' ? 'Concluída' : 'Cancelada'}
            </span>
          </div>
          <div className="mt-4">
            <ReadField label="Observações" value={sale.notes || '—'} />
          </div>
          <div className="mt-4 overflow-x-auto rounded-[22px] border border-[var(--border)] p-4">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="text-xs text-[var(--text-muted)]">
                <tr>
                  {['Produto', 'Qtd', 'Preço unit.', 'Desconto', 'Total'].map((item) => (
                    <th className="border-b px-3 py-3" key={item}>
                      {item}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sale.items.map((item) => (
                  <tr key={item.id}>
                    <td className="border-b px-3 py-3">{item.productName}</td>
                    <td className="border-b px-3 py-3">{item.quantity}</td>
                    <td className="border-b px-3 py-3">
                      {formatCents(Math.round(item.unitPrice * 100))}
                    </td>
                    <td className="border-b px-3 py-3">
                      {formatCents(Math.round(item.discountAmount * 100))}
                    </td>
                    <td className="border-b px-3 py-3">
                      {formatCents(Math.round(item.totalAmount * 100))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 rounded-[18px] bg-[var(--bg)] p-4 text-sm">
            <TotalLine label="Subtotal" amount={sale.subtotal} />
            <TotalLine label="Desconto da venda" amount={sale.discountAmount} />
            <TotalLine label="Total" amount={sale.totalAmount} strong />
          </div>
          <p className="mt-3 text-xs text-[var(--text-muted)]">
            Itens não podem ser editados após o registro.
          </p>
          {sale.status === 'Completed' && (
            <div className="mt-4 flex justify-between">
              <button
                className="min-h-11 rounded-[14px] bg-[var(--danger)] px-5 font-semibold text-white"
                onClick={onCancel}
                type="button"
              >
                Cancelar venda
              </button>
              <button
                className="min-h-11 rounded-[14px] bg-[var(--primary)] px-5 font-semibold text-white"
                onClick={onEdit}
                type="button"
              >
                Editar venda
              </button>
            </div>
          )}
        </>
      )}
    </SalesDialog>
  );
}

function ReadField({ label, value }: { label: string; value: string }) {
  return (
    <label className="block text-xs font-semibold text-[var(--text-muted)]">
      {label}
      <span className="mt-1 block rounded-xl border border-[#ddd3e2] bg-[var(--bg)] p-3 text-sm font-normal text-[var(--text)]">
        {value}
      </span>
    </label>
  );
}
function TotalLine({
  label,
  amount,
  strong = false,
}: {
  label: string;
  amount: number;
  strong?: boolean;
}) {
  return (
    <div className={`flex justify-between py-1 ${strong ? 'font-bold' : ''}`}>
      <span>{label}</span>
      <span>{formatCents(Math.round(amount * 100))}</span>
    </div>
  );
}
