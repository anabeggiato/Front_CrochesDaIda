import { fireEvent, render, screen } from '@testing-library/react';
import { SalesPage } from './SalesPage';
import { useSales, useSalesChannels } from '@/features/sales/hooks/useSales';

jest.mock('@/features/sales/hooks/useSales', () => ({
  useSales: jest.fn(),
  useSalesChannels: jest.fn(),
}));

const sale = {
  id: '00000000-0000-4000-8000-000000000001',
  salesChannelId: '00000000-0000-4000-8000-000000000002',
  salesChannelName: 'Instagram',
  saleDate: '2026-12-07T12:00:00-03:00',
  status: 'Completed' as const,
  subtotal: 20,
  discountAmount: 0,
  totalAmount: 20,
  notes: null,
};

describe('SalesPage', () => {
  const listMock = jest.mocked(useSales);
  beforeEach(() => {
    jest.mocked(useSalesChannels).mockReturnValue({ data: [], isPending: false } as never);
    listMock.mockReturnValue({
      data: { page: 1, pageSize: 20, totalCount: 1, items: [sale] },
      isPending: false,
      isError: false,
    } as never);
  });
  it('renders sales and translates status, and resets the page when filtering', () => {
    render(<SalesPage />);
    expect(screen.getAllByText('Concluída')).toHaveLength(2);
    fireEvent.change(screen.getByLabelText('Todos os status'), { target: { value: 'Cancelled' } });
    expect(listMock).toHaveBeenLastCalledWith({ page: 1, pageSize: 20, status: 'Cancelled' }, true);
  });
  it('shows loading, empty and retry states', () => {
    listMock.mockReturnValueOnce({ isPending: true } as never);
    const { rerender } = render(<SalesPage />);
    expect(screen.getByRole('status')).toHaveTextContent('Carregando vendas');
    listMock.mockReturnValueOnce({
      data: { page: 1, pageSize: 20, totalCount: 0, items: [] },
      isPending: false,
      isError: false,
    } as never);
    rerender(<SalesPage />);
    expect(screen.getByText(/Nenhuma venda encontrada/)).toBeInTheDocument();
    listMock.mockReturnValueOnce({
      isError: true,
      error: new Error('Falha'),
      refetch: jest.fn(),
    } as never);
    rerender(<SalesPage />);
    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeInTheDocument();
  });
});
