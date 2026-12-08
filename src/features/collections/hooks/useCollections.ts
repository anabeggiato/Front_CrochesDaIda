import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createCollection, deleteCollection, getCollections, updateCollection } from '@/features/collections/api/collectionsApi';
import type { CollectionPayload } from '@/features/collections/types/collections';

export const collectionKeys = { all: ['products', 'collections'] as const };

export function useCollections() {
  return useQuery({ queryKey: collectionKeys.all, queryFn: getCollections });
}

function useInvalidateCollections() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: collectionKeys.all });
}

export function useCreateCollection() {
  const invalidate = useInvalidateCollections();
  return useMutation({ mutationFn: (payload: CollectionPayload) => createCollection(payload), onSuccess: invalidate });
}

export function useUpdateCollection() {
  const invalidate = useInvalidateCollections();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: CollectionPayload }) => updateCollection(id, payload),
    onSuccess: invalidate,
  });
}

export function useDeleteCollection() {
  const invalidate = useInvalidateCollections();
  return useMutation({ mutationFn: (id: string) => deleteCollection(id), onSuccess: invalidate });
}
