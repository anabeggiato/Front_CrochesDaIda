import { useState } from 'react';
import { AdjustStockDialog } from '@/features/products/components/AdjustStockDialog';
import { DeleteProductDialog } from '@/features/products/components/DeleteProductDialog';
import { ProductFormDialog } from '@/features/products/components/ProductFormDialog';
import { ProductTable } from '@/features/products/components/ProductTable';
import { useProductCategories, useProductCollections, useProducts } from '@/features/products/hooks/useProducts';
import type { Product } from '@/features/products/types/products';

type DialogMode = 'create' | 'edit' | 'stock' | 'delete' | null;

export function ProductsPage() {
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [successMessage, setSuccessMessage] = useState('');
  const productsQuery = useProducts();
  const categoriesQuery = useProductCategories();
  const collectionsQuery = useProductCollections();

  const queries = [productsQuery, categoriesQuery, collectionsQuery];
  const isPending = queries.some((query) => query.isPending);
  const hasError = queries.some((query) => query.isError);
  const queryWithError = queries.find((query) => query.isError);
  const errorMessage = queryWithError?.error instanceof Error ? queryWithError.error.message : null;

  function openDialog(mode: DialogMode, product: Product | null = null) {
    setSelectedProduct(product);
    setDialogMode(mode);
    setSuccessMessage('');
  }

  function closeDialog() {
    setDialogMode(null);
    setSelectedProduct(null);
  }

  function finishDialog(message: string) {
    setSuccessMessage(message);
    closeDialog();
  }

  return (
    <section className="mx-auto w-full max-w-[1440px]">
      <header className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-[26px] leading-tight font-bold">Produtos</h1>
          <p className="text-sm text-[var(--text-muted)]">Catálogo e estoque</p>
        </div>
        <button
          className="min-h-11 rounded-[14px] bg-[var(--primary)] px-5 text-sm font-semibold text-white"
          onClick={() => openDialog('create')}
          type="button"
        >
          + Novo produto
        </button>
      </header>

      {isPending && (
        <div
          aria-label="Carregando produtos"
          className="rounded-[22px] border border-[var(--border)] bg-white p-8 text-sm text-[var(--text-muted)]"
          role="status"
        >
          Carregando produtos…
        </div>
      )}

      {hasError && (
        <div
          className="flex flex-col items-start justify-between gap-3 rounded-[22px] bg-[var(--danger-bg)] p-5 text-sm text-[#8a2a2a] sm:flex-row sm:items-center"
          role="alert"
        >
          <span>
            Não foi possível carregar os produtos e seus cadastros relacionados.
            {errorMessage && <span className="mt-1 block">{errorMessage}</span>}
          </span>
          <button
            className="min-h-11 rounded-xl border border-[#ddd3e2] bg-white px-4 font-semibold text-[var(--primary-dark)]"
            onClick={() => void Promise.all(queries.map((query) => query.refetch()))}
            type="button"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {successMessage && (
        <p
          className="mb-4 rounded-xl bg-[var(--tint)] p-3 text-sm text-[var(--primary-dark)]"
          role="status"
        >
          {successMessage}
        </p>
      )}

      {!isPending && !hasError && productsQuery.data && categoriesQuery.data && collectionsQuery.data && (
        productsQuery.data.length === 0 ? (
          <div
            className="rounded-[22px] border border-[var(--border)] bg-white p-8 text-center"
            role="status"
          >
            <p className="mb-4 text-sm text-[var(--text-muted)]">Nenhum produto cadastrado.</p>
            <button
              className="min-h-11 rounded-[14px] bg-[var(--primary)] px-5 text-sm font-semibold text-white"
              onClick={() => openDialog('create')}
              type="button"
            >
              Cadastrar primeiro produto
            </button>
          </div>
        ) : (
          <ProductTable
            products={productsQuery.data}
            categories={categoriesQuery.data}
            collections={collectionsQuery.data}
            onAdjustStock={(product) => openDialog('stock', product)}
            onEdit={(product) => openDialog('edit', product)}
            onDelete={(product) => openDialog('delete', product)}
          />
        )
      )}

      {dialogMode === 'create' && categoriesQuery.data && collectionsQuery.data && (
        <ProductFormDialog
          categories={categoriesQuery.data}
          collections={collectionsQuery.data}
          onClose={closeDialog}
          onSaved={() => finishDialog('Produto criado com sucesso.')}
        />
      )}
      {dialogMode === 'edit' && selectedProduct && categoriesQuery.data && collectionsQuery.data && (
        <ProductFormDialog
          key={selectedProduct.id}
          product={selectedProduct}
          categories={categoriesQuery.data}
          collections={collectionsQuery.data}
          onClose={closeDialog}
          onSaved={() => finishDialog('Produto atualizado com sucesso.')}
        />
      )}
      {dialogMode === 'stock' && selectedProduct && (
        <AdjustStockDialog
          product={selectedProduct}
          onClose={closeDialog}
          onSaved={() => finishDialog('Estoque atualizado com sucesso.')}
        />
      )}
      {dialogMode === 'delete' && selectedProduct && (
        <DeleteProductDialog
          product={selectedProduct}
          onClose={closeDialog}
          onDeleted={() => finishDialog('Produto excluído com sucesso.')}
        />
      )}
    </section>
  );
}
