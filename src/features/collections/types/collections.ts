import { z } from 'zod';

const idSchema = z.string().uuid();

export const collectionSchema = z
  .object({
    id: idSchema,
    name: z.string(),
    slug: z.string(),
    description: z.string(),
    isActive: z.boolean(),
  })
  .strict();

export const collectionPayloadSchema = z
  .object({
    name: z.string().trim().min(1, 'Informe o nome da coleção.'),
    slug: z.string().trim().min(1, 'Informe o slug da coleção.'),
    description: z.string(),
    isActive: z.boolean(),
  })
  .strict();

export const createCollectionResponseSchema = z.object({ id: idSchema, name: z.string() }).strict();

export type Collection = z.infer<typeof collectionSchema>;
export type CollectionPayload = z.infer<typeof collectionPayloadSchema>;
