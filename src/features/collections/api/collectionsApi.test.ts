import { apiFetch } from '@/api/client';
import { createCollection, deleteCollection, getCollections, updateCollection } from './collectionsApi';

jest.mock('@/api/client', () => ({ apiFetch: jest.fn() }));
const mockedFetch = jest.mocked(apiFetch);
const id = '00000000-0000-4000-8000-000000000001';
const collection = { id, name: 'Verão', slug: 'verao', description: '', isActive: true };

describe('collections API adapters', () => {
  beforeEach(() => mockedFetch.mockReset());

  it('parses the list response with slug', async () => {
    mockedFetch.mockResolvedValue([collection]);
    await expect(getCollections()).resolves.toEqual([collection]);
    expect(mockedFetch).toHaveBeenCalledWith('/api/collections');
  });

  it('sends validated payloads to canonical create, update and delete routes', async () => {
    mockedFetch.mockResolvedValueOnce({ id, name: collection.name }).mockResolvedValue(undefined);
    const payload = { name: collection.name, slug: collection.slug, description: '', isActive: true };

    await expect(createCollection(payload)).resolves.toEqual({ id, name: collection.name });
    await expect(updateCollection(id, payload)).resolves.toBeUndefined();
    await expect(deleteCollection(id)).resolves.toBeUndefined();

    expect(mockedFetch.mock.calls[0]).toEqual([
      '/api/collections', { method: 'POST', body: JSON.stringify(payload) },
    ]);
    expect(mockedFetch.mock.calls[1]).toEqual([
      `/api/collections/${id}`, { method: 'PUT', body: JSON.stringify(payload) },
    ]);
    expect(mockedFetch.mock.calls[2]).toEqual([`/api/collections/${id}`, { method: 'DELETE' }]);
  });
});
