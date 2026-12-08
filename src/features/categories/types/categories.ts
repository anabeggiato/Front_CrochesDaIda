import { z } from 'zod';

const idSchema = z.string().uuid();

export const categorySchema = z
  .object({ id: idSchema, name: z.string(), description: z.string(), isActive: z.boolean() })
  .strict();

export const categoryPayloadSchema = z
  .object({
    name: z.string().trim().min(1, 'Informe o nome da categoria.'),
    description: z.string(),
    isActive: z.boolean(),
  })
  .strict();

export const createCategoryResponseSchema = z.object({ id: idSchema, name: z.string() }).strict();

export type Category = z.infer<typeof categorySchema>;
export type CategoryPayload = z.infer<typeof categoryPayloadSchema>;
