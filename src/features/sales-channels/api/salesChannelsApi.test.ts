import { apiFetch } from '@/api/client';
import { createSalesChannel, deleteSalesChannel, getSalesChannels, updateSalesChannel } from './salesChannelsApi';

jest.mock('@/api/client', () => ({ apiFetch: jest.fn() }));
const mockedFetch = jest.mocked(apiFetch);
const id = '00000000-0000-4000-8000-000000000001';
const channel = { id, name: 'Instagram', description: null, isActive: true };

describe('sales channels API adapters', () => {
  beforeEach(() => mockedFetch.mockReset());

  it('parses nullable descriptions from the API', async () => {
    mockedFetch.mockResolvedValue([channel]);
    await expect(getSalesChannels()).resolves.toEqual([channel]);
    expect(mockedFetch).toHaveBeenCalledWith('/api/saleschannels');
  });

  it('sends validated payloads to the channels endpoints', async () => {
    mockedFetch.mockResolvedValueOnce({ id, name: channel.name }).mockResolvedValue(undefined);
    const payload = { name: channel.name, description: '', isActive: true };

    await expect(createSalesChannel(payload)).resolves.toEqual({ id, name: channel.name });
    await expect(updateSalesChannel(id, payload)).resolves.toBeUndefined();
    await expect(deleteSalesChannel(id)).resolves.toBeUndefined();
    expect(mockedFetch.mock.calls[0]).toEqual([
      '/api/saleschannels', { method: 'POST', body: JSON.stringify(payload) },
    ]);
    expect(mockedFetch.mock.calls[1]).toEqual([
      `/api/saleschannels/${id}`, { method: 'PUT', body: JSON.stringify(payload) },
    ]);
    expect(mockedFetch.mock.calls[2]).toEqual([`/api/saleschannels/${id}`, { method: 'DELETE' }]);
  });
});
