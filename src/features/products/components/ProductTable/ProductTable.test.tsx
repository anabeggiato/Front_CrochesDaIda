import { fireEvent, render, screen } from '@testing-library/react';
import type { Category, Collection, Product } from '@/features/products/types/products';
import { ProductTable } from './ProductTable';

const product: Product = {
  id: '00000000-0000-4000-8000-000000000001',
  name: 'Bolsa de crochê',
  description: 'Feita à mão',
  height: 20,
  width: 15,
  weight: 300,
  price: 89.9,
  isAvailable: true,
  categoryId: '00000000-0000-4000-8000-000000000002',
  collectionId: '00000000-0000-4000-8000-000000000003',
  stockQuantity: 4,
};

const categories: Category[] = [
  { id: product.categoryId, name: 'Bolsas', description: '', isActive: true },
];
const collections: Collection[] = [
  { id: product.collectionId, name: 'Verão', slug: 'verao', description: '', isActive: true },
];

describe('ProductTable', () => {
  it('shows product data and resolves category and collection names', () => {
    render(
      <ProductTable
        products={[product]}
        categories={categories}
        collections={collections}
        onAdjustStock={jest.fn()}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />,
    );

    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('row', { name: /Bolsa de crochê Feita à mão Bolsas Verão/ })).toBeInTheDocument();
    expect(screen.getByText(/R\$\s*89,90/)).toBeInTheDocument();
    expect(screen.getByText('Disponível')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
  });

  it('communicates unavailable related records and product status', () => {
    render(
      <ProductTable
        products={[{ ...product, categoryId: '00000000-0000-4000-8000-000000000004', isAvailable: false }]}
        categories={categories}
        collections={[]}
        onAdjustStock={jest.fn()}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />,
    );

    expect(screen.getByText('Categoria indisponível')).toBeInTheDocument();
    expect(screen.getByText('Coleção indisponível')).toBeInTheDocument();
    expect(screen.getByText('Indisponível')).toBeInTheDocument();
  });

  it('delegates row actions for the selected product', () => {
    const onAdjustStock = jest.fn();
    const onEdit = jest.fn();
    const onDelete = jest.fn();
    render(
      <ProductTable
        products={[product]}
        categories={categories}
        collections={collections}
        onAdjustStock={onAdjustStock}
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Ajustar estoque' }));
    fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }));
    expect(onAdjustStock).toHaveBeenCalledWith(product);
    expect(onEdit).toHaveBeenCalledWith(product);
    expect(onDelete).toHaveBeenCalledWith(product);
  });
});
