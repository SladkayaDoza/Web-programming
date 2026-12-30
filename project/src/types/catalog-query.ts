import { DEFAULT_STATE } from './filter-state.js';
import type { FilterState } from './filter-state.js';

export interface CatalogQuery extends FilterState {
  page: number;
}

export interface Page<T> {
  data: readonly T[];
  page: number;
  pages: number;
  total: number;
}

export const DEFAULT_QUERY: CatalogQuery = { ...DEFAULT_STATE, page: 1 };
export const PER_PAGE = 6;
