import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { HttpError } from '@/api/client';
import { CancelSaleDialog } from './CancelSaleDialog';
import { useCancelSale, useSale } from '@/features/sales/hooks/useSales';

jest.mock('@/features/sales/hooks/useSales', () => ({
  useSale: jest.fn(),
  useCancelSale: jest.fn(),
}));

describe('CancelSaleDialog', () => {
  it('shows contextual confirmation and waits for explicit confirmation', () => {
    const mutateAsync = jest.fn().mockResolvedValue(undefined);
    jest.mocked(useSale).mockReturnValue({
      data: {
        id: 'id',
        saleDate: '2026-12-07T12:00:00-03:00',
        salesChannelName: 'Instagram',
        status: 'Completed',
        totalAmount: 40,
      },
      isPending: false,
      isError: false,
    } as never);
    jest.mocked(useCancelSale).mockReturnValue({ mutateAsync, isPending: false } as never);
    render(<CancelSaleDialog saleId="id" onClose={jest.fn()} onCancelled={jest.fn()} />);
    expect(screen.getByText('Instagram')).toBeInTheDocument();
    expect(screen.getByText(/estoque dos itens será devolvido/i)).toBeInTheDocument();
    expect(mutateAsync).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Voltar' }));
    expect(mutateAsync).not.toHaveBeenCalled();
  });

  it('calls cancel only on confirmation and reports a repeated cancellation conflict', async () => {
    const mutateAsync = jest.fn().mockRejectedValue(new HttpError(409, 'conflict'));
    jest.mocked(useSale).mockReturnValue({
      data: {
        id: 'id',
        saleDate: '2026-12-07T12:00:00-03:00',
        salesChannelName: 'Instagram',
        status: 'Completed',
        totalAmount: 40,
      },
      isPending: false,
      isError: false,
    } as never);
    jest.mocked(useCancelSale).mockReturnValue({ mutateAsync, isPending: false } as never);
    render(<CancelSaleDialog saleId="id" onClose={jest.fn()} onCancelled={jest.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar venda' }));
    await waitFor(() => expect(mutateAsync).toHaveBeenCalledWith('id'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Esta venda já está cancelada.');
  });
});
