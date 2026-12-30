import { SORT_KEYS } from './types/filter-state.js';
import type { SortKey } from './types/filter-state.js';
import { CATEGORIES } from './types/product.js';
import type { Category } from './types/product.js';

export function isCategory(value: string): value is Category {
  return CATEGORIES.some((category) => category === value);
}

export function isCategoryFilter(value: string): value is Category | 'all' {
  return value === 'all' || isCategory(value);
}

export function isSortKey(value: string): value is SortKey {
  return SORT_KEYS.some((key) => key === value);
}
