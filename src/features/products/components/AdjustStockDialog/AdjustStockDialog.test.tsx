import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AdjustStockDialog } from './AdjustStockDialog';
import { useUpdateProductStock } from '@/features/products/hooks/useProducts';
import type { Product } from '@/features/products/types/products';

jest.mock('@/features/products/hooks/useProducts', () => ({
  useUpdateProductStock: jest.fn(),
}));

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

describe('AdjustStockDialog', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(useUpdateProductStock).mockReturnValue({ mutateAsync, isPending: false } as never);
  });

  it('shows the current balance as read-only and sends a new absolute balance', async () => {
    mutateAsync.mockResolvedValue(undefined);
    const onSaved = jest.fn();
    render(<AdjustStockDialog product={product} onClose={jest.fn()} onSaved={onSaved} />);

    expect(screen.getByLabelText(/^Saldo atual/)).toHaveValue(4);
    expect(screen.getByLabelText(/^Saldo atual/)).toHaveAttribute('readonly');
    expect(screen.getByText('Substitui o saldo atual; não é entrada nem saída.')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/^Novo saldo/), { target: { value: '9' } });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Salvar saldo' })));

    await waitFor(() => expect(mutateAsync).toHaveBeenCalledWith({
      id: product.id,
      payload: { stockQuantity: 9 },
    }));
    expect(onSaved).toHaveBeenCalledTimes(1);
  });

  it('rejects negative balances and keeps the existing product after a server failure', async () => {
    mutateAsync.mockRejectedValue(new Error('Falha ao salvar'));
    const onSaved = jest.fn();
    render(<AdjustStockDialog product={product} onClose={jest.fn()} onSaved={onSaved} />);

    fireEvent.change(screen.getByLabelText(/^Novo saldo/), { target: { value: '-1' } });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Salvar saldo' })));
    expect(await screen.findByText('O estoque não pode ser negativo.')).toBeInTheDocument();
    expect(mutateAsync).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/^Novo saldo/), { target: { value: '5' } });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Salvar saldo' })));
    expect(await screen.findByRole('alert')).toHaveTextContent('Falha ao salvar');
    expect(screen.getByLabelText(/^Saldo atual/)).toHaveValue(4);
    expect(onSaved).not.toHaveBeenCalled();
  });
});
