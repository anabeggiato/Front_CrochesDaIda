import { render, screen } from '@testing-library/react';
import { DailyRevenueChart } from './DailyRevenueChart';

describe('DailyRevenueChart', () => {
  it('renders accessible bars sized against the largest daily revenue', () => {
    render(
      <DailyRevenueChart
        data={[
          { date: '2026-12-01', totalAmount: 50 },
          { date: '2026-12-02', totalAmount: 100 },
        ]}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Faturamento por dia' })).toBeInTheDocument();
    expect(
      screen.getByRole('listitem', { name: /01\/12: R\$\s50,00/ }).firstElementChild,
    ).toHaveStyle({
      height: '50%',
    });
    expect(
      screen.getByRole('listitem', { name: /02\/12: R\$\s100,00/ }).firstElementChild,
    ).toHaveStyle({
      height: '100%',
    });
    expect(screen.getByText('01/12')).toBeInTheDocument();
  });

  it('does not invent bars when the API has no daily points', () => {
    render(<DailyRevenueChart data={[]} />);

    expect(screen.getByText('Sem dados diários neste período.')).toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });
});
