import { useState } from 'react';
import { Modal } from '@/components/common/Modal';
import { useDeleteProduct } from '@/features/products/hooks/useProducts';
import type { Product } from '@/features/products/types/products';

type Props = {
  product: Product;
  onClose: () => void;
  onDeleted: () => void;
};

export function DeleteProductDialog({ product, onClose, onDeleted }: Props) {
  const mutation = useDeleteProduct();
  const [errorMessage, setErrorMessage] = useState('');

  async function confirm() {
    setErrorMessage('');
    try {
      await mutation.mutateAsync(product.id);
      onDeleted();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Não foi possível excluir o produto.';
      setErrorMessage(
        `${message} Se o produto estiver vinculado a uma venda, desative a disponibilidade em vez de excluí-lo.`,
      );
    }
  }

  return (
    <Modal onClose={onClose} title="Excluir produto?" subtitle="Confirmação">
      <div className="rounded-[18px] bg-[var(--bg)] p-4 text-sm">
        <p className="font-semibold">{product.name}</p>
        <p className="mt-2 text-[var(--text-muted)]">
          Esta ação não pode ser desfeita. Produtos ligados a vendas podem não ser excluídos.
        </p>
      </div>
      {errorMessage && (
        <p className="mt-4 rounded-xl bg-[var(--danger-bg)] p-3 text-sm text-[#8a2a2a]" role="alert">
          {errorMessage}
        </p>
      )}
      <footer className="mt-5 flex justify-between">
        <button
          className="min-h-11 rounded-xl border border-[#ddd3e2] px-5 font-semibold text-[var(--primary-dark)]"
          onClick={onClose}
          type="button"
        >
          Cancelar
        </button>
        <button
          className="min-h-11 rounded-[14px] bg-[var(--danger)] px-5 font-semibold text-white disabled:opacity-50"
          disabled={mutation.isPending}
          onClick={() => void confirm()}
          type="button"
        >
          {mutation.isPending ? 'Excluindo…' : 'Excluir produto'}
        </button>
      </footer>
    </Modal>
  );
}
