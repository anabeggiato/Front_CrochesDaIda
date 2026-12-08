import { fireEvent, render, screen } from '@testing-library/react';
import { DailyRevenueChart } from './DailyRevenueChart';

describe('DailyRevenueChart', () => {
  it('renders accessible bars sized against the largest daily revenue', () => {
    render(
      <DailyRevenueChart
        data={[
          { date: '2026-12-01', totalAmount: 50 },
          { date: '2026-12-02', totalAmount: 100 },
        ]}
        endDate="2026-12-02"
        startDate="2026-12-01"
      />,
    );

    expect(screen.getByRole('heading', { name: 'Faturamento por dia' })).toBeInTheDocument();
    expect(
      screen.getByRole('listitem', { name: /01\/12: R\$\s50,00/ }).firstElementChild?.firstElementChild,
    ).toHaveStyle({
      height: '50%',
    });
    expect(
      screen.getByRole('listitem', { name: /02\/12: R\$\s100,00/ }).firstElementChild?.firstElementChild,
    ).toHaveStyle({
      height: '100%',
    });
    expect(screen.getByText('01/12')).toBeInTheDocument();
  });

  it('does not invent bars when the API has no daily points', () => {
    render(<DailyRevenueChart data={[]} endDate="2026-12-07" startDate="2026-12-01" />);

    expect(screen.getByText('Sem dados diários neste período.')).toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('keeps chart and grouping selections independent and derives monthly points', () => {
    render(
      <DailyRevenueChart
        data={[
          { date: '2026-12-01', totalAmount: 50 },
          { date: '2026-12-02', totalAmount: 100 },
        ]}
        endDate="2026-12-31"
        startDate="2026-12-01"
      />,
    );

    const chartType = screen.getByLabelText('Visualização do gráfico');
    const period = screen.getByLabelText('Agrupar por');
    expect(chartType).toHaveValue('bar');
    expect(period).toHaveValue('day');

    fireEvent.change(period, { target: { value: 'month' } });
    expect(screen.getByRole('heading', { name: 'Faturamento por mês' })).toBeInTheDocument();
    expect(screen.getByRole('listitem', { name: /dez\. de 2026: R\$\s150,00/ })).toBeInTheDocument();

    fireEvent.change(chartType, { target: { value: 'line' } });
    expect(chartType).toHaveValue('line');
    expect(period).toHaveValue('month');
    expect(screen.getByRole('list')).toHaveAttribute('data-chart-type', 'line');
  });

  it('renders a scaled line and one point for each period, including zero values', () => {
    const { container } = render(
      <DailyRevenueChart
        data={[
          { date: '2026-12-01', totalAmount: 0 },
          { date: '2026-12-02', totalAmount: 100 },
          { date: '2026-12-03', totalAmount: 100 },
        ]}
        endDate="2026-12-03"
        startDate="2026-12-01"
      />,
    );

    fireEvent.change(screen.getByLabelText('Visualização do gráfico'), {
      target: { value: 'line' },
    });

    expect(container.querySelectorAll('circle')).toHaveLength(3);
    expect(container.querySelector('path')).toHaveAttribute('d', expect.stringContaining('L'));
    expect(container.querySelector('circle')).toHaveAttribute('cy', '160');
    expect(container.querySelectorAll('circle')[1]).toHaveAttribute('cy', '20');
    expect(container.querySelectorAll('circle')[2]).toHaveAttribute('cy', '20');
  });

  it('keeps an all-zero line series on the baseline', () => {
    const { container } = render(
      <DailyRevenueChart
        data={[
          { date: '2026-12-01', totalAmount: 0 },
          { date: '2026-12-02', totalAmount: 0 },
        ]}
        endDate="2026-12-02"
        startDate="2026-12-01"
      />,
    );

    fireEvent.change(screen.getByLabelText('Visualização do gráfico'), {
      target: { value: 'line' },
    });

    expect(Array.from(container.querySelectorAll('circle')).map((point) => point.getAttribute('cy')))
      .toEqual(['160', '160']);
  });

  it.each(['bar', 'line'] as const)(
    'shows the period total on pointer hover and keyboard focus in %s mode',
    (chartType) => {
      render(
        <DailyRevenueChart
          data={[{ date: '2026-12-01', totalAmount: 125.5 }]}
          endDate="2026-12-01"
          startDate="2026-12-01"
        />,
      );

      if (chartType === 'line') {
        fireEvent.change(screen.getByLabelText('Visualização do gráfico'), {
          target: { value: 'line' },
        });
      }

      const point = screen.getByRole('listitem', { name: /01\/12: R\$\s125,50/ });
      fireEvent.mouseEnter(point);
      expect(screen.getByRole('status')).toHaveTextContent('01/12: R$ 125,50');

      fireEvent.mouseLeave(point);
      expect(screen.queryByRole('status')).not.toBeInTheDocument();

      fireEvent.focus(point);
      expect(screen.getByRole('status')).toHaveTextContent('01/12: R$ 125,50');
      expect(point).toHaveAttribute('aria-describedby', 'revenue-chart-tooltip');

      fireEvent.blur(point);
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    },
  );

  it('keeps all periods reachable in a wide scroll area for a long daily range', () => {
    const data = Array.from({ length: 31 }, (_, index) => ({
      date: `2026-12-${String(index + 1).padStart(2, '0')}`,
      totalAmount: index + 1,
    }));

    render(
      <DailyRevenueChart data={data} endDate="2026-12-31" startDate="2026-12-01" />,
    );

    const plot = screen.getByRole('region', { name: 'Gráfico de faturamento por dia' });
    expect(plot).toHaveClass('overflow-x-auto');
    expect(screen.getByRole('list')).toHaveStyle({ minWidth: '1488px' });
    expect(screen.getAllByRole('listitem')).toHaveLength(31);
  });

  it('uses the available width and spaces labels in a monthly line chart', () => {
    const data = Array.from({ length: 12 }, (_, index) => ({
      date: `2026-${String(index + 1).padStart(2, '0')}-15`,
      totalAmount: (index + 1) * 10,
    }));
    const { container } = render(
      <DailyRevenueChart data={data} endDate="2026-12-31" startDate="2026-01-01" />,
    );

    fireEvent.change(screen.getByLabelText('Agrupar por'), { target: { value: 'month' } });
    fireEvent.change(screen.getByLabelText('Visualização do gráfico'), {
      target: { value: 'line' },
    });

    const svg = container.querySelector('svg');
    const points = Array.from(container.querySelectorAll('circle'));
    const firstX = Number(points[0].getAttribute('cx'));
    const secondX = Number(points[1].getAttribute('cx'));

    expect(svg).toHaveClass('w-full');
    expect(svg).toHaveAttribute('width', '100%');
    expect(svg).toHaveStyle({ minWidth: '1008px' });
    expect(points).toHaveLength(12);
    expect(secondX - firstX).toBeGreaterThanOrEqual(84);
  });
});
