import { collectionPayloadSchema, collectionSchema, createCollectionResponseSchema } from './collections';

const id = '00000000-0000-4000-8000-000000000001';

describe('collection schemas', () => {
  it('parses collection DTOs including slug and create response', () => {
    expect(collectionSchema.parse({ id, name: 'Verão', slug: 'verao', description: '', isActive: true })).toEqual({
      id,
      name: 'Verão',
      slug: 'verao',
      description: '',
      isActive: true,
    });
    expect(createCollectionResponseSchema.parse({ id, name: 'Verão' })).toEqual({ id, name: 'Verão' });
  });

  it('requires name and the confirmed slug', () => {
    expect(collectionPayloadSchema.parse({ name: ' Verão ', slug: ' verao ', description: '', isActive: true })).toEqual({
      name: 'Verão', slug: 'verao', description: '', isActive: true,
    });
    expect(() => collectionPayloadSchema.parse({ name: ' ', slug: 'verao', description: '', isActive: true })).toThrow();
    expect(() => collectionPayloadSchema.parse({ name: 'Verão', slug: ' ', description: '', isActive: true })).toThrow();
  });
});
