import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  cancelSale,
  createSale,
  getProducts,
  getSale,
  getSales,
  getSalesChannels,
  updateSale,
} from '@/features/sales/api/salesApi';
import type { SalesFilters } from '@/features/sales/api/salesApi';
import type { CreateSale, UpdateSale } from '@/features/sales/types/sales';

export const salesKeys = {
  all: ['sales'] as const,
  list: (filters: SalesFilters) => ['sales', 'list', filters] as const,
  detail: (id: string) => ['sales', 'detail', id] as const,
  channels: ['sales', 'channels'] as const,
  products: ['sales', 'products'] as const,
};

export function useSales(filters: SalesFilters, enabled = true) {
  return useQuery({ queryKey: salesKeys.list(filters), queryFn: () => getSales(filters), enabled });
}
export function useSale(id: string, enabled = true) {
  return useQuery({
    queryKey: salesKeys.detail(id),
    queryFn: () => getSale(id),
    enabled: Boolean(id) && enabled,
  });
}
export function useSalesChannels() {
  return useQuery({ queryKey: salesKeys.channels, queryFn: getSalesChannels });
}
export function useSaleProducts() {
  return useQuery({ queryKey: salesKeys.products, queryFn: getProducts });
}

export function useCreateSale() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateSale) => createSale(payload),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: salesKeys.all }),
        client.invalidateQueries({ queryKey: salesKeys.products }),
      ]);
    },
  });
}
export function useUpdateSale() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateSale }) => updateSale(id, payload),
    onSuccess: async (_, { id }) => {
      await Promise.all([
        client.invalidateQueries({ queryKey: salesKeys.all }),
        client.invalidateQueries({ queryKey: salesKeys.detail(id) }),
      ]);
    },
  });
}
export function useCancelSale() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => cancelSale(id),
    onSuccess: async (_, id) => {
      await Promise.all([
        client.invalidateQueries({ queryKey: salesKeys.all }),
        client.invalidateQueries({ queryKey: salesKeys.detail(id) }),
        client.invalidateQueries({ queryKey: salesKeys.products }),
      ]);
    },
  });
}
