import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import {
  createProduct,
  deleteProduct,
  getCategories,
  getCollections,
  getProducts,
  updateProduct,
  updateProductStock,
} from '@/features/products/api/productsApi';
import { salesKeys } from '@/features/sales/hooks/useSales';
import {
  productKeys,
  useCreateProduct,
  useDeleteProduct,
  useProductCategories,
  useProductCollections,
  useProducts,
  useUpdateProduct,
  useUpdateProductStock,
} from './useProducts';

jest.mock('@/features/products/api/productsApi', () => ({
  createProduct: jest.fn(),
  deleteProduct: jest.fn(),
  getCategories: jest.fn(),
  getCollections: jest.fn(),
  getProducts: jest.fn(),
  updateProduct: jest.fn(),
  updateProductStock: jest.fn(),
}));

function createWrapper(client = new QueryClient({ defaultOptions: { queries: { retry: false } } })) {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { client, wrapper };
}

describe('product query hooks', () => {
  it('loads products and the category and collection choices under stable keys', async () => {
    jest.mocked(getProducts).mockResolvedValue([]);
    jest.mocked(getCategories).mockResolvedValue([]);
    jest.mocked(getCollections).mockResolvedValue([]);
    const { wrapper } = createWrapper();

    const products = renderHook(() => useProducts(), { wrapper });
    const categories = renderHook(() => useProductCategories(), { wrapper });
    const collections = renderHook(() => useProductCollections(), { wrapper });

    await waitFor(() => {
      expect(products.result.current.isSuccess).toBe(true);
      expect(categories.result.current.isSuccess).toBe(true);
      expect(collections.result.current.isSuccess).toBe(true);
    });
    expect(getProducts).toHaveBeenCalledTimes(1);
    expect(getCategories).toHaveBeenCalledTimes(1);
    expect(getCollections).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['create', useCreateProduct, createProduct, { name: 'Bolsa' }],
    ['update', useUpdateProduct, updateProduct, { id: 'product-id', payload: {} }],
    ['delete', useDeleteProduct, deleteProduct, 'product-id'],
    [
      'stock adjustment',
      useUpdateProductStock,
      updateProductStock,
      { id: 'product-id', payload: { stockQuantity: 7 } },
    ],
  ] as const)('invalidates product and sales caches after %s', async (_name, useHook, api, variables) => {
    jest.mocked(api).mockResolvedValue({} as never);
    const { client, wrapper } = createWrapper();
    client.setQueryData(productKeys.list, []);
    client.setQueryData(salesKeys.products, []);
    const hook = renderHook(() => useHook(), { wrapper });

    await act(async () => {
      await hook.result.current.mutateAsync(variables as never);
    });

    await waitFor(() => {
      expect(client.getQueryCache().find({ queryKey: productKeys.list })?.state.isInvalidated).toBe(
        true,
      );
      expect(
        client.getQueryCache().find({ queryKey: salesKeys.products })?.state.isInvalidated,
      ).toBe(true);
    });
  });
});
