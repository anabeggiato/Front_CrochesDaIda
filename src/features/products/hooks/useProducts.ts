import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createProduct,
  deleteProduct,
  getCategories,
  getCollections,
  getProducts,
  updateProduct,
  updateProductStock,
} from '@/features/products/api/productsApi';
import type {
  CreateProduct,
  UpdateProduct,
  UpdateProductStock,
} from '@/features/products/types/products';
import { salesKeys } from '@/features/sales/hooks/useSales';

export const productKeys = {
  all: ['products'] as const,
  list: ['products', 'list'] as const,
  categories: ['products', 'categories'] as const,
  collections: ['products', 'collections'] as const,
};

export function useProducts() {
  return useQuery({ queryKey: productKeys.list, queryFn: getProducts });
}

export function useProductCategories() {
  return useQuery({ queryKey: productKeys.categories, queryFn: getCategories });
}

export function useProductCollections() {
  return useQuery({ queryKey: productKeys.collections, queryFn: getCollections });
}

function useInvalidateProductData() {
  const client = useQueryClient();
  return async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: productKeys.all }),
      client.invalidateQueries({ queryKey: salesKeys.products }),
    ]);
  };
}

export function useCreateProduct() {
  const invalidate = useInvalidateProductData();
  return useMutation({ mutationFn: (payload: CreateProduct) => createProduct(payload), onSuccess: invalidate });
}

export function useUpdateProduct() {
  const invalidate = useInvalidateProductData();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateProduct }) =>
      updateProduct(id, payload),
    onSuccess: invalidate,
  });
}

export function useDeleteProduct() {
  const invalidate = useInvalidateProductData();
  return useMutation({ mutationFn: (id: string) => deleteProduct(id), onSuccess: invalidate });
}

export function useUpdateProductStock() {
  const invalidate = useInvalidateProductData();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateProductStock }) =>
      updateProductStock(id, payload),
    onSuccess: invalidate,
  });
}
