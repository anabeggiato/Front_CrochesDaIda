import { apiFetch } from '@/api/client';
import {
  categorySchema,
  collectionSchema,
  createProductResponseSchema,
  createProductSchema,
  deleteProductResponseSchema,
  productSchema,
  updateProductSchema,
  updateProductStockSchema,
} from '@/features/products/types/products';
import type {
  CreateProduct,
  UpdateProduct,
  UpdateProductStock,
} from '@/features/products/types/products';

export async function getProducts() {
  return productSchema.array().parse(await apiFetch<unknown>('/api/products'));
}

export async function getCategories() {
  return categorySchema.array().parse(await apiFetch<unknown>('/api/categories'));
}

export async function getCollections() {
  return collectionSchema.array().parse(await apiFetch<unknown>('/api/collections'));
}

export async function createProduct(payload: CreateProduct) {
  const body = createProductSchema.parse(payload);
  return createProductResponseSchema.parse(
    await apiFetch<unknown>('/api/products', { method: 'POST', body: JSON.stringify(body) }),
  );
}

export async function updateProduct(id: string, payload: UpdateProduct) {
  const body = updateProductSchema.parse(payload);
  return apiFetch<void>(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(body) });
}

export async function deleteProduct(id: string) {
  return deleteProductResponseSchema.parse(
    await apiFetch<unknown>(`/api/products/${id}`, { method: 'DELETE' }),
  );
}

export async function updateProductStock(id: string, payload: UpdateProductStock) {
  const body = updateProductStockSchema.parse(payload);
  return apiFetch<void>(`/api/products/${id}/stock`, { method: 'PATCH', body: JSON.stringify(body) });
}
