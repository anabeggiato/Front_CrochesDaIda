import { apiFetch } from '@/api/client';
import { categoryPayloadSchema, categorySchema, createCategoryResponseSchema } from '@/features/categories/types/categories';
import type { CategoryPayload } from '@/features/categories/types/categories';

export async function getCategories() {
  return categorySchema.array().parse(await apiFetch<unknown>('/api/categories'));
}

export async function createCategory(payload: CategoryPayload) {
  const body = categoryPayloadSchema.parse(payload);
  return createCategoryResponseSchema.parse(
    await apiFetch<unknown>('/api/categories', { method: 'POST', body: JSON.stringify(body) }),
  );
}

export async function updateCategory(id: string, payload: CategoryPayload) {
  const body = categoryPayloadSchema.parse(payload);
  return apiFetch<void>(`/api/categories/${id}`, { method: 'PUT', body: JSON.stringify(body) });
}

export async function deleteCategory(id: string) {
  return apiFetch<void>(`/api/categories/${id}`, { method: 'DELETE' });
}
