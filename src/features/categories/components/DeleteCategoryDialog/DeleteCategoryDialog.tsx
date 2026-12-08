import { useState } from 'react';
import { HttpError } from '@/api/client';
import { Modal } from '@/components/common/Modal';
import { useDeleteCategory, useUpdateCategory } from '@/features/categories/hooks/useCategories';
import type { Category } from '@/features/categories/types/categories';

type Props = {
  category: Category;
  onClose: () => void;
  onDeleted: () => void;
  onDeactivated: () => void;
};

export function DeleteCategoryDialog({ category, onClose, onDeleted, onDeactivated }: Props) {
  const deleteMutation = useDeleteCategory();
  const updateMutation = useUpdateCategory();
  const [isBlocked, setIsBlocked] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const isPending = deleteMutation.isPending || updateMutation.isPending;

  async function deleteSelectedCategory() {
    setErrorMessage('');
    try {
      await deleteMutation.mutateAsync(category.id);
      onDeleted();
    } catch (error) {
      if (error instanceof HttpError && error.status === 409 && error.code === 'category_in_use') {
        setIsBlocked(true);
      } else {
        setErrorMessage(error instanceof Error ? error.message : 'Não foi possível excluir a categoria.');
      }
    }
  }

  async function deactivateSelectedCategory() {
    setErrorMessage('');
    try {
      await updateMutation.mutateAsync({
        id: category.id,
        payload: { name: category.name, description: category.description, isActive: false },
      });
      onDeactivated();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Não foi possível desativar a categoria.');
    }
  }

  return (
    <Modal
      onClose={onClose}
      title={`Excluir ${category.name}?`}
      subtitle={isBlocked ? 'Não foi possível excluir' : 'Confirme esta ação'}
    >
      {isBlocked ? (
        <>
          <p className="mb-5 rounded-[14px] bg-[var(--danger-bg)] p-4 text-sm text-[#8a2a2a]" role="alert">
            Há produtos usando esta categoria. Em vez de excluir, desative-a.
          </p>
          {errorMessage && <p className="mb-4 text-sm text-[#8a2a2a]" role="alert">{errorMessage}</p>}
          <footer className="flex items-center justify-between gap-3">
            <button
              className="min-h-11 rounded-[14px] border border-[#ddd3e2] bg-white px-5 text-sm font-semibold text-[var(--primary-dark)]"
              disabled={isPending}
              onClick={onClose}
              type="button"
            >
              Fechar
            </button>
            <button
              className="min-h-11 rounded-[14px] bg-[var(--primary)] px-5 text-sm font-semibold text-white disabled:opacity-60"
              disabled={isPending}
              onClick={() => void deactivateSelectedCategory()}
              type="button"
            >
              {updateMutation.isPending ? 'Desativando…' : 'Desativar categoria'}
            </button>
          </footer>
        </>
      ) : (
        <>
          <p className="mb-5 text-sm text-[var(--text-muted)]">Deseja excluir a categoria {category.name}?</p>
          {errorMessage && <p className="mb-4 rounded-xl bg-[var(--danger-bg)] p-3 text-sm text-[#8a2a2a]" role="alert">{errorMessage}</p>}
          <footer className="flex items-center justify-between gap-3">
            <button
              className="min-h-11 rounded-[14px] border border-[#ddd3e2] bg-white px-5 text-sm font-semibold text-[var(--primary-dark)]"
              disabled={isPending}
              onClick={onClose}
              type="button"
            >
              Cancelar
            </button>
            <button
              className="min-h-11 rounded-[14px] bg-[var(--danger)] px-5 text-sm font-semibold text-white disabled:opacity-60"
              disabled={isPending}
              onClick={() => void deleteSelectedCategory()}
              type="button"
            >
              {deleteMutation.isPending ? 'Excluindo…' : 'Excluir categoria'}
            </button>
          </footer>
        </>
      )}
    </Modal>
  );
}
