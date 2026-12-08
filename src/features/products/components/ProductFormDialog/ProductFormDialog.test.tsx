import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { Category, Collection, Product } from '@/features/products/types/products';
import { ProductFormDialog } from './ProductFormDialog';
import { useCreateProduct, useUpdateProduct } from '@/features/products/hooks/useProducts';

jest.mock('@/features/products/hooks/useProducts', () => ({
  useCreateProduct: jest.fn(),
  useUpdateProduct: jest.fn(),
}));

const categoryId = '00000000-0000-4000-8000-000000000002';
const collectionId = '00000000-0000-4000-8000-000000000003';
const product: Product = {
  id: '00000000-0000-4000-8000-000000000001',
  name: 'Bolsa',
  description: 'Feita à mão',
  height: 20,
  width: 15,
  weight: 300,
  price: 89.9,
  isAvailable: true,
  categoryId,
  collectionId,
  stockQuantity: 4,
};
const categories: Category[] = [{ id: categoryId, name: 'Bolsas', description: '', isActive: true }];
const collections: Collection[] = [
  { id: collectionId, name: 'Verão', slug: 'verao', description: '', isActive: true },
];
const createProductMock = jest.fn();
const updateProductMock = jest.fn();

function renderForm(edit = false) {
  const onClose = jest.fn();
  const onSaved = jest.fn();
  const view = render(
    <ProductFormDialog
      product={edit ? product : undefined}
      categories={categories}
      collections={collections}
      onClose={onClose}
      onSaved={onSaved}
    />,
  );
  return { ...view, onClose, onSaved };
}

async function goToLastStep() {
  if (screen.getByRole('progressbar').getAttribute('aria-valuenow') === '1') {
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Continuar' })));
    await screen.findByLabelText(/Altura \(cm\)/);
  }
  fireEvent.change(screen.getByLabelText(/Altura \(cm\)/), { target: { value: '20' } });
  fireEvent.change(screen.getByLabelText(/Largura \(cm\)/), { target: { value: '15' } });
  fireEvent.change(screen.getByLabelText(/Peso \(g\)/), { target: { value: '300' } });
  fireEvent.change(screen.getByLabelText(/^Preço/), { target: { value: '89.9' } });
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Continuar' })));
  await screen.findByRole('progressbar', { name: 'Etapa 3 de 3' });
}

describe('ProductFormDialog', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(useCreateProduct).mockReturnValue({
      mutateAsync: createProductMock,
      isPending: false,
    } as never);
    jest.mocked(useUpdateProduct).mockReturnValue({
      mutateAsync: updateProductMock,
      isPending: false,
    } as never);
  });

  it('validates basic fields before advancing and retains values through three steps', async () => {
    const { onClose, onSaved } = renderForm();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Continuar' })));
    expect(await screen.findByText('Informe o nome do produto.')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/^Nome/), { target: { value: 'Bolsa' } });
    fireEvent.change(screen.getByLabelText(/^Categoria/), { target: { value: categoryId } });
    fireEvent.change(screen.getByLabelText(/^Coleção/), { target: { value: collectionId } });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Continuar' })));
    await screen.findByLabelText(/Altura \(cm\)/);
    await goToLastStep();

    expect(screen.getByLabelText(/^Estoque inicial/)).toHaveValue(0);
    fireEvent.change(screen.getByLabelText(/^Estoque inicial/), { target: { value: '6' } });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Criar produto' })));

    await waitFor(() => expect(createProductMock).toHaveBeenCalledTimes(1));
    expect(createProductMock).toHaveBeenCalledWith({
      name: 'Bolsa',
      description: '',
      height: 20,
      width: 15,
      weight: 300,
      price: 89.9,
      isAvailable: true,
      collectionId,
      categoryId,
      stockQuantity: 6,
    });
    expect(onSaved).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('prefills edit data and never sends current stock to PUT', async () => {
    updateProductMock.mockResolvedValue(undefined);
    const { onSaved } = renderForm(true);
    expect(screen.getByLabelText('Nome')).toHaveValue('Bolsa');
    expect(screen.getByLabelText('Categoria')).toHaveValue(categoryId);
    await goToLastStep();
    expect(screen.queryByLabelText(/^Estoque inicial/)).not.toBeInTheDocument();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' })));

    await waitFor(() => expect(updateProductMock).toHaveBeenCalledTimes(1));
    expect(updateProductMock).toHaveBeenCalledWith({
      id: product.id,
      payload: {
        name: product.name,
        description: product.description,
        height: product.height,
        width: product.width,
        weight: product.weight,
        price: product.price,
        isAvailable: true,
        collectionId,
        categoryId,
      },
    });
    expect(onSaved).toHaveBeenCalledTimes(1);
  });

  it('keeps the dialog open and reports server errors', async () => {
    createProductMock.mockRejectedValue(new Error('Falha ao salvar'));
    renderForm();
    fireEvent.change(screen.getByLabelText(/^Nome/), { target: { value: 'Bolsa' } });
    fireEvent.change(screen.getByLabelText(/^Categoria/), { target: { value: categoryId } });
    fireEvent.change(screen.getByLabelText(/^Coleção/), { target: { value: collectionId } });
    await goToLastStep();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Criar produto' })));

    expect(await screen.findByRole('alert')).toHaveTextContent('Falha ao salvar');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
