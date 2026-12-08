import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DeleteProductDialog } from './DeleteProductDialog';
import { useDeleteProduct } from '@/features/products/hooks/useProducts';
import type { Product } from '@/features/products/types/products';

jest.mock('@/features/products/hooks/useProducts', () => ({ useDeleteProduct: jest.fn() }));

const product: Product = {
  id: '00000000-0000-4000-8000-000000000001',
  name: 'Bolsa',
  description: '',
  height: 20,
  width: 15,
  weight: 300,
  price: 89.9,
  isAvailable: true,
  categoryId: '00000000-0000-4000-8000-000000000002',
  collectionId: '00000000-0000-4000-8000-000000000003',
  stockQuantity: 4,
};
const mutateAsync = jest.fn();

describe('DeleteProductDialog', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(useDeleteProduct).mockReturnValue({ mutateAsync, isPending: false } as never);
  });

  it('requires confirmation and closes after successful deletion', async () => {
    mutateAsync.mockResolvedValue({ message: 'Produto excluído com sucesso.' });
    const onDeleted = jest.fn();
    const onClose = jest.fn();
    render(<DeleteProductDialog product={product} onClose={onClose} onDeleted={onDeleted} />);

    expect(mutateAsync).not.toHaveBeenCalled();
    expect(screen.getByText('Bolsa')).toBeInTheDocument();
    await act(async () =>
      fireEvent.click(screen.getByRole('button', { name: 'Excluir produto' })),
    );

    await waitFor(() => expect(mutateAsync).toHaveBeenCalledWith(product.id));
    expect(onDeleted).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('keeps the dialog open and suggests disabling availability when deletion fails', async () => {
    mutateAsync.mockRejectedValue(new Error('Não foi possível excluir o produto.'));
    const onDeleted = jest.fn();
    render(<DeleteProductDialog product={product} onClose={jest.fn()} onDeleted={onDeleted} />);

    await act(async () =>
      fireEvent.click(screen.getByRole('button', { name: 'Excluir produto' })),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'desative a disponibilidade em vez de excluí-lo',
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(onDeleted).not.toHaveBeenCalled();
  });
});
