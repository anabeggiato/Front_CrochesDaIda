import { apiFetch } from '@/api/client';
import { cancelSale, createSale, getSales } from './salesApi';

jest.mock('@/api/client', () => ({ apiFetch: jest.fn() }));
const mockedFetch = jest.mocked(apiFetch);

describe('sales API adapters', () => {
  beforeEach(() => mockedFetch.mockReset());

  it('serializes filters with API query names and defaults', async () => {
    mockedFetch.mockResolvedValue({ page: 1, pageSize: 20, totalCount: 0, items: [] });
    await getSales({ startDate: '2026-12-01', status: 'Completed' });
    expect(mockedFetch).toHaveBeenCalledWith(
      '/api/sales?page=1&pageSize=20&startDate=2026-12-01&status=Completed',
    );
  });

  it('sends only accepted sale fields and preserves HTTP errors', async () => {
    const error = new Error('conflict');
    mockedFetch.mockRejectedValue(error);
    const payload = {
      salesChannelId: '00000000-0000-4000-8000-000000000001',
      saleDate: '2026-12-07T12:00:00-03:00',
      discountAmount: 0,
      notes: null,
      items: [
        { productId: '00000000-0000-4000-8000-000000000002', quantity: 1, discountAmount: 0 },
      ],
    };
    await expect(createSale(payload)).rejects.toBe(error);
    const [, options] = mockedFetch.mock.calls[0];
    expect(options).toMatchObject({ method: 'POST' });
    expect(JSON.parse(options?.body as string)).toEqual(payload);
  });

  it('uses the cancel endpoint with PATCH', async () => {
    mockedFetch.mockResolvedValue(undefined);
    await cancelSale('sale-id');
    expect(mockedFetch).toHaveBeenCalledWith('/api/sales/sale-id/cancel', { method: 'PATCH' });
  });
});
