import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createSalesChannel, deleteSalesChannel, getSalesChannels, updateSalesChannel } from '@/features/sales-channels/api/salesChannelsApi';
import type { SalesChannelPayload } from '@/features/sales-channels/types/salesChannels';
import { salesKeys } from '@/features/sales/hooks/useSales';

export const salesChannelKeys = { all: salesKeys.channels };

export function useSalesChannelsAdmin() {
  return useQuery({ queryKey: salesChannelKeys.all, queryFn: getSalesChannels });
}

function useInvalidateChannels() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: salesChannelKeys.all });
}

export function useCreateSalesChannel() {
  const invalidate = useInvalidateChannels();
  return useMutation({ mutationFn: (payload: SalesChannelPayload) => createSalesChannel(payload), onSuccess: invalidate });
}

export function useUpdateSalesChannel() {
  const invalidate = useInvalidateChannels();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: SalesChannelPayload }) => updateSalesChannel(id, payload),
    onSuccess: invalidate,
  });
}

export function useDeleteSalesChannel() {
  const invalidate = useInvalidateChannels();
  return useMutation({ mutationFn: (id: string) => deleteSalesChannel(id), onSuccess: invalidate });
}
