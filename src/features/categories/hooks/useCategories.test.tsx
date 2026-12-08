import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { createCategory, deleteCategory, getCategories, updateCategory } from '@/features/categories/api/categoriesApi';
import { categoryKeys, useCategories, useCreateCategory, useDeleteCategory, useUpdateCategory } from './useCategories';

jest.mock('@/features/categories/api/categoriesApi', () => ({
  createCategory: jest.fn(),
  deleteCategory: jest.fn(),
  getCategories: jest.fn(),
  updateCategory: jest.fn(),
}));

function createWrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { client, wrapper };
}

describe('category query hooks', () => {
  beforeEach(() => jest.clearAllMocks());

  it('loads categories using the product selection cache key', async () => {
    jest.mocked(getCategories).mockResolvedValue([]);
    const { wrapper } = createWrapper();
    const query = renderHook(() => useCategories(), { wrapper });

    await waitFor(() => expect(query.result.current.isSuccess).toBe(true));
    expect(getCategories).toHaveBeenCalledTimes(1);
    expect(categoryKeys.all).toEqual(['products', 'categories']);
  });

  it.each([
    ['create', useCreateCategory, createCategory, { name: 'Bolsas', description: '', isActive: true }],
    ['update', useUpdateCategory, updateCategory, { id: 'category-id', payload: { name: 'Bolsas', description: '', isActive: true } }],
    ['delete', useDeleteCategory, deleteCategory, 'category-id'],
  ] as const)('invalidates product category data after %s', async (_name, useHook, api, variables) => {
    jest.mocked(api).mockResolvedValue({} as never);
    const { client, wrapper } = createWrapper();
    client.setQueryData(categoryKeys.all, []);
    const mutation = renderHook(() => useHook(), { wrapper });

    await act(async () => {
      await mutation.result.current.mutateAsync(variables as never);
    });

    await waitFor(() => {
      expect(client.getQueryCache().find({ queryKey: categoryKeys.all })?.state.isInvalidated).toBe(true);
    });
  });
});
