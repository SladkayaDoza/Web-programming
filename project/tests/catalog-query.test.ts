import { describe, expect, it } from 'vitest';
import {
  buildCatalogParams,
  buildCatalogUrl,
  readCatalogQuery,
  writeCatalogQuery,
} from '../src/catalog-query.js';
import { DEFAULT_QUERY } from '../src/types/catalog-query.js';

const query = { ...DEFAULT_QUERY, query: " М'ЯЧ ", category: 'balls', page: 2 } as const;

describe('readCatalogQuery', () => {
  it.each([
    'page=abc',
    'page=-2',
    'page=1.5',
    'category=juice',
    'sort=random',
    'category=<script>',
  ])('замінює некоректне значення %s стандартним', (search) => {
    expect(readCatalogQuery(new URLSearchParams(search))).toEqual(DEFAULT_QUERY);
  });

  it('читає те, що записано', () => {
    const search = writeCatalogQuery({ ...query, inStock: true });
    expect(readCatalogQuery(new URLSearchParams(search))).toEqual({
      ...query,
      query: "М'ЯЧ",
      inStock: true,
    });
  });
});

describe('writeCatalogQuery', () => {
  it('не записує значень за замовчуванням', () => {
    expect(writeCatalogQuery(DEFAULT_QUERY)).toBe('');
  });

  it('зберігає сторонні параметри', () => {
    const current = new URLSearchParams('source=mock&page=3');
    expect(writeCatalogQuery(DEFAULT_QUERY, current)).toBe('source=mock');
    expect(buildCatalogUrl({ ...DEFAULT_QUERY, page: 2 }, 'https://example.com/?source=mock')).toBe(
      'https://example.com/?source=mock&page=2',
    );
  });
});

describe('buildCatalogParams', () => {
  it('не додає умов для стану за замовчуванням', () => {
    expect(buildCatalogParams(DEFAULT_QUERY, 6)).toEqual({
      _sort: 'title',
      _page: '1',
      _per_page: '6',
    });
  });

  it('поєднує категорію, наявність і пошук в одному параметрі', () => {
    const { _where = '' } = buildCatalogParams({ ...query, inStock: true }, 6);
    expect(JSON.parse(_where)).toEqual({
      category: { eq: 'balls' },
      inStock: { eq: true },
      or: [{ title: { contains: "м'яч" } }, { description: { contains: "м'яч" } }],
    });
  });
});
