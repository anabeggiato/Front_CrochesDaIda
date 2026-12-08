import {
  formatCents,
  isoToSaoPauloLocal,
  parseMoneyToCents,
  saoPauloLocalToIso,
} from './salesMath';

describe('sales money and date utilities', () => {
  it('parses BRL values exactly in cents', () => {
    expect(parseMoneyToCents('1.234,56')).toBe(123456);
    expect(parseMoneyToCents('0,05')).toBe(5);
    expect(parseMoneyToCents('1,234')).toBeNull();
    expect(formatCents(5)).toContain('0,05');
  });

  it('converts São Paulo local dates independent of browser timezone', () => {
    const iso = saoPauloLocalToIso('2026-12-07T00:15');
    expect(iso).toBe('2026-12-07T00:15:00-03:00');
    expect(isoToSaoPauloLocal(iso)).toBe('2026-12-07T00:15');
  });
});
