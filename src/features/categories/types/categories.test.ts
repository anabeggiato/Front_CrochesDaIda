import { categoryPayloadSchema, categorySchema, createCategoryResponseSchema } from './categories';

const id = '00000000-0000-4000-8000-000000000001';

describe('category schemas', () => {
  it('parses the API read model and create response', () => {
    expect(categorySchema.parse({ id, name: 'Bolsas', description: '', isActive: true })).toEqual({
      id,
      name: 'Bolsas',
      description: '',
      isActive: true,
    });
    expect(createCategoryResponseSchema.parse({ id, name: 'Bolsas' })).toEqual({ id, name: 'Bolsas' });
  });

  it('requires a nonblank name and validates payload fields', () => {
    expect(categoryPayloadSchema.parse({ name: '  Bolsas  ', description: '', isActive: true })).toEqual({
      name: 'Bolsas',
      description: '',
      isActive: true,
    });
    expect(() => categoryPayloadSchema.parse({ name: '   ', description: '', isActive: true })).toThrow(
      'Informe o nome da categoria.',
    );
    expect(() => categoryPayloadSchema.parse({ name: 'Bolsas', description: '', isActive: 'yes' })).toThrow();
  });
});
