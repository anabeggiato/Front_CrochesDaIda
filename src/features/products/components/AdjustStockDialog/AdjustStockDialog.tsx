import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Modal } from '@/components/common/Modal';
import { useUpdateProductStock } from '@/features/products/hooks/useProducts';
import { updateProductStockSchema } from '@/features/products/types/products';
import type { Product, UpdateProductStock } from '@/features/products/types/products';

type Props = {
  product: Product;
  onClose: () => void;
  onSaved: () => void;
};

export function AdjustStockDialog({ product, onClose, onSaved }: Props) {
  const mutation = useUpdateProductStock();
  const [errorMessage, setErrorMessage] = useState('');
  const form = useForm<UpdateProductStock>({
    resolver: zodResolver(updateProductStockSchema),
  });

  async function submit(payload: UpdateProductStock) {
    setErrorMessage('');
    try {
      await mutation.mutateAsync({ id: product.id, payload });
      onSaved();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Não foi possível salvar o novo saldo.',
      );
    }
  }

  return (
    <Modal onClose={onClose} title="Ajustar estoque" subtitle={product.name}>
      <form className="space-y-4" noValidate onSubmit={form.handleSubmit(submit)}>
        <Field label="Saldo atual">
          <input
            className="form-control bg-[var(--bg)]"
            readOnly
            type="number"
            value={product.stockQuantity}
          />
        </Field>
        <Field
          label="Novo saldo"
          hint="Substitui o saldo atual; não é entrada nem saída."
          error={form.formState.errors.stockQuantity?.message}
        >
          <input
            className="form-control"
            min="0"
            step="1"
            type="number"
            {...form.register('stockQuantity', { valueAsNumber: true })}
          />
        </Field>
        {errorMessage && (
          <p className="rounded-xl bg-[var(--danger-bg)] p-3 text-sm text-[#8a2a2a]" role="alert">
            {errorMessage}
          </p>
        )}
        <footer className="flex justify-between pt-2">
          <button
            className="min-h-11 rounded-xl border border-[#ddd3e2] px-5 font-semibold text-[var(--primary-dark)]"
            onClick={onClose}
            type="button"
          >
            Cancelar
          </button>
          <button
            className="min-h-11 rounded-[14px] bg-[var(--primary)] px-5 font-semibold text-white disabled:opacity-50"
            disabled={mutation.isPending}
            type="submit"
          >
            {mutation.isPending ? 'Salvando…' : 'Salvar saldo'}
          </button>
        </footer>
      </form>
    </Modal>
  );
}

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-xs font-semibold text-[var(--text-muted)]">
      {label}
      {children}
      {hint && <small className="mt-1 block text-xs font-normal">{hint}</small>}
      <small className="block min-h-4 text-[#8a2a2a]">{error}</small>
    </label>
  );
}
