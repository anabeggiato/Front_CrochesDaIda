import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { createCollection, deleteCollection, getCollections, updateCollection } from '@/features/collections/api/collectionsApi';
import { collectionKeys, useCollections, useCreateCollection, useDeleteCollection, useUpdateCollection } from './useCollections';

jest.mock('@/features/collections/api/collectionsApi', () => ({
  createCollection: jest.fn(), deleteCollection: jest.fn(), getCollections: jest.fn(), updateCollection: jest.fn(),
}));

function createWrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { client, wrapper };
}

describe('collection query hooks', () => {
  beforeEach(() => jest.clearAllMocks());

  it('loads collections under the product selection cache key', async () => {
    jest.mocked(getCollections).mockResolvedValue([]);
    const { wrapper } = createWrapper();
    const query = renderHook(() => useCollections(), { wrapper });
    await waitFor(() => expect(query.result.current.isSuccess).toBe(true));
    expect(collectionKeys.all).toEqual(['products', 'collections']);
  });

  it.each([
    ['create', useCreateCollection, createCollection, { name: 'Verão', slug: 'verao', description: '', isActive: true }],
    ['update', useUpdateCollection, updateCollection, { id: 'collection-id', payload: { name: 'Verão', slug: 'verao', description: '', isActive: true } }],
    ['delete', useDeleteCollection, deleteCollection, 'collection-id'],
  ] as const)('invalidates product collection data after %s', async (_name, useHook, api, variables) => {
    jest.mocked(api).mockResolvedValue({} as never);
    const { client, wrapper } = createWrapper();
    client.setQueryData(collectionKeys.all, []);
    const mutation = renderHook(() => useHook(), { wrapper });
    await act(async () => { await mutation.result.current.mutateAsync(variables as never); });
    await waitFor(() => expect(client.getQueryCache().find({ queryKey: collectionKeys.all })?.state.isInvalidated).toBe(true));
  });
});
