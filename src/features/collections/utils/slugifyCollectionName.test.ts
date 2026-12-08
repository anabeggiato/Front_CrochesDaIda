import { slugifyCollectionName } from './slugifyCollectionName';

describe('slugifyCollectionName', () => {
  it('normalizes accents, whitespace and punctuation to a URL-friendly suggestion', () => {
    expect(slugifyCollectionName('  Coleção de Verão 2026! ')).toBe('colecao-de-verao-2026');
  });
});
