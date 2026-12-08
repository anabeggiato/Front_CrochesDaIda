import { useState } from 'react';
import { Modal } from '@/components/common/Modal';
import { useDeleteCollection } from '@/features/collections/hooks/useCollections';
import type { Collection } from '@/features/collections/types/collections';

type Props = { collection: Collection; onClose: () => void; onDeleted: () => void };

export function DeleteCollectionDialog({ collection, onClose, onDeleted }: Props) {
  const deleteMutation = useDeleteCollection();
  const [errorMessage, setErrorMessage] = useState('');

  async function deleteSelectedCollection() {
    setErrorMessage('');
    try {
      await deleteMutation.mutateAsync(collection.id);
      onDeleted();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Não foi possível excluir a coleção.');
    }
  }

  return (
    <Modal onClose={onClose} title={`Excluir ${collection.name}?`} subtitle="Confirme esta ação">
      <p className="mb-5 text-sm text-[var(--text-muted)]">Deseja excluir a coleção {collection.name}?</p>
      {errorMessage && <p className="mb-4 rounded-xl bg-[var(--danger-bg)] p-3 text-sm text-[#8a2a2a]" role="alert">{errorMessage}</p>}
      <footer className="flex items-center justify-between gap-3">
        <button className="min-h-11 rounded-[14px] border border-[#ddd3e2] bg-white px-5 text-sm font-semibold text-[var(--primary-dark)]" disabled={deleteMutation.isPending} onClick={onClose} type="button">Cancelar</button>
        <button className="min-h-11 rounded-[14px] bg-[var(--danger)] px-5 text-sm font-semibold text-white disabled:opacity-60" disabled={deleteMutation.isPending} onClick={() => void deleteSelectedCollection()} type="button">{deleteMutation.isPending ? 'Excluindo…' : 'Excluir coleção'}</button>
      </footer>
    </Modal>
  );
}
