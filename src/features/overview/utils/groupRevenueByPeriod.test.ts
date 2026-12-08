import { groupRevenueByPeriod } from './groupRevenueByPeriod';

describe('groupRevenueByPeriod', () => {
  it('sorts daily points chronologically and preserves their totals', () => {
    expect(
      groupRevenueByPeriod(
        [
          { date: '2026-12-02', totalAmount: 20 },
          { date: '2026-12-01', totalAmount: 10 },
        ],
        'day',
        '2026-12-01',
        '2026-12-02',
      ),
    ).toEqual([
      { key: '2026-12-01', label: '01/12', totalAmount: 10 },
      { key: '2026-12-02', label: '02/12', totalAmount: 20 },
    ]);
  });

  it('sums daily revenue into monthly totals for partial boundary months', () => {
    expect(
      groupRevenueByPeriod(
        [
          { date: '2026-12-20', totalAmount: 20 },
          { date: '2026-12-31', totalAmount: 30 },
          { date: '2027-01-01', totalAmount: 40 },
        ],
        'month',
        '2026-12-20',
        '2027-01-03',
      ),
    ).toEqual([
      { key: '2026-12-01', label: 'dez. de 2026', totalAmount: 50 },
      { key: '2027-01-01', label: 'jan. de 2027', totalAmount: 40 },
    ]);
  });

  it('includes months without sales with a zero total', () => {
    expect(
      groupRevenueByPeriod(
        [{ date: '2026-01-15', totalAmount: 25 }],
        'month',
        '2026-01-01',
        '2026-03-31',
      ),
    ).toEqual([
      { key: '2026-01-01', label: 'jan. de 2026', totalAmount: 25 },
      { key: '2026-02-01', label: 'fev. de 2026', totalAmount: 0 },
      { key: '2026-03-01', label: 'mar. de 2026', totalAmount: 0 },
    ]);
  });

  it('handles leap-year February and a month-long range with no sales', () => {
    expect(groupRevenueByPeriod([], 'month', '2024-02-01', '2024-02-29')).toEqual([
      { key: '2024-02-01', label: 'fev. de 2024', totalAmount: 0 },
    ]);
  });
});
