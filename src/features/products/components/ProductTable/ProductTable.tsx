import type { Category, Collection, Product } from '@/features/products/types/products';

const priceFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

type ProductTableProps = {
  products: Product[];
  categories: Category[];
  collections: Collection[];
  onAdjustStock: (product: Product) => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
};

export function ProductTable({
  products,
  categories,
  collections,
  onAdjustStock,
  onEdit,
  onDelete,
}: ProductTableProps) {
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
  const collectionNames = new Map(collections.map((collection) => [collection.id, collection.name]));

  return (
    <div className="overflow-x-auto rounded-[22px] border border-[var(--border)] bg-white p-4 sm:p-5">
      <table className="w-full min-w-[900px] border-collapse text-left text-sm">
        <thead className="text-xs font-semibold text-[var(--text-muted)]">
          <tr>
            {['Nome', 'Categoria', 'Coleção', 'Preço', 'Situação', 'Estoque', 'Ações'].map(
              (heading) => (
                <th className="border-b border-[var(--border)] px-3 py-3" key={heading} scope="col">
                  {heading}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr className="border-b border-[var(--border)] last:border-0" key={product.id}>
              <th className="px-3 py-5 text-left font-normal" scope="row">
                <span className="block font-semibold text-[var(--text)]">{product.name}</span>
                <span className="block max-w-48 truncate text-xs text-[var(--text-muted)]">
                  {product.description || 'Sem descrição'}
                </span>
              </th>
              <td className="px-3 py-5">
                {categoryNames.get(product.categoryId) ?? 'Categoria indisponível'}
              </td>
              <td className="px-3 py-5">
                {collectionNames.get(product.collectionId) ?? 'Coleção indisponível'}
              </td>
              <td className="px-3 py-5 whitespace-nowrap">{priceFormatter.format(product.price)}</td>
              <td className="px-3 py-5">
                <span
                  className={`inline-flex min-h-6 items-center rounded-full px-3 py-1 text-xs font-semibold ${product.isAvailable ? 'bg-[var(--tint)] text-[var(--primary-dark)]' : 'bg-[#eeeeee] text-[#555]'}`}
                >
                  {product.isAvailable ? 'Disponível' : 'Indisponível'}
                </span>
              </td>
              <td className="px-3 py-5 tabular-nums">{product.stockQuantity}</td>
              <td className="px-2 py-3">
                <div className="flex items-center gap-1 whitespace-nowrap">
                  <button
                    className="min-h-11 px-2 font-semibold text-[var(--primary)]"
                    onClick={() => onAdjustStock(product)}
                    type="button"
                  >
                    Ajustar estoque
                  </button>
                  <button
                    className="min-h-11 px-2 font-semibold text-[var(--primary)]"
                    onClick={() => onEdit(product)}
                    type="button"
                  >
                    Editar
                  </button>
                  <button
                    className="min-h-11 px-2 font-semibold text-[var(--primary)]"
                    onClick={() => onDelete(product)}
                    type="button"
                  >
                    Excluir
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
