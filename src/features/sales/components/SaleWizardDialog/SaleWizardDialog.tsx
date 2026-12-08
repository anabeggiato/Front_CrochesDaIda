import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { HttpError } from '@/api/client';
import { SalesDialog } from '@/features/sales/components/SalesDialog';
import { useCreateSale, useSaleProducts, useSalesChannels } from '@/features/sales/hooks/useSales';
import {
  formatCents,
  isoToSaoPauloLocal,
  parseMoneyToCents,
  saoPauloLocalToIso,
} from '@/features/sales/utils/salesMath';
import type { CreateSaleResponse } from '@/features/sales/types/sales';

const moneyInput = z
  .string()
  .refine(
    (value) => parseMoneyToCents(value) !== null,
    'Informe um valor com até duas casas decimais.',
  );
const formSchema = z.object({
  salesChannelId: z.string().min(1, 'Selecione um canal.'),
  saleDate: z.string().min(1, 'Informe data e hora.'),
  discountAmount: moneyInput,
  notes: z.string().max(750, 'Use no máximo 750 caracteres.'),
  items: z
    .array(
      z.object({
        productId: z.string().min(1, 'Selecione um produto.'),
        quantity: z.number().int().positive('Informe uma quantidade inteira maior que zero.'),
        discountAmount: moneyInput,
      }),
    )
    .min(1),
});
type FormValues = z.infer<typeof formSchema>;

type Props = { onClose: () => void; onSuccess: (sale: CreateSaleResponse) => void };
const stepFields = ['salesChannelId', 'saleDate', 'discountAmount', 'notes'] as const;

