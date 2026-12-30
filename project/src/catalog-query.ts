import { normalize } from './collection.js';
import { isCategoryFilter, isSortKey } from './guards.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
import type { CatalogQuery } from './types/catalog-query.js';
import type { SortKey } from './types/filter-state.js';

const SORT_PARAMS = {
  'title-asc': 'title',
  'price-asc': 'price',
  'price-desc': '-price',
  'date-desc': '-addedAt',
} satisfies Record<SortKey, string>;

function parsePage(text: string | null): number {
  const page = Number(text);
  return Number.isInteger(page) && page >= 1 ? page : DEFAULT_QUERY.page;
}

export function readCatalogQuery(params: URLSearchParams): CatalogQuery {
  const category = params.get('category') ?? '';
  const sort = params.get('sort') ?? '';
  return {
    query: params.get('q') ?? DEFAULT_QUERY.query,
    category: isCategoryFilter(category) ? category : DEFAULT_QUERY.category,
    sort: isSortKey(sort) ? sort : DEFAULT_QUERY.sort,
    inStock: params.has('inStock'),
    page: parsePage(params.get('page')),
  };
}

export function writeCatalogQuery(query: CatalogQuery, current = new URLSearchParams()): string {
  const params = new URLSearchParams(current);
  const values = {
    q: query.query.trim(),
    category: query.category === DEFAULT_QUERY.category ? '' : query.category,
    sort: query.sort === DEFAULT_QUERY.sort ? '' : query.sort,
    inStock: query.inStock ? 'on' : '',
    page: query.page === DEFAULT_QUERY.page ? '' : String(query.page),
  };
  for (const [name, value] of Object.entries(values)) {
    params.delete(name);
    if (value !== '') {
      params.set(name, value);
    }
  }
  return params.toString();
}

export function buildCatalogUrl(query: CatalogQuery, baseUrl: string): string {
  const url = new URL(baseUrl);
  url.search = writeCatalogQuery(query, url.searchParams);
  return url.href;
}

export function buildWhere(query: CatalogQuery): Record<string, unknown> | null {
  const where: Record<string, unknown> = {};
  if (query.category !== 'all') {
    where.category = { eq: query.category };
  }
  if (query.inStock) {
    where.inStock = { eq: true };
  }
  const needle = normalize(query.query);
  if (needle !== '') {
    where.or = [{ title: { contains: needle } }, { description: { contains: needle } }];
  }
  return Object.keys(where).length === 0 ? null : where;
}

export function buildCatalogParams(query: CatalogQuery, perPage: number): Record<string, string> {
  const params: Record<string, string> = {
    _sort: SORT_PARAMS[query.sort],
    _page: String(query.page),
    _per_page: String(perPage),
  };
  const where = buildWhere(query);
  if (where !== null) {
    params._where = JSON.stringify(where);
  }
  return params;
}
