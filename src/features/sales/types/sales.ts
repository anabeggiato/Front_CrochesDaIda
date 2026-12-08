import { z } from 'zod';

const uuidSchema = z.string().uuid();
const moneySchema = z
  .number()
  .finite()
  .nonnegative()
  .refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-7);
const statusSchema = z.enum(['Completed', 'Cancelled']);

export const saleListItemSchema = z
  .object({
    id: uuidSchema,
    salesChannelId: uuidSchema,
    salesChannelName: z.string(),
    saleDate: z.string().datetime({ offset: true }),
    status: statusSchema,
    subtotal: moneySchema,
    discountAmount: moneySchema,
    totalAmount: moneySchema,
    notes: z.string().nullable(),
  })
  .strict();

export const salesPageSchema = z
  .object({
    page: z.number().int().positive(),
    pageSize: z.number().int().positive().max(100),
    totalCount: z.number().int().nonnegative(),
    items: z.array(saleListItemSchema),
  })
  .strict();

export const saleItemSchema = z
  .object({
    id: uuidSchema,
    productId: uuidSchema,
    productName: z.string(),
    quantity: z.number().int().positive(),
    unitPrice: moneySchema,
    discountAmount: moneySchema,
    totalAmount: moneySchema,
  })
  .strict();

export const saleDetailSchema = saleListItemSchema
  .extend({ items: z.array(saleItemSchema) })
  .strict();
export const createSaleResponseSchema = z
  .object({
    id: uuidSchema,
    salesChannelId: uuidSchema,
    saleDate: z.string().datetime({ offset: true }),
    status: statusSchema,
    subtotal: moneySchema,
    discountAmount: moneySchema,
    totalAmount: moneySchema,
    notes: z.string().nullable(),
    items: z.array(saleItemSchema),
  })
  .strict();

export const salesChannelSchema = z
  .object({
    id: uuidSchema,
    name: z.string(),
    description: z.string().nullable(),
    isActive: z.boolean(),
  })
  .strict();

export const productSchema = z
  .object({
    id: uuidSchema,
    name: z.string(),
    description: z.string(),
    height: z.number(),
    width: z.number(),
    weight: z.number(),
    price: moneySchema,
    isAvailable: z.boolean(),
    collectionId: uuidSchema,
    categoryId: uuidSchema,
    stockQuantity: z.number().int().nonnegative(),
  })
  .strict();

export const createSaleItemSchema = z
  .object({
    productId: uuidSchema,
    quantity: z.number().int().positive(),
    discountAmount: moneySchema,
  })
  .strict();

export const createSaleSchema = z
  .object({
    salesChannelId: uuidSchema,
    saleDate: z.string().datetime({ offset: true }),
    items: z.array(createSaleItemSchema).min(1),
    discountAmount: moneySchema,
    notes: z.string().max(750).nullable(),
  })
  .strict();

export const updateSaleSchema = z
  .object({
    salesChannelId: uuidSchema,
    saleDate: z.string().datetime({ offset: true }),
    discountAmount: moneySchema,
    notes: z.string().max(750).nullable(),
  })
  .strict();

export type SaleListItem = z.infer<typeof saleListItemSchema>;
export type SalesPage = z.infer<typeof salesPageSchema>;
export type SaleDetail = z.infer<typeof saleDetailSchema>;
export type CreateSaleResponse = z.infer<typeof createSaleResponseSchema>;
export type Product = z.infer<typeof productSchema>;
export type SalesChannel = z.infer<typeof salesChannelSchema>;
export type CreateSale = z.infer<typeof createSaleSchema>;
export type UpdateSale = z.infer<typeof updateSaleSchema>;
