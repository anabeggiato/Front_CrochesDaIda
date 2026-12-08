import { useState } from 'react';
import { CollectionFormDialog } from '@/features/collections/components/CollectionFormDialog';
import { CollectionTable } from '@/features/collections/components/CollectionTable';
import { DeleteCollectionDialog } from '@/features/collections/components/DeleteCollectionDialog';
import { useCollections } from '@/features/collections/hooks/useCollections';
import type { Collection } from '@/features/collections/types/collections';

type DialogMode = 'create' | 'edit' | 'delete' | null;

export function CollectionsPage() {
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [selectedCollection, setSelectedCollection] = useState<Collection>();
  const [successMessage, setSuccessMessage] = useState('');
  const collectionsQuery = useCollections();

  function openCreate() {
    setSelectedCollection(undefined);
    setSuccessMessage('');
    setDialogMode('create');
  }

  function openEdit(collection: Collection) {
    setSelectedCollection(collection);
    setSuccessMessage('');
    setDialogMode('edit');
  }

  function openDelete(collection: Collection) {
    setSelectedCollection(collection);
    setSuccessMessage('');
    setDialogMode('delete');
  }

  function closeDialog() {
    setDialogMode(null);
    setSelectedCollection(undefined);
  }

  function finishDialog(message: string) {
    setSuccessMessage(message);
    closeDialog();
  }

  return (
    <section className="mx-auto w-full max-w-[1440px]">
      <header className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-[26px] leading-tight font-bold">Coleções</h1>
          <p className="text-sm text-[var(--text-muted)]">Agrupe seus produtos</p>
        </div>
        <button className="min-h-11 rounded-[14px] bg-[var(--primary)] px-5 text-sm font-semibold text-white" onClick={openCreate} type="button">+ Nova coleção</button>
      </header>

      {successMessage && <p className="mb-4 rounded-xl bg-[var(--tint)] p-3 text-sm text-[var(--primary-dark)]" role="status">{successMessage}</p>}

      {collectionsQuery.isPending && (
        <div aria-label="Carregando coleções" className="rounded-[22px] border border-[var(--border)] bg-white p-8 text-sm text-[var(--text-muted)]" role="status">Carregando coleções…</div>
      )}
      {collectionsQuery.isError && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-[22px] bg-[var(--danger-bg)] p-5 text-sm text-[#8a2a2a] sm:flex-row sm:items-center" role="alert">
          <span>Não foi possível carregar as coleções.</span>
          <button className="min-h-11 rounded-xl border border-[#ddd3e2] bg-white px-4 font-semibold text-[var(--primary-dark)]" onClick={() => void collectionsQuery.refetch()} type="button">Tentar novamente</button>
        </div>
      )}
      {collectionsQuery.isSuccess && collectionsQuery.data.length === 0 && (
        <div className="rounded-[22px] border border-[var(--border)] bg-white p-8 text-center" role="status">
          <p className="mb-4 text-sm text-[var(--text-muted)]">Nenhuma coleção cadastrada.</p>
          <button className="min-h-11 rounded-[14px] bg-[var(--primary)] px-5 text-sm font-semibold text-white" onClick={openCreate} type="button">Cadastrar primeira coleção</button>
        </div>
      )}
      {collectionsQuery.isSuccess && collectionsQuery.data.length > 0 && (
        <CollectionTable collections={collectionsQuery.data} onEdit={openEdit} onDelete={openDelete} />
      )}
      {(dialogMode === 'create' || dialogMode === 'edit') && (
        <CollectionFormDialog
          key={selectedCollection?.id ?? 'new'}
          collection={dialogMode === 'edit' ? selectedCollection : undefined}
          onClose={closeDialog}
          onSaved={() => finishDialog(dialogMode === 'edit' ? 'Coleção atualizada com sucesso.' : 'Coleção criada com sucesso.')}
        />
      )}
      {dialogMode === 'delete' && selectedCollection && (
        <DeleteCollectionDialog
          collection={selectedCollection}
          onClose={closeDialog}
          onDeleted={() => finishDialog('Coleção excluída com sucesso.')}
        />
      )}
    </section>
  );
}