export function SaleWizardDialog({ onClose, onSuccess }: Props) {
  const channelsQuery = useSalesChannels();
  const productsQuery = useSaleProducts();
  const createMutation = useCreateSale();
  const channels = (channelsQuery.data ?? []).filter((channel) => channel.isActive);
  const products = (productsQuery.data ?? []).filter((product) => product.isAvailable);
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      salesChannelId: '',
      saleDate: isoToSaoPauloLocal(new Date().toISOString()),
      discountAmount: '0,00',
      notes: '',
      items: [{ productId: '', quantity: 1, discountAmount: '0,00' }],
    },
  });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'items' });
  const [step, setStep] = useState(1);
  const items = useWatch({ control: form.control, name: 'items' });
  const notes = useWatch({ control: form.control, name: 'notes' });
  const overallDiscount =
    parseMoneyToCents(useWatch({ control: form.control, name: 'discountAmount' })) ?? 0;
  const lineTotalCents = (items ?? []).reduce((sum, item) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    const discount = parseMoneyToCents(item.discountAmount) ?? 0;
    return (
      sum + Math.max(0, Math.round((product?.price ?? 0) * 100) * (item.quantity || 0) - discount)
    );
  }, 0);
  const subtotalCents = lineTotalCents;
  const totalCents = Math.max(0, subtotalCents - overallDiscount);

  async function continueFromHeader() {
    if (await form.trigger([...stepFields])) setStep(2);
  }
  async function continueFromItems() {
    const valid = await form.trigger('items');
    if (!valid) return;
    for (const [index, item] of (form.getValues('items') ?? []).entries()) {
      const product = products.find((candidate) => candidate.id === item.productId);
      const discount = parseMoneyToCents(item.discountAmount) ?? 0;
      if (product && discount > Math.round(product.price * 100) * item.quantity) {
        form.setError(`items.${index}.discountAmount`, {
          message: 'O desconto não pode exceder o valor bruto do item.',
        });
        return;
      }
      const requested = (form.getValues('items') ?? [])
        .filter((row) => row.productId === item.productId)
        .reduce((sum, row) => sum + row.quantity, 0);
      if (product && requested > product.stockQuantity) {
        setErrorMessage(
          `Estoque insuficiente para ${product.name}. Ajuste a quantidade antes de continuar.`,
        );
        return;
      }
    }
    if (overallDiscount > subtotalCents) {
      form.setError('discountAmount', {
        message: 'O desconto da venda não pode exceder o subtotal dos itens.',
      });
      setStep(1);
      return;
    }
    setErrorMessage('');
    setStep(3);
  }

  const [errorMessage, setErrorMessage] = useState('');
  async function submit() {
    const values = form.getValues();
    try {
      const result = await createMutation.mutateAsync({
        salesChannelId: values.salesChannelId,
        saleDate: saoPauloLocalToIso(values.saleDate),
        discountAmount: (parseMoneyToCents(values.discountAmount) ?? 0) / 100,
        notes: values.notes || null,
        items: values.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          discountAmount: (parseMoneyToCents(item.discountAmount) ?? 0) / 100,
        })),
      });
      onSuccess(result);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Não foi possível registrar a venda.';
      setErrorMessage(message);
      if (error instanceof HttpError && error.status === 409) setStep(2);
    }
  }

  return (
    <SalesDialog
      onClose={onClose}
      title="Nova venda"
      subtitle={`Etapa ${step} de 3 · ${['Cabeçalho', 'Itens', 'Revisão'][step - 1]}`}
      wide
    >
      <div
        aria-label={`Etapa ${step} de 3`}
        className="mb-5 grid grid-cols-3 gap-2"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={3}
        aria-valuenow={step}
      >
        {[1, 2, 3].map((value) => (
          <span
            className={`h-1.5 rounded-full ${value <= step ? 'bg-[var(--primary)]' : 'bg-[var(--border)]'}`}
            key={value}
          />
        ))}
      </div>
      {errorMessage && (
        <p
          className="mb-4 rounded-xl bg-[var(--danger-bg)] p-3 text-sm text-[#8a2a2a]"
          role="alert"
        >
          {errorMessage}
        </p>
      )}
      {(channelsQuery.isError || productsQuery.isError) && (
        <p
          className="mb-4 rounded-xl bg-[var(--danger-bg)] p-3 text-sm text-[#8a2a2a]"
          role="alert"
        >
          Não foi possível carregar canais e produtos. Feche e tente abrir a venda novamente.
        </p>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <Field label="Canal de venda" error={form.formState.errors.salesChannelId?.message}>
            <select className="form-control" {...form.register('salesChannelId')}>
              <option value="">Selecione um canal ativo</option>
              {channels.map((channel) => (
                <option key={channel.id} value={channel.id}>
                  {channel.name}
                </option>
              ))}
            </select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Data e hora" error={form.formState.errors.saleDate?.message}>
              <input
                className="form-control"
                type="datetime-local"
                {...form.register('saleDate')}
              />
            </Field>
            <Field label="Desconto da venda" error={form.formState.errors.discountAmount?.message}>
              <input
                className="form-control"
                inputMode="decimal"
                {...form.register('discountAmount')}
              />
            </Field>
          </div>
          <Field label="Observações" error={form.formState.errors.notes?.message}>
            <textarea
              className="form-control min-h-20"
              maxLength={750}
              {...form.register('notes')}
            />
            <small className="text-[var(--text-muted)]">{notes.length} / 750 caracteres</small>
          </Field>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          {fields.map((field, index) => {
            const product = products.find((candidate) => candidate.id === items[index]?.productId);
            const lineGross =
              Math.round((product?.price ?? 0) * 100) * (items[index]?.quantity || 0);
            const lineDiscount = parseMoneyToCents(items[index]?.discountAmount ?? '') ?? 0;
            return (
              <div
                className="grid gap-3 rounded-[18px] border border-[var(--border)] bg-[#fcfafc] p-3 sm:grid-cols-[minmax(150px,1fr)_80px_120px_120px_120px]"
                key={field.id}
              >
                <Field
                  label="Produto"
                  error={form.formState.errors.items?.[index]?.productId?.message}
                >
                  <select className="form-control" {...form.register(`items.${index}.productId`)}>
                    <option value="">Selecione</option>
                    {products.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                  <small className="text-[var(--text-muted)]">
                    Estoque: {product?.stockQuantity ?? '—'} · só disponíveis
                  </small>
                </Field>
                <Field label="Qtd" error={form.formState.errors.items?.[index]?.quantity?.message}>
                  <input
                    className="form-control"
                    min={1}
                    type="number"
                    {...form.register(`items.${index}.quantity`, { valueAsNumber: true })}
                  />
                </Field>
                <Field label="Preço unit.">
                  <input
                    aria-label={`Preço unitário ${index + 1}`}
                    className="form-control bg-[var(--bg)]"
                    readOnly
                    value={product ? formatCents(Math.round(product.price * 100)) : '—'}
                  />
                </Field>
                <Field
                  label="Desconto"
                  error={form.formState.errors.items?.[index]?.discountAmount?.message}
                >
                  <input
                    aria-label={`Desconto do item ${index + 1}`}
                    className="form-control"
                    inputMode="decimal"
                    {...form.register(`items.${index}.discountAmount`)}
                  />
                  <small className="text-[var(--text-muted)]">
                    Bruto: {formatCents(lineGross)}
                  </small>
                </Field>
                <Field label="Total líquido">
                  <input
                    aria-label={`Total líquido do item ${index + 1}`}
                    className="form-control bg-[var(--bg)]"
                    readOnly
                    value={formatCents(Math.max(0, lineGross - lineDiscount))}
                  />
                </Field>
                {fields.length > 1 && (
                  <button
                    className="min-h-11 text-sm text-[var(--danger)] sm:col-span-5 sm:justify-self-end"
                    type="button"
                    onClick={() => remove(index)}
                  >
                    Remover produto
                  </button>
                )}
              </div>
            );
          })}
          {products.length === 0 && (
            <p role="status" className="text-sm text-[var(--text-muted)]">
              Nenhum produto disponível para venda.
            </p>
          )}
          <button
            className="min-h-11 rounded-xl border border-[#ddd3e2] px-4 font-semibold text-[var(--primary-dark)]"
            onClick={() => append({ productId: '', quantity: 1, discountAmount: '0,00' })}
            type="button"
          >
            + Adicionar produto
          </button>
          <div className="rounded-[18px] bg-[var(--bg)] p-4 text-sm">
            Subtotal dos itens <strong className="float-right">{formatCents(subtotalCents)}</strong>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div className="rounded-[18px] bg-[var(--bg)] p-4 text-sm">
            <Total
              label="Canal · data"
              value={`${channels.find((channel) => channel.id === form.getValues('salesChannelId'))?.name ?? ''} · ${form.getValues('saleDate').replace('T', ' ')}`}
            />
            <Total
              label="Subtotal (já com descontos dos itens)"
              value={formatCents(subtotalCents)}
            />
            <Total
              label="Descontos nos itens"
              value={formatCents(
                (items ?? []).reduce(
                  (sum, item) => sum + (parseMoneyToCents(item.discountAmount) ?? 0),
                  0,
                ),
              )}
            />
            <Total label="Desconto da venda" value={formatCents(overallDiscount)} />
            <Total label="Total" value={formatCents(totalCents)} strong />
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Os valores finais são calculados pelo servidor ao salvar.
          </p>
        </div>
      )}

      <footer className="mt-5 flex justify-between gap-3">
        <button
          className="min-h-11 rounded-xl border border-[#ddd3e2] px-5 font-semibold text-[var(--primary-dark)]"
          type="button"
          onClick={() => (step === 1 ? onClose() : setStep(step - 1))}
        >
          {step === 1 ? 'Cancelar' : 'Voltar'}
        </button>
        {step < 3 ? (
          <button
            className="min-h-11 rounded-[14px] bg-[var(--primary)] px-5 font-semibold text-white"
            type="button"
            onClick={() => void (step === 1 ? continueFromHeader() : continueFromItems())}
          >
            {step === 2 ? 'Continuar' : 'Continuar'}
          </button>
        ) : (
          <button
            className="min-h-11 rounded-[14px] bg-[var(--primary)] px-5 font-semibold text-white disabled:opacity-60"
            disabled={createMutation.isPending}
            type="button"
            onClick={() => void submit()}
          >
            {createMutation.isPending ? 'Registrando…' : 'Registrar venda'}
          </button>
        )}
      </footer>
    </SalesDialog>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-xs font-semibold text-[var(--text-muted)]">
      {label}
      {children}
      <small className="block min-h-4 text-[#8a2a2a]">{error}</small>
    </label>
  );
}
function Total({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className={`flex justify-between gap-4 py-1 ${strong ? 'text-base font-bold' : ''}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
