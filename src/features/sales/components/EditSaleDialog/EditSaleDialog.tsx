import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { HttpError } from '@/api/client';
import { SalesDialog } from '@/features/sales/components/SalesDialog';
import { useSale, useSalesChannels, useUpdateSale } from '@/features/sales/hooks/useSales';
import {
  formatCents,
  isoToSaoPauloLocal,
  parseMoneyToCents,
  saoPauloLocalToIso,
} from '@/features/sales/utils/salesMath';

const schema = z.object({
  salesChannelId: z.string().uuid('Selecione um canal.'),
  saleDate: z.string().min(1, 'Informe data e hora.'),
  discountAmount: z
    .string()
    .refine((value) => parseMoneyToCents(value) !== null, 'Informe até duas casas decimais.'),
  notes: z.string().max(750, 'Use no máximo 750 caracteres.'),
});
type Values = z.infer<typeof schema>;

export function EditSaleDialog({
  saleId,
  onClose,
  onSaved,
}: {
  saleId: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const saleQuery = useSale(saleId);
  const channelsQuery = useSalesChannels();
  const updateMutation = useUpdateSale();
  const sale = saleQuery.data;
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    values: sale
      ? {
          salesChannelId: sale.salesChannelId,
          saleDate: isoToSaoPauloLocal(sale.saleDate),
          discountAmount: sale.discountAmount.toFixed(2).replace('.', ','),
          notes: sale.notes ?? '',
        }
      : undefined,
  });
  const notes = useWatch({ control: form.control, name: 'notes' }) ?? '';

  async function submit(values: Values) {
    if (sale && (parseMoneyToCents(values.discountAmount) ?? 0) > Math.round(sale.subtotal * 100)) {
      form.setError('discountAmount', {
        message: 'O desconto da venda não pode exceder o subtotal dos itens.',
      });
      return;
    }
    try {
      await updateMutation.mutateAsync({
        id: saleId,
        payload: {
          salesChannelId: values.salesChannelId,
          saleDate: saoPauloLocalToIso(values.saleDate),
          discountAmount: (parseMoneyToCents(values.discountAmount) ?? 0) / 100,
          notes: values.notes || null,
        },
      });
      onSaved();
    } catch {
      /* keep the form values and report the API failure below */
    }
  }

  const error = updateMutation.error;
  return (
    <SalesDialog
      onClose={onClose}
      title="Editar venda"
      subtitle="Canal, data, desconto e observações"
    >
      {saleQuery.isPending && <p role="status">Carregando venda…</p>}
      {saleQuery.isError && <p role="alert">{saleQuery.error.message}</p>}
      {sale && sale.status !== 'Completed' && (
        <p role="alert">Vendas canceladas não podem ser alteradas.</p>
      )}
      {sale?.status === 'Completed' && (
        <form className="space-y-4" onSubmit={(event) => void form.handleSubmit(submit)(event)}>
          {error && (
            <p role="alert" className="rounded-xl bg-[var(--danger-bg)] p-3 text-sm text-[#8a2a2a]">
              {error instanceof HttpError && error.status === 404
                ? 'Venda não encontrada.'
                : error.message}
            </p>
          )}
          <label className="block text-xs font-semibold text-[var(--text-muted)]">
            Canal de venda
            <select className="form-control mt-1" {...form.register('salesChannelId')}>
              {(channelsQuery.data ?? [])
                .filter((channel) => channel.isActive || channel.id === sale.salesChannelId)
                .map((channel) => (
                  <option key={channel.id} value={channel.id}>
                    {channel.name}
                  </option>
                ))}
            </select>
            <small>{form.formState.errors.salesChannelId?.message}</small>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-semibold text-[var(--text-muted)]">
              Data e hora
              <input
                className="form-control mt-1"
                type="datetime-local"
                {...form.register('saleDate')}
              />
              <small>{form.formState.errors.saleDate?.message}</small>
            </label>
            <label className="text-xs font-semibold text-[var(--text-muted)]">
              Desconto da venda
              <input
                className="form-control mt-1"
                inputMode="decimal"
                {...form.register('discountAmount')}
              />
              <small>{form.formState.errors.discountAmount?.message}</small>
              <small className="block text-[var(--text-muted)]">
                O total será recalculado ao salvar · subtotal{' '}
                {formatCents(Math.round(sale.subtotal * 100))}
              </small>
            </label>
          </div>
          <label className="block text-xs font-semibold text-[var(--text-muted)]">
            Observações
            <textarea
              className="form-control mt-1 min-h-20"
              maxLength={750}
              {...form.register('notes')}
            />
            <small>{notes.length} / 750 caracteres</small>
          </label>
          <footer className="flex justify-between">
            <button className="min-h-11 rounded-xl border px-5" onClick={onClose} type="button">
              Cancelar
            </button>
            <button
              className="min-h-11 rounded-[14px] bg-[var(--primary)] px-5 font-semibold text-white disabled:opacity-50"
              disabled={updateMutation.isPending}
              type="submit"
            >
              {updateMutation.isPending ? 'Salvando…' : 'Salvar alterações'}
            </button>
          </footer>
        </form>
      )}
    </SalesDialog>
  );
}
