import { apiFetch } from '@/api/client';
import {
  createSaleSchema,
  createSaleResponseSchema,
  productSchema,
  saleDetailSchema,
  salesChannelSchema,
  salesPageSchema,
  updateSaleSchema,
} from '@/features/sales/types/sales';
import type { CreateSale, SalesPage, UpdateSale } from '@/features/sales/types/sales';

export type SalesFilters = {
  startDate?: string;
  endDate?: string;
  salesChannelId?: string;
  status?: 'Completed' | 'Cancelled';
  page?: number;
  pageSize?: number;
};

export async function getSales(filters: SalesFilters = {}): Promise<SalesPage> {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries({ page: 1, pageSize: 20, ...filters })) {
    if (value !== undefined && value !== '') query.set(key, String(value));
  }
  return salesPageSchema.parse(await apiFetch<unknown>(`/api/sales?${query}`));
}

export async function getSale(id: string) {
  return saleDetailSchema.parse(await apiFetch<unknown>(`/api/sales/${id}`));
}

export async function getSalesChannels() {
  const data = await apiFetch<unknown>('/api/saleschannels');
  return salesChannelSchema.array().parse(data);
}

export async function getProducts() {
  const data = await apiFetch<unknown>('/api/products');
  return productSchema.array().parse(data);
}

export async function createSale(payload: CreateSale) {
  return createSaleResponseSchema.parse(
    await apiFetch<unknown>('/api/sales', {
      method: 'POST',
      body: JSON.stringify(createSaleSchema.parse(payload)),
    }),
  );
}

export async function updateSale(id: string, payload: UpdateSale) {
  updateSaleSchema.parse(payload);
  return apiFetch<void>(`/api/sales/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
}

export async function cancelSale(id: string) {
  return apiFetch<void>(`/api/sales/${id}/cancel`, { method: 'PATCH' });
}
