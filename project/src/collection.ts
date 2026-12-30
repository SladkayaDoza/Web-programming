import type { FilterState, SortKey } from './types/filter-state.js';
import type { Category, Product } from './types/product.js';

export type Comparator<T> = (a: T, b: T) => number;

export type LookupResult =
  { status: 'found'; item: Product } | { status: 'not-found'; id: string | null };

export interface CatalogStats {
  count: number;
  average: number | null;
  min: number | null;
  max: number | null;
  inStock: number;
}

export function normalize(text: string): string {
  return text.trim().toLocaleLowerCase('uk-UA');
}

export function matchesQuery(item: Product, needle: string): boolean {
  return normalize(item.title).includes(needle) || normalize(item.description).includes(needle);
}

export function filterByQuery(items: readonly Product[], query: string): Product[] {
  const needle = normalize(query);
  return items.filter((item) => matchesQuery(item, needle));
}

export function filterByCategory(items: readonly Product[], category: Category | 'all'): Product[] {
  return items.filter((item) => category === 'all' || item.category === category);
}

export function filterByStock(items: readonly Product[], onlyInStock: boolean): Product[] {
  return items.filter((item) => !onlyInStock || item.inStock);
}

export function findById<T extends { id: string }>(items: readonly T[], id: string): T | undefined {
  return items.find((item) => item.id === id);
}

export function lookupItem(items: readonly Product[], id: string | null): LookupResult {
  const item = id === null ? undefined : findById(items, id);
  return item === undefined ? { status: 'not-found', id } : { status: 'found', item };
}

const collator = new Intl.Collator('uk-UA');

export function compareByTitle(a: Product, b: Product): number {
  return collator.compare(a.title, b.title);
}

export function compareByPriceAsc(a: Product, b: Product): number {
  return a.price - b.price;
}

export function compareByDateDesc(a: Product, b: Product): number {
  return b.addedAt.localeCompare(a.addedAt);
}

const COMPARATORS = {
  'title-asc': compareByTitle,
  'price-asc': compareByPriceAsc,
  'price-desc': (a, b) => compareByPriceAsc(b, a),
  'date-desc': compareByDateDesc,
} satisfies Record<SortKey, Comparator<Product>>;

export function getComparator(sortKey: SortKey): Comparator<Product> {
  return COMPARATORS[sortKey];
}

export function applyFilters(items: readonly Product[], state: FilterState): Product[] {
  const found = filterByQuery(items, state.query);
  const inCategory = filterByCategory(found, state.category);
  return filterByStock(inCategory, state.inStock).toSorted(getComparator(state.sort));
}

export function calculateStats(items: readonly Product[]): CatalogStats {
  const initial = { count: 0, total: 0, min: Infinity, max: -Infinity, inStock: 0 };
  const result = items.reduce(
    (acc, item) => ({
      count: acc.count + 1,
      total: acc.total + item.price,
      min: Math.min(acc.min, item.price),
      max: Math.max(acc.max, item.price),
      inStock: acc.inStock + Number(item.inStock),
    }),
    initial,
  );
  const isEmpty = result.count === 0;

  return {
    count: result.count,
    average: isEmpty ? null : result.total / result.count,
    min: isEmpty ? null : result.min,
    max: isEmpty ? null : result.max,
    inStock: result.inStock,
  };
}

function createEmptyCounts(): Record<Category, number> {
  return { balls: 0, fitness: 0, running: 0, swimming: 0 };
}

export function countByCategory(items: readonly Product[]): Record<Category, number> {
  const counts = createEmptyCounts();
  for (const item of items) {
    counts[item.category] += 1;
  }
  return counts;
}
