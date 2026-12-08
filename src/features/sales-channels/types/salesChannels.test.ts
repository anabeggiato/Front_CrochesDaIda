import { createSalesChannelResponseSchema, salesChannelPayloadSchema, salesChannelSchema } from './salesChannels';

const id = '00000000-0000-4000-8000-000000000001';

describe('sales channel schemas', () => {
  it('accepts nullable API descriptions and the create response', () => {
    expect(salesChannelSchema.parse({ id, name: 'Instagram', description: null, isActive: true })).toEqual({
      id, name: 'Instagram', description: null, isActive: true,
    });
    expect(createSalesChannelResponseSchema.parse({ id, name: 'Instagram' })).toEqual({ id, name: 'Instagram' });
  });

  it('requires a nonblank name and serializes optional description as a string', () => {
    expect(salesChannelPayloadSchema.parse({ name: ' Instagram ', description: '', isActive: true })).toEqual({
      name: 'Instagram', description: '', isActive: true,
    });
    expect(() => salesChannelPayloadSchema.parse({ name: ' ', description: '', isActive: true })).toThrow();
    expect(() => salesChannelPayloadSchema.parse({ name: 'Instagram', description: null, isActive: true })).toThrow();
  });
});
