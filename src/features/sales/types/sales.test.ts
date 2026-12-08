import { createSaleSchema, productSchema, salesPageSchema } from './sales';

const id = '00000000-0000-4000-8000-000000000001';

describe('sales schemas', () => {
  it('accepts the backend page response', () => {
    expect(salesPageSchema.parse({ page: 1, pageSize: 20, totalCount: 0, items: [] })).toEqual({
      page: 1,
      pageSize: 20,
      totalCount: 0,
      items: [],
    });
  });

  it('rejects sale item prices in the create payload and invalid quantities', () => {
    const payload = {
      salesChannelId: id,
      saleDate: '2026-12-07T12:00:00-03:00',
      discountAmount: 0,
      notes: null,
      items: [{ productId: id, quantity: 0, discountAmount: 0 }],
    };
    expect(createSaleSchema.safeParse(payload).success).toBe(false);
    expect(
      createSaleSchema.safeParse({
        ...payload,
        items: [{ ...payload.items[0], quantity: 1, unitPrice: 5 }],
      }).success,
    ).toBe(false);
  });

  it('rejects monetary values with precision beyond cents', () => {
    const payload = {
      salesChannelId: id,
      saleDate: '2026-12-07T12:00:00-03:00',
      discountAmount: 1.234,
      notes: null,
      items: [{ productId: id, quantity: 1, discountAmount: 0 }],
    };
    expect(createSaleSchema.safeParse(payload).success).toBe(false);
  });

  it('accepts the product response with categoryId returned by the backend', () => {
    expect(
      productSchema.parse({
        id,
        name: 'Bolsa',
        description: '',
        height: 20,
        width: 15,
        weight: 300,
        price: 89.9,
        isAvailable: true,
        collectionId: '00000000-0000-4000-8000-000000000003',
        categoryId: '00000000-0000-4000-8000-000000000002',
        stockQuantity: 4,
      }).categoryId,
    ).toBe('00000000-0000-4000-8000-000000000002');
  });
});
