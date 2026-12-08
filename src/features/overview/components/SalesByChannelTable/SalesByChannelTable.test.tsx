import { render, screen, within } from '@testing-library/react';
import { SalesByChannelTable } from './SalesByChannelTable';

describe('SalesByChannelTable', () => {
  it('renders only channels and totals returned by the API', () => {
    render(
      <SalesByChannelTable
        data={[
          {
            salesChannelId: 'c54e5a0c-780f-4b9c-b4cf-d991c8bc5368',
            salesChannelName: 'Instagram',
            saleCount: 2,
            totalAmount: 187.5,
          },
        ]}
      />,
    );

    const table = screen.getByRole('table', { name: 'Vendas concluídas agrupadas por canal' });
    expect(within(table).getByRole('columnheader', { name: 'Canal' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Vendas' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Total' })).toBeInTheDocument();
    expect(within(table).getByRole('row', { name: /Instagram 2 R\$\s187,50/ })).toBeInTheDocument();
    expect(screen.queryByText('Feira')).not.toBeInTheDocument();
  });

  it('shows an empty message when no channel data is returned', () => {
    render(<SalesByChannelTable data={[]} />);

    expect(screen.getByText('Nenhum canal com vendas neste período.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
