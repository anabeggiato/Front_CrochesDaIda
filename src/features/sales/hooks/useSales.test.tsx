import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { useCancelSale, useSales, useUpdateSale } from './useSales';
import { cancelSale, getSales, updateSale } from '@/features/sales/api/salesApi';

jest.mock('@/features/sales/api/salesApi', () => ({
  getSales: jest.fn(),
  cancelSale: jest.fn(),
  getSale: jest.fn(),
  getProducts: jest.fn(),
  getSalesChannels: jest.fn(),
  createSale: jest.fn(),
  updateSale: jest.fn(),
}));

function wrapper() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

describe('sales query hooks', () => {
  it('caches list queries by their filters', async () => {
    jest.mocked(getSales).mockResolvedValue({ page: 1, pageSize: 20, totalCount: 0, items: [] });
    const result = renderHook(() => useSales({ page: 1 }), { wrapper: wrapper() });
    await waitFor(() => expect(result.result.current.isSuccess).toBe(true));
    expect(getSales).toHaveBeenCalledWith({ page: 1 });
  });

  it('invalidates sales and products after cancel', async () => {
    jest.mocked(cancelSale).mockResolvedValue(undefined);
    const client = new QueryClient();
    client.setQueryData(['sales', 'list', { page: 1 }], { items: [] });
    client.setQueryData(['sales', 'detail', 'sale-id'], { id: 'sale-id' });
    client.setQueryData(['sales', 'products'], []);
    const hookWrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const hook = renderHook(() => useCancelSale(), { wrapper: hookWrapper });
    await hook.result.current.mutateAsync('sale-id');
    expect(
      client.getQueryCache().find({ queryKey: ['sales', 'list'], exact: false })?.state
        .isInvalidated,
    ).toBe(true);
    expect(
      client.getQueryCache().find({ queryKey: ['sales', 'detail', 'sale-id'] })?.state
        .isInvalidated,
    ).toBe(true);
    expect(
      client.getQueryCache().find({ queryKey: ['sales', 'products'] })?.state.isInvalidated,
    ).toBe(true);
  });

  it('invalidates list and detail after updating header fields', async () => {
    jest.mocked(updateSale).mockResolvedValue(undefined);
    const client = new QueryClient();
    client.setQueryData(['sales', 'list', { page: 1 }], { items: [] });
    client.setQueryData(['sales', 'detail', 'sale-id'], { id: 'sale-id' });
    const hookWrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const hook = renderHook(() => useUpdateSale(), { wrapper: hookWrapper });
    await hook.result.current.mutateAsync({
      id: 'sale-id',
      payload: {
        salesChannelId: '00000000-0000-4000-8000-000000000001',
        saleDate: '2026-12-07T12:00:00-03:00',
        discountAmount: 0,
        notes: null,
      },
    });
    expect(
      client.getQueryCache().find({ queryKey: ['sales', 'list'], exact: false })?.state
        .isInvalidated,
    ).toBe(true);
    expect(
      client.getQueryCache().find({ queryKey: ['sales', 'detail', 'sale-id'] })?.state
        .isInvalidated,
    ).toBe(true);
  });
});
