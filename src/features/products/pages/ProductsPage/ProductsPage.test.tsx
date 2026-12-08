import { fireEvent, render, screen } from '@testing-library/react';
import { ProductsPage } from './ProductsPage';
import { useProductCategories, useProductCollections, useProducts } from '@/features/products/hooks/useProducts';

jest.mock('@/features/products/hooks/useProducts', () => ({
  useProducts: jest.fn(),
  useProductCategories: jest.fn(),
  useProductCollections: jest.fn(),
  useCreateProduct: () => ({ mutateAsync: jest.fn(), isPending: false }),
  useUpdateProduct: () => ({ mutateAsync: jest.fn(), isPending: false }),
  useUpdateProductStock: () => ({ mutateAsync: jest.fn(), isPending: false }),
  useDeleteProduct: () => ({ mutateAsync: jest.fn(), isPending: false }),
}));

const product = {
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

function mockQueries(overrides: { products?: object; categories?: object; collections?: object } = {}) {
  jest.mocked(useProducts).mockReturnValue({
    data: [product],
    isPending: false,
    isError: false,
    refetch: jest.fn(),
    ...overrides.products,
  } as never);
  jest.mocked(useProductCategories).mockReturnValue({
    data: [{ id: product.categoryId, name: 'Bolsas', description: '', isActive: true }],
    isPending: false,
    isError: false,
    refetch: jest.fn(),
    ...overrides.categories,
  } as never);
  jest.mocked(useProductCollections).mockReturnValue({
    data: [{ id: product.collectionId, name: 'Verão', slug: 'verao', description: '', isActive: true }],
    isPending: false,
    isError: false,
    refetch: jest.fn(),
    ...overrides.collections,
  } as never);
}

describe('ProductsPage', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders the catalogue table from API data and opens create action', () => {
    mockQueries();
    render(<ProductsPage />);

    expect(screen.getByRole('heading', { name: 'Produtos' })).toBeInTheDocument();
    expect(screen.getByText('Catálogo e estoque')).toBeInTheDocument();
    expect(screen.getByText('Bolsa de crochê')).toBeInTheDocument();
    expect(screen.getByText('Bolsas')).toBeInTheDocument();
    expect(screen.getByText('Verão')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '+ Novo produto' }));
    expect(screen.getByRole('dialog', { name: 'Novo produto' })).toBeInTheDocument();
    expect(screen.getByLabelText(/^Nome/)).toHaveValue('');
  });

  it('opens edit, stock adjustment and delete dialogs from the row actions', () => {
    mockQueries();
    render(<ProductsPage />);

    fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
    expect(screen.getByRole('dialog', { name: 'Editar produto' })).toBeInTheDocument();
    expect(screen.getByLabelText(/^Nome/)).toHaveValue('Bolsa de crochê');
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));

    fireEvent.click(screen.getByRole('button', { name: 'Ajustar estoque' }));
    expect(screen.getByRole('dialog', { name: 'Ajustar estoque' })).toBeInTheDocument();
    expect(screen.getByLabelText(/^Saldo atual/)).toHaveValue(4);
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));

    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }));
    expect(screen.getByRole('dialog', { name: 'Excluir produto?' })).toBeInTheDocument();
  });

  it('communicates loading, empty and retryable error states', () => {
    mockQueries({ products: { data: undefined, isPending: true } });
    const { rerender } = render(<ProductsPage />);
    expect(screen.getByRole('status')).toHaveTextContent('Carregando produtos');

    mockQueries({ products: { data: [], isPending: false } });
    rerender(<ProductsPage />);
    expect(screen.getByRole('status')).toHaveTextContent('Nenhum produto cadastrado.');

    const refetch = jest.fn();
    mockQueries({ products: { data: undefined, isError: true, refetch } });
    rerender(<ProductsPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(refetch).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível carregar os produtos');
  });
});
