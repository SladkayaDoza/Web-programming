import type { Category } from './product.js';

export const SORT_KEYS = ['title-asc', 'price-asc', 'price-desc', 'date-desc'] as const;

export type SortKey = (typeof SORT_KEYS)[number];

export interface FilterState {
  query: string;
  category: Category | 'all';
  sort: SortKey;
  inStock: boolean;
}

export const DEFAULT_STATE: FilterState = {
  query: '',
  category: 'all',
  sort: 'title-asc',
  inStock: false,
};
