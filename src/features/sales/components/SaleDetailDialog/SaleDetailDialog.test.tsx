import { render, screen } from '@testing-library/react';
import { SaleDetailDialog } from './SaleDetailDialog';
import { useSale } from '@/features/sales/hooks/useSales';

jest.mock('@/features/sales/hooks/useSales', () => ({ useSale: jest.fn() }));

describe('SaleDetailDialog', () => {
  it('does not offer edit or cancel actions for cancelled sales', () => {
    jest.mocked(useSale).mockReturnValue({
      data: {
        id: 'id',
        saleDate: '2026-12-07T12:00:00-03:00',
        salesChannelName: 'Instagram',
        status: 'Cancelled',
        notes: null,
        subtotal: 10,
        discountAmount: 0,
        totalAmount: 10,
        items: [],
      },
      isPending: false,
      isError: false,
    } as never);
    render(
      <SaleDetailDialog saleId="id" onClose={jest.fn()} onEdit={jest.fn()} onCancel={jest.fn()} />,
    );
    expect(screen.getByText('Cancelada')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Editar venda' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancelar venda' })).not.toBeInTheDocument();
  });

  it('shows a pending state without sale actions', () => {
    jest.mocked(useSale).mockReturnValue({ isPending: true, isError: false } as never);
    render(
      <SaleDetailDialog saleId="id" onClose={jest.fn()} onEdit={jest.fn()} onCancel={jest.fn()} />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Carregando venda');
    expect(screen.queryByRole('button', { name: 'Editar venda' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancelar venda' })).not.toBeInTheDocument();
  });

  it('communicates a missing sale and offers no mutation actions', () => {
    jest.mocked(useSale).mockReturnValue({
      isPending: false,
      isError: true,
      error: Object.assign(new Error('Não encontrado'), { status: 404 }),
      refetch: jest.fn(),
    } as never);
    render(
      <SaleDetailDialog saleId="id" onClose={jest.fn()} onEdit={jest.fn()} onCancel={jest.fn()} />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Venda não encontrada');
    expect(screen.queryByRole('button', { name: 'Editar venda' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancelar venda' })).not.toBeInTheDocument();
  });
});
