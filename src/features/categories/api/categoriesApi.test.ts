import { apiFetch } from '@/api/client';
import { createCategory, deleteCategory, getCategories, updateCategory } from './categoriesApi';

jest.mock('@/api/client', () => ({ apiFetch: jest.fn() }));
const mockedFetch = jest.mocked(apiFetch);
const id = '00000000-0000-4000-8000-000000000001';
const category = { id, name: 'Bolsas', description: 'Peças', isActive: true };

describe('categories API adapters', () => {
  beforeEach(() => mockedFetch.mockReset());

  it('parses the category list DTOs', async () => {
    mockedFetch.mockResolvedValue([category]);
    await expect(getCategories()).resolves.toEqual([category]);
    expect(mockedFetch).toHaveBeenCalledWith('/api/categories');
  });

  it('sends validated create and update payloads and the dedicated delete route', async () => {
    mockedFetch.mockResolvedValueOnce({ id, name: category.name }).mockResolvedValue(undefined);
    const payload = { name: category.name, description: category.description, isActive: true };

    await expect(createCategory(payload)).resolves.toEqual({ id, name: category.name });
    await expect(updateCategory(id, payload)).resolves.toBeUndefined();
    await expect(deleteCategory(id)).resolves.toBeUndefined();

    expect(mockedFetch.mock.calls[0]).toEqual([
      '/api/categories',
      { method: 'POST', body: JSON.stringify(payload) },
    ]);
    expect(mockedFetch.mock.calls[1]).toEqual([
      `/api/categories/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
    ]);
    expect(mockedFetch.mock.calls[2]).toEqual([`/api/categories/${id}`, { method: 'DELETE' }]);
  });
});
