import { z } from 'zod';

const idSchema = z.string().uuid();

export const salesChannelSchema = z
  .object({ id: idSchema, name: z.string(), description: z.string().nullable(), isActive: z.boolean() })
  .strict();

export const salesChannelPayloadSchema = z
  .object({
    name: z.string().trim().min(1, 'Informe o nome do canal.'),
    description: z.string(),
    isActive: z.boolean(),
  })
  .strict();

export const createSalesChannelResponseSchema = z.object({ id: idSchema, name: z.string() }).strict();

export type SalesChannel = z.infer<typeof salesChannelSchema>;
export type SalesChannelPayload = z.infer<typeof salesChannelPayloadSchema>;
