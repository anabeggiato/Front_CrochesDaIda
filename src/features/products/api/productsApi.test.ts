import { apiFetch } from '@/api/client';
import {
  createProduct,
  deleteProduct,
  getCategories,
  getCollections,
  getProducts,
  updateProduct,
  updateProductStock,
} from './productsApi';

jest.mock('@/api/client', () => ({ apiFetch: jest.fn() }));
const mockedFetch = jest.mocked(apiFetch);

const id = '00000000-0000-4000-8000-000000000001';
const categoryId = '00000000-0000-4000-8000-000000000002';
const collectionId = '00000000-0000-4000-8000-000000000003';
const product = {
  id,
  name: 'Bolsa de crochê',
  description: 'Feita à mão',
  height: 20,
  width: 15,
  weight: 300,
  price: 89.9,
  isAvailable: true,
  collectionId,
  categoryId,
  stockQuantity: 4,
};

describe('products API adapters', () => {
  beforeEach(() => mockedFetch.mockReset());

  it('parses product reads including the category needed by the editor', async () => {
    mockedFetch.mockResolvedValue([product]);

    await expect(getProducts()).resolves.toEqual([product]);
    expect(mockedFetch).toHaveBeenCalledWith('/api/products');
  });

  it('loads category and collection choices from their endpoints', async () => {
    mockedFetch
      .mockResolvedValueOnce([{ id: categoryId, name: 'Bolsas', description: '', isActive: true }])
      .mockResolvedValueOnce([
        { id: collectionId, name: 'Verão', slug: 'verao', description: '', isActive: true },
      ]);

    await expect(getCategories()).resolves.toHaveLength(1);
    await expect(getCollections()).resolves.toHaveLength(1);
    expect(mockedFetch).toHaveBeenNthCalledWith(1, '/api/categories');
    expect(mockedFetch).toHaveBeenNthCalledWith(2, '/api/collections');
  });

  it('sends accepted fields on create and excludes stock from update', async () => {
    const created = {
      id,
      name: product.name,
      height: product.height,
      width: product.width,
      weight: product.weight,
      price: product.price,
      stockQuantity: product.stockQuantity,
    };
    mockedFetch.mockResolvedValueOnce(created).mockResolvedValueOnce(undefined);

    const createPayload = {
      name: product.name,
      description: product.description,
      height: product.height,
      width: product.width,
      weight: product.weight,
      price: product.price,
      isAvailable: product.isAvailable,
      collectionId: product.collectionId,
      categoryId: product.categoryId,
      stockQuantity: product.stockQuantity,
    };
    await expect(createProduct(createPayload)).resolves.toEqual(created);
    const [, createOptions] = mockedFetch.mock.calls[0];
    expect(createOptions).toMatchObject({ method: 'POST' });
    expect(JSON.parse(createOptions?.body as string)).toEqual(createPayload);

    const updatePayload = {
      name: product.name,
      description: product.description,
      height: product.height,
      width: product.width,
      weight: product.weight,
      price: product.price,
      isAvailable: product.isAvailable,
      collectionId: product.collectionId,
      categoryId: product.categoryId,
    };
    await expect(updateProduct(id, updatePayload)).resolves.toBeUndefined();
    const [, updateOptions] = mockedFetch.mock.calls[1];
    expect(mockedFetch.mock.calls[1][0]).toBe(`/api/products/${id}`);
    expect(updateOptions).toMatchObject({ method: 'PUT' });
    expect(JSON.parse(updateOptions?.body as string)).toEqual(updatePayload);
    expect(JSON.parse(updateOptions?.body as string)).toHaveProperty('categoryId', categoryId);
    expect(JSON.parse(updateOptions?.body as string)).not.toHaveProperty('stockQuantity');
  });

  it('uses the dedicated delete and absolute stock endpoints', async () => {
    mockedFetch
      .mockResolvedValueOnce({ message: 'Produto excluído com sucesso.' })
      .mockResolvedValueOnce(undefined);

    await expect(deleteProduct(id)).resolves.toEqual({ message: 'Produto excluído com sucesso.' });
    await expect(updateProductStock(id, { stockQuantity: 0 })).resolves.toBeUndefined();
    expect(mockedFetch.mock.calls[0]).toEqual([
      `/api/products/${id}`,
      { method: 'DELETE' },
    ]);
    expect(mockedFetch.mock.calls[1]).toEqual([
      `/api/products/${id}/stock`,
      { method: 'PATCH', body: JSON.stringify({ stockQuantity: 0 }) },
    ]);
  });

  it('preserves errors returned by the shared HTTP client', async () => {
    const error = new Error('Product not found');
    mockedFetch.mockRejectedValue(error);

    await expect(getProducts()).rejects.toBe(error);
  });
});
