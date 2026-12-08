import { apiFetch } from '@/api/client';
import { createSalesChannelResponseSchema, salesChannelPayloadSchema, salesChannelSchema } from '@/features/sales-channels/types/salesChannels';
import type { SalesChannelPayload } from '@/features/sales-channels/types/salesChannels';

export async function getSalesChannels() {
  return salesChannelSchema.array().parse(await apiFetch<unknown>('/api/saleschannels'));
}

export async function createSalesChannel(payload: SalesChannelPayload) {
  const body = salesChannelPayloadSchema.parse(payload);
  return createSalesChannelResponseSchema.parse(
    await apiFetch<unknown>('/api/saleschannels', { method: 'POST', body: JSON.stringify(body) }),
  );
}

export async function updateSalesChannel(id: string, payload: SalesChannelPayload) {
  const body = salesChannelPayloadSchema.parse(payload);
  return apiFetch<void>(`/api/saleschannels/${id}`, { method: 'PUT', body: JSON.stringify(body) });
}

export async function deleteSalesChannel(id: string) {
  return apiFetch<void>(`/api/saleschannels/${id}`, { method: 'DELETE' });
}
