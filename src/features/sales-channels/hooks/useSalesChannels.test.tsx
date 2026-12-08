import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { createSalesChannel, deleteSalesChannel, getSalesChannels, updateSalesChannel } from '@/features/sales-channels/api/salesChannelsApi';
import { salesKeys } from '@/features/sales/hooks/useSales';
import { salesChannelKeys, useCreateSalesChannel, useDeleteSalesChannel, useSalesChannelsAdmin, useUpdateSalesChannel } from './useSalesChannels';

jest.mock('@/features/sales-channels/api/salesChannelsApi', () => ({
  createSalesChannel: jest.fn(), deleteSalesChannel: jest.fn(), getSalesChannels: jest.fn(), updateSalesChannel: jest.fn(),
}));
jest.mock('@/features/sales/hooks/useSales', () => ({
  salesKeys: { channels: ['sales', 'channels'] },
  useSalesChannels: jest.fn(),
}));

function createWrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { client, wrapper };
}

describe('sales channel query hooks', () => {
  beforeEach(() => jest.clearAllMocks());

  it('shares the channel cache key with the sales feature', async () => {
    jest.mocked(getSalesChannels).mockResolvedValue([]);
    const { wrapper } = createWrapper();
    const query = renderHook(() => useSalesChannelsAdmin(), { wrapper });
    await waitFor(() => expect(query.result.current.isSuccess).toBe(true));
    expect(salesChannelKeys.all).toEqual(['sales', 'channels']);
    expect(salesKeys.channels).toEqual(salesChannelKeys.all);
  });

  it.each([
    ['create', useCreateSalesChannel, createSalesChannel, { name: 'Instagram', description: '', isActive: true }],
    ['update', useUpdateSalesChannel, updateSalesChannel, { id: 'channel-id', payload: { name: 'Instagram', description: '', isActive: true } }],
    ['delete', useDeleteSalesChannel, deleteSalesChannel, 'channel-id'],
  ] as const)('invalidates sales channel choices after %s', async (_name, useHook, api, variables) => {
    jest.mocked(api).mockResolvedValue({} as never);
    const { client, wrapper } = createWrapper();
    client.setQueryData(salesChannelKeys.all, []);
    const mutation = renderHook(() => useHook(), { wrapper });
    await act(async () => { await mutation.result.current.mutateAsync(variables as never); });
    await waitFor(() => expect(client.getQueryCache().find({ queryKey: salesChannelKeys.all })?.state.isInvalidated).toBe(true));
  });
});
