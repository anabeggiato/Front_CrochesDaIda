import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  createProduct,
  deleteProduct,
  getCategories,
  getCollections,
  getProducts,
  updateProduct,
  updateProductStock,
} from '@/features/products/api/productsApi';
import { ProductsPage } from './ProductsPage';

jest.mock('@/features/products/api/productsApi', () => ({
  createProduct: jest.fn(),
  deleteProduct: jest.fn(),
  getCategories: jest.fn(),
  getCollections: jest.fn(),
  getProducts: jest.fn(),
  updateProduct: jest.fn(),
  updateProductStock: jest.fn(),
}));

const productId = '00000000-0000-4000-8000-000000000001';
const categoryId = '00000000-0000-4000-8000-000000000002';
const collectionId = '00000000-0000-4000-8000-000000000003';
let products: Array<Record<string, unknown>>;

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <ProductsPage />
    </QueryClientProvider>,
  );
}

async function advanceFromBasics() {
  fireEvent.change(screen.getByLabelText(/^Nome/), { target: { value: 'Bolsa' } });
  fireEvent.change(screen.getByLabelText(/^Categoria/), { target: { value: categoryId } });
  fireEvent.change(screen.getByLabelText(/^Coleção/), { target: { value: collectionId } });
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Continuar' })));
  await screen.findByLabelText(/Altura \(cm\)/);
}

async function advanceFromMeasures() {
  fireEvent.change(screen.getByLabelText(/Altura \(cm\)/), { target: { value: '20' } });
  fireEvent.change(screen.getByLabelText(/Largura \(cm\)/), { target: { value: '15' } });
  fireEvent.change(screen.getByLabelText(/Peso \(g\)/), { target: { value: '300' } });
  fireEvent.change(screen.getByLabelText(/^Preço/), { target: { value: '89.9' } });
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Continuar' })));
  await screen.findByRole('progressbar', { name: 'Etapa 3 de 3' });
}

describe('ProductsPage integrated catalogue workflow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    products = [];
    jest.mocked(getProducts).mockImplementation(async () => products as never);
    jest.mocked(getCategories).mockResolvedValue([
      { id: categoryId, name: 'Bolsas', description: '', isActive: true },
    ]);
    jest.mocked(getCollections).mockResolvedValue([
      { id: collectionId, name: 'Verão', slug: 'verao', description: '', isActive: true },
    ]);
    jest.mocked(createProduct).mockImplementation(async (payload) => {
      const created = {
        id: productId,
        ...payload,
      };
      products = [created];
      return {
        id: productId,
        name: payload.name,
        height: payload.height,
        width: payload.width,
        weight: payload.weight,
        price: payload.price,
        stockQuantity: payload.stockQuantity,
      };
    });
    jest.mocked(updateProduct).mockImplementation(async (_id, payload) => {
      products = products.map((product) => ({ ...product, ...payload }));
    });
    jest.mocked(updateProductStock).mockImplementation(async (_id, payload) => {
      products = products.map((product) => ({ ...product, stockQuantity: payload.stockQuantity }));
    });
    jest.mocked(deleteProduct).mockImplementation(async () => {
      products = [];
      return { message: 'Produto excluído com sucesso.' };
    });
  });

  it('creates, edits, adjusts stock, and deletes a product through the page', async () => {
    renderPage();
    await screen.findByText('Nenhum produto cadastrado.');

    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar primeiro produto' }));
    await advanceFromBasics();
    await advanceFromMeasures();
    fireEvent.change(screen.getByLabelText(/^Estoque inicial/), { target: { value: '4' } });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Criar produto' })));

    expect(await screen.findByRole('status')).toHaveTextContent('Produto criado com sucesso.');
    expect(await screen.findByText('Bolsa')).toBeInTheDocument();
    expect(screen.getByText('Bolsas')).toBeInTheDocument();
    expect(screen.getByText('Verão')).toBeInTheDocument();
    expect(createProduct).toHaveBeenCalledWith(
      expect.objectContaining({ categoryId, collectionId, stockQuantity: 4 }),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
    await screen.findByRole('dialog', { name: 'Editar produto' });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Continuar' })));
    await screen.findByLabelText(/Altura \(cm\)/);
    fireEvent.change(screen.getByLabelText(/^Preço/), { target: { value: '99.9' } });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Continuar' })));
    await screen.findByRole('progressbar', { name: 'Etapa 3 de 3' });
    await act(async () =>
      fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' })),
    );
    await waitFor(() => expect(updateProduct).toHaveBeenCalled());
    expect(updateProduct).toHaveBeenCalledWith(
      productId,
      expect.objectContaining({ categoryId, price: 99.9 }),
    );
    expect(jest.mocked(updateProduct).mock.calls[0][1]).not.toHaveProperty('stockQuantity');

    fireEvent.click(screen.getByRole('button', { name: 'Ajustar estoque' }));
    await screen.findByRole('dialog', { name: 'Ajustar estoque' });
    fireEvent.change(screen.getByLabelText(/^Novo saldo/), { target: { value: '7' } });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Salvar saldo' })));
    await waitFor(() => expect(updateProductStock).toHaveBeenCalledWith(productId, {
      stockQuantity: 7,
    }));
    await waitFor(() => expect(screen.getByText('7')).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }));
    await screen.findByRole('dialog', { name: 'Excluir produto?' });
    await act(async () =>
      fireEvent.click(screen.getByRole('button', { name: 'Excluir produto' })),
    );
    await waitFor(() => expect(deleteProduct).toHaveBeenCalledWith(productId));
    expect(await screen.findByText('Nenhum produto cadastrado.')).toBeInTheDocument();
  });
});
