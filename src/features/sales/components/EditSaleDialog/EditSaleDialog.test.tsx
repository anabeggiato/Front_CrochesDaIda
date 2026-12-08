import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { EditSaleDialog } from './EditSaleDialog';
import { useSale, useSalesChannels, useUpdateSale } from '@/features/sales/hooks/useSales';

jest.mock('@/features/sales/hooks/useSales', () => ({
  useSale: jest.fn(),
  useSalesChannels: jest.fn(),
  useUpdateSale: jest.fn(),
}));

describe('EditSaleDialog', () => {
  const mutateAsync = jest.fn();
  beforeEach(() => {
    mutateAsync.mockReset().mockResolvedValue(undefined);
    jest.mocked(useSale).mockReturnValue({
      data: {
        id: 'id',
        salesChannelId: '00000000-0000-4000-8000-000000000001',
        salesChannelName: 'Instagram',
        saleDate: '2026-12-07T12:00:00-03:00',
        status: 'Completed',
        subtotal: 50,
        discountAmount: 0,
        totalAmount: 50,
        notes: null,
        items: [
          {
            id: 'item',
            productId: 'product',
            productName: 'Produto',
            quantity: 1,
            unitPrice: 50,
            discountAmount: 0,
            totalAmount: 50,
          },
        ],
      },
      isPending: false,
      isError: false,
    } as never);
    jest.mocked(useSalesChannels).mockReturnValue({
      data: [
        { id: '00000000-0000-4000-8000-000000000001', name: 'Instagram', isActive: true },
      ] as never,
    } as never);
    jest.mocked(useUpdateSale).mockReturnValue({ mutateAsync, isPending: false } as never);
  });
  it('allows only sale header fields, excludes item controls and sends the permitted PUT fields', async () => {
    const onSaved = jest.fn();
    render(<EditSaleDialog saleId="id" onClose={jest.fn()} onSaved={onSaved} />);
    expect(screen.getByLabelText('Canal de venda')).toBeInTheDocument();
    expect(screen.getByLabelText('Data e hora')).toBeInTheDocument();
    expect(screen.queryByLabelText(/Produto|Quantidade|Desconto do item/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }));
    await waitFor(() =>
      expect(mutateAsync).toHaveBeenCalledWith({
        id: 'id',
        payload: {
          salesChannelId: '00000000-0000-4000-8000-000000000001',
          saleDate: '2026-12-07T12:00:00-03:00',
          discountAmount: 0,
          notes: null,
        },
      }),
    );
    expect(onSaved).toHaveBeenCalled();
  });
});
