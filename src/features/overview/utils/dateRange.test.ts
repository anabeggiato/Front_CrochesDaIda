import { getInitialDateRange, isValidDateRange, toSaoPauloDate } from './dateRange';

describe('dateRange', () => {
  it('uses the current month through today in the Sao Paulo timezone', () => {
    expect(getInitialDateRange(new Date('2026-12-07T15:00:00.000Z'))).toEqual({
      startDate: '2026-12-01',
      endDate: '2026-12-07',
    });
  });

  it('resolves dates around UTC midnight using Sao Paulo calendar days', () => {
    expect(toSaoPauloDate(new Date('2026-12-01T02:30:00.000Z'))).toBe('2026-11-30');
  });

  it('accepts inclusive equal or increasing days and rejects an inverted range', () => {
    expect(isValidDateRange('2026-12-01', '2026-12-01')).toBe(true);
    expect(isValidDateRange('2026-12-01', '2026-12-07')).toBe(true);
    expect(isValidDateRange('2026-12-08', '2026-12-07')).toBe(false);
  });
});
