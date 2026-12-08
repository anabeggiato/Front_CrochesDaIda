import { useState } from 'react';
import { CategoryFormDialog } from '@/features/categories/components/CategoryFormDialog';
import { CategoryTable } from '@/features/categories/components/CategoryTable';
import { DeleteCategoryDialog } from '@/features/categories/components/DeleteCategoryDialog';
import { useCategories } from '@/features/categories/hooks/useCategories';
import type { Category } from '@/features/categories/types/categories';

export function CategoriesPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<Category>();
  const [categoryToDelete, setCategoryToDelete] = useState<Category>();
  const [successMessage, setSuccessMessage] = useState('');
  const categoriesQuery = useCategories();

  function openCreate() {
    setCategoryToEdit(undefined);
    setSuccessMessage('');
    setIsFormOpen(true);
  }

  function openEdit(category: Category) {
    setCategoryToEdit(category);
    setSuccessMessage('');
    setIsFormOpen(true);
  }

  function finishForm() {
    setSuccessMessage(categoryToEdit ? 'Categoria atualizada com sucesso.' : 'Categoria criada com sucesso.');
    setIsFormOpen(false);
    setCategoryToEdit(undefined);
  }

  function finishDelete(message: string) {
    setSuccessMessage(message);
    setCategoryToDelete(undefined);
  }

  return (
    <section className="mx-auto w-full max-w-[1440px]">
      <header className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-[26px] leading-tight font-bold">Categorias</h1>
          <p className="text-sm text-[var(--text-muted)]">Organize o catálogo</p>
        </div>
        <button
          className="min-h-11 rounded-[14px] bg-[var(--primary)] px-5 text-sm font-semibold text-white"
          onClick={openCreate}
          type="button"
        >
          + Nova categoria
        </button>
      </header>

      {categoriesQuery.isPending && (
        <div aria-label="Carregando categorias" className="rounded-[22px] border border-[var(--border)] bg-white p-8 text-sm text-[var(--text-muted)]" role="status">
          Carregando categorias…
        </div>
      )}

      {categoriesQuery.isError && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-[22px] bg-[var(--danger-bg)] p-5 text-sm text-[#8a2a2a] sm:flex-row sm:items-center" role="alert">
          <span>Não foi possível carregar as categorias.</span>
          <button
            className="min-h-11 rounded-xl border border-[#ddd3e2] bg-white px-4 font-semibold text-[var(--primary-dark)]"
            onClick={() => void categoriesQuery.refetch()}
            type="button"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {successMessage && <p className="mb-4 rounded-xl bg-[var(--tint)] p-3 text-sm text-[var(--primary-dark)]" role="status">{successMessage}</p>}

      {categoriesQuery.isSuccess && categoriesQuery.data.length === 0 && (
        <div className="rounded-[22px] border border-[var(--border)] bg-white p-8 text-center" role="status">
          <p className="mb-4 text-sm text-[var(--text-muted)]">Nenhuma categoria cadastrada.</p>
          <button className="min-h-11 rounded-[14px] bg-[var(--primary)] px-5 text-sm font-semibold text-white" onClick={openCreate} type="button">
            Cadastrar primeira categoria
          </button>
        </div>
      )}

      {categoriesQuery.isSuccess && categoriesQuery.data.length > 0 && (
        <CategoryTable categories={categoriesQuery.data} onEdit={openEdit} onDelete={setCategoryToDelete} />
      )}

      {isFormOpen && (
        <CategoryFormDialog
          category={categoryToEdit}
          onClose={() => setIsFormOpen(false)}
          onSaved={finishForm}
        />
      )}
      {categoryToDelete && (
        <DeleteCategoryDialog
          category={categoryToDelete}
          onClose={() => setCategoryToDelete(undefined)}
          onDeleted={() => finishDelete('Categoria excluída com sucesso.')}
          onDeactivated={() => finishDelete('Categoria desativada com sucesso.')}
        />
      )}
    </section>
  );
}
