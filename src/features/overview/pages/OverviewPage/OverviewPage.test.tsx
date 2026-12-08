import { fireEvent, render, screen } from '@testing-library/react';
import { OverviewPage } from './OverviewPage';
import { useSalesSummary } from '@/features/overview/hooks/useSalesSummary';

jest.mock('@/features/overview/hooks/useSalesSummary', () => ({ useSalesSummary: jest.fn() }));

const mockedUseSalesSummary = jest.mocked(useSalesSummary);

describe('OverviewPage', () => {
  const summary = {
    startDate: '2026-12-01',
    endDate: '2026-12-07',
    saleCount: 2,
    discountAmount: 12.5,
    totalAmount: 187.5,
    byChannel: [],
    byDay: [],
  };

  beforeEach(() => {
    mockedUseSalesSummary.mockReturnValue({
      data: summary,
      isPending: false,
      isError: false,
      error: null,
      refetch: jest.fn(),
    } as unknown as ReturnType<typeof useSalesSummary>);
  });

  it('shows the requested title, period filter, and three API-backed indicators', () => {
    render(<OverviewPage />);

    expect(screen.getByRole('heading', { name: 'Visão geral' })).toBeInTheDocument();
    expect(screen.getByText(/Somente vendas concluídas · período aplicado:/)).toBeInTheDocument();
    expect(screen.getByLabelText('Data inicial')).toBeInTheDocument();
    expect(screen.getByLabelText('Data final')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('R$ 12,50')).toBeInTheDocument();
    expect(screen.getByText('R$ 187,50')).toBeInTheDocument();
  });

  it('communicates loading state', () => {
    mockedUseSalesSummary.mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
      error: null,
      refetch: jest.fn(),
    } as unknown as ReturnType<typeof useSalesSummary>);

    render(<OverviewPage />);

    expect(screen.getByRole('status')).toHaveTextContent('Carregando resumo de vendas');
    expect(screen.queryByLabelText('Indicadores de vendas')).not.toBeInTheDocument();
  });

  it('offers a retry after an API error', () => {
    const refetch = jest.fn();
    mockedUseSalesSummary.mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
      error: new Error('API indisponível'),
      refetch,
    } as unknown as ReturnType<typeof useSalesSummary>);

    render(<OverviewPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));

    expect(screen.getByRole('alert')).toHaveTextContent('API indisponível');
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it('shows zero values and guidance when the selected period has no sales', () => {
    mockedUseSalesSummary.mockReturnValue({
      data: { ...summary, saleCount: 0, discountAmount: 0, totalAmount: 0 },
      isPending: false,
      isError: false,
      error: null,
      refetch: jest.fn(),
    } as unknown as ReturnType<typeof useSalesSummary>);

    render(<OverviewPage />);

    expect(screen.getByRole('status')).toHaveTextContent(
      'Nenhuma venda no período. Registre uma venda ou amplie as datas.',
    );
    expect(screen.getAllByText('R$ 0,00')).toHaveLength(2);
  });

  it('does not request an invalid date range', () => {
    render(<OverviewPage />);
    fireEvent.change(screen.getByLabelText('Data final'), { target: { value: '2026-12-07' } });
    fireEvent.change(screen.getByLabelText('Data inicial'), { target: { value: '2026-12-08' } });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'A data inicial deve ser igual ou anterior à data final.',
    );
    expect(mockedUseSalesSummary).toHaveBeenLastCalledWith(
      expect.any(String),
      expect.any(String),
      false,
    );
  });
});
