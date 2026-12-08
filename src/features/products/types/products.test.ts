import {
  createProductSchema,
  productSchema,
  updateProductSchema,
  updateProductStockSchema,
} from './products';

const productId = '00000000-0000-4000-8000-000000000001';
const categoryId = '00000000-0000-4000-8000-000000000002';
const collectionId = '00000000-0000-4000-8000-000000000003';

const product = {
  id: productId,
  name: 'Bolsa de crochê',
  description: 'Bolsa feita à mão',
  height: 22,
  width: 18,
  weight: 350,
  price: 89.9,
  isAvailable: true,
  collectionId,
  categoryId,
  stockQuantity: 2,
};

const fields = {
  name: product.name,
  description: product.description,
  height: product.height,
  width: product.width,
  weight: product.weight,
  price: product.price,
  isAvailable: product.isAvailable,
  collectionId,
  categoryId,
};

describe('product schemas', () => {
  it('accepts the read DTO including CategoryId needed to edit', () => {
    expect(productSchema.parse(product)).toEqual(product);
  });

  it('requires CategoryId for both create and update payloads', () => {
    expect(createProductSchema.safeParse({ ...fields, stockQuantity: 0 }).success).toBe(true);
    expect(updateProductSchema.safeParse(fields).success).toBe(true);
    expect(updateProductSchema.safeParse({ ...fields, categoryId: undefined }).success).toBe(
      false,
    );
  });

  it('does not accept stock in the product update payload', () => {
    expect(updateProductSchema.safeParse({ ...fields, stockQuantity: 9 }).success).toBe(false);
  });

  it('rejects invalid prices, dimensions, and stock quantities', () => {
    expect(createProductSchema.safeParse({ ...fields, price: 0 }).success).toBe(false);
    expect(createProductSchema.safeParse({ ...fields, height: -1, stockQuantity: 0 }).success).toBe(
      false,
    );
    expect(createProductSchema.safeParse({ ...fields, stockQuantity: 1.5 }).success).toBe(false);
    expect(updateProductStockSchema.safeParse({ stockQuantity: -1 }).success).toBe(false);
  });
});
