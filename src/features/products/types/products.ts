import { z } from 'zod';

const idSchema = z.string().uuid();
const positiveNumberSchema = z.number().finite().positive();
const priceSchema = positiveNumberSchema.refine(
  (value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-7,
  'Use no máximo duas casas decimais.',
);
const stockQuantitySchema = z
  .number()
  .int('Informe um saldo inteiro.')
  .nonnegative('O estoque não pode ser negativo.');
const productWeightSchema = z.number().finite().nonnegative();

export const productSchema = z
  .object({
    id: idSchema,
    name: z.string(),
    description: z.string(),
    height: positiveNumberSchema,
    width: positiveNumberSchema,
    // Existing API records can have zero weight, so catalog reads must accept it.
    // Product creation and editing keep the stricter positive weight rule below.
    weight: productWeightSchema,
    price: priceSchema,
    isAvailable: z.boolean(),
    collectionId: idSchema,
    categoryId: idSchema,
    stockQuantity: z.number().int().nonnegative(),
  })
  .strict();

export const categorySchema = z
  .object({
    id: idSchema,
    name: z.string(),
    description: z.string(),
    isActive: z.boolean(),
  })
  .strict();

export const collectionSchema = z
  .object({
    id: idSchema,
    name: z.string(),
    slug: z.string(),
    description: z.string(),
    isActive: z.boolean(),
  })
  .strict();

const productFieldsSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome do produto.'),
  description: z.string(),
  height: positiveNumberSchema,
  width: positiveNumberSchema,
  weight: positiveNumberSchema,
  price: priceSchema,
  isAvailable: z.boolean(),
  collectionId: idSchema,
  categoryId: idSchema,
});

export const createProductSchema = productFieldsSchema
  .extend({ stockQuantity: stockQuantitySchema })
  .strict();

export const updateProductSchema = productFieldsSchema.strict();

export const updateProductStockSchema = z
  .object({ stockQuantity: stockQuantitySchema })
  .strict();

export const createProductResponseSchema = z
  .object({
    id: idSchema,
    name: z.string(),
    height: z.number(),
    width: z.number(),
    weight: z.number(),
    price: z.number(),
    stockQuantity: z.number().int().nonnegative(),
  })
  .strict();

export const deleteProductResponseSchema = z.object({ message: z.string() }).strict();

export type Product = z.infer<typeof productSchema>;
export type Category = z.infer<typeof categorySchema>;
export type Collection = z.infer<typeof collectionSchema>;
export type CreateProduct = z.infer<typeof createProductSchema>;
export type UpdateProduct = z.infer<typeof updateProductSchema>;
export type UpdateProductStock = z.infer<typeof updateProductStockSchema>;
