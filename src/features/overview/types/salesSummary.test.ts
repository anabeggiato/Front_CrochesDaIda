import { salesSummarySchema } from './salesSummary';

const responseFixture = {
  startDate: '2026-12-01',
  endDate: '2026-12-07',
  saleCount: 1,
  discountAmount: 12.5,
  totalAmount: 87.5,
  byChannel: [
    {
      salesChannelId: 'c54e5a0c-780f-4b9c-b4cf-d991c8bc5368',
      salesChannelName: 'Instagram',
      saleCount: 1,
      discountAmount: 12.5,
      totalAmount: 87.5,
    },
  ],
  byDay: [{ date: '2026-12-02', saleCount: 1, discountAmount: 12.5, totalAmount: 87.5 }],
};

describe('salesSummarySchema', () => {
  it('parses the camelCase response returned by the backend', () => {
    expect(salesSummarySchema.parse(responseFixture)).toEqual(responseFixture);
  });

  it('rejects malformed summary amounts and dates', () => {
    expect(() => salesSummarySchema.parse({ ...responseFixture, totalAmount: '87.50' })).toThrow();
    expect(() =>
      salesSummarySchema.parse({
        ...responseFixture,
        byDay: [{ ...responseFixture.byDay[0], date: '02/12/2026' }],
      }),
    ).toThrow();
  });
});
