import { apiFetch } from '@/api/client';
import { getSalesSummary } from './salesSummaryApi';

jest.mock('@/api/client', () => ({ apiFetch: jest.fn() }));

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

const mockedApiFetch = jest.mocked(apiFetch);

describe('getSalesSummary', () => {
  beforeEach(() => mockedApiFetch.mockReset());

  it('requests the inclusive date range with the central authenticated client', async () => {
    mockedApiFetch.mockResolvedValue(responseFixture);

    await expect(getSalesSummary('2026-12-01', '2026-12-07')).resolves.toEqual(responseFixture);
    expect(mockedApiFetch).toHaveBeenCalledWith(
      '/api/sales/summary?startDate=2026-12-01&endDate=2026-12-07',
    );
  });

  it('propagates API failures without retrying or masking them', async () => {
    const error = new Error('API indisponível');
    mockedApiFetch.mockRejectedValue(error);

    await expect(getSalesSummary('2026-12-01', '2026-12-07')).rejects.toBe(error);
    expect(mockedApiFetch).toHaveBeenCalledTimes(1);
  });
});
