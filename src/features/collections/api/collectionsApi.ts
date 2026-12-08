import { apiFetch } from '@/api/client';
import { collectionPayloadSchema, collectionSchema, createCollectionResponseSchema } from '@/features/collections/types/collections';
import type { CollectionPayload } from '@/features/collections/types/collections';

export async function getCollections() {
  return collectionSchema.array().parse(await apiFetch<unknown>('/api/collections'));
}

export async function createCollection(payload: CollectionPayload) {
  const body = collectionPayloadSchema.parse(payload);
  return createCollectionResponseSchema.parse(
    await apiFetch<unknown>('/api/collections', { method: 'POST', body: JSON.stringify(body) }),
  );
}

export async function updateCollection(id: string, payload: CollectionPayload) {
  const body = collectionPayloadSchema.parse(payload);
  return apiFetch<void>(`/api/collections/${id}`, { method: 'PUT', body: JSON.stringify(body) });
}

export async function deleteCollection(id: string) {
  return apiFetch<void>(`/api/collections/${id}`, { method: 'DELETE' });
}
