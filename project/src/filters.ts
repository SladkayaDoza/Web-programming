import { requireElement } from './dom.js';
import { setFieldValue } from './form-fields.js';
import { readText } from './form-values.js';
import { categoryLabel } from './format.js';
import { isCategoryFilter, isSortKey } from './guards.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import type { FilterState } from './types/filter-state.js';

function createState(query: string, category: string, sort: string, inStock: boolean): FilterState {
  return {
    query,
    category: isCategoryFilter(category) ? category : DEFAULT_STATE.category,
    sort: isSortKey(sort) ? sort : DEFAULT_STATE.sort,
    inStock,
  };
}

export function readFilterState(data: FormData): FilterState {
  return createState(
    readText(data, 'query'),
    readText(data, 'category'),
    readText(data, 'sort'),
    data.has('inStock'),
  );
}

export function parseFilterState(search: string): FilterState {
  const params = new URLSearchParams(search);
  return createState(
    params.get('query') ?? DEFAULT_STATE.query,
    params.get('category') ?? DEFAULT_STATE.category,
    params.get('sort') ?? DEFAULT_STATE.sort,
    params.has('inStock'),
  );
}

export function fillFilterForm(form: HTMLFormElement, state: FilterState): void {
  setFieldValue(form, 'query', state.query);
  setFieldValue(form, 'category', state.category);
  setFieldValue(form, 'sort', state.sort);
  requireElement('[name="inStock"]', HTMLInputElement, form).checked = state.inStock;
}

export function buildFilterUrl(state: FilterState, baseUrl: string): string {
  const url = new URL(baseUrl);
  for (const key of ['query', 'category', 'sort'] as const) {
    url.searchParams.delete(key);
    if (state[key] !== DEFAULT_STATE[key]) {
      url.searchParams.set(key, state[key]);
    }
  }
  url.searchParams.delete('inStock');
  if (state.inStock) {
    url.searchParams.set('inStock', 'on');
  }
  return url.href;
}

export function describeEmptyResult(state: FilterState): string {
  const query = state.query.trim();
  const conditions = [
    query === '' ? '' : `за запитом "${query}"`,
    state.category === 'all' ? '' : `у категорії "${categoryLabel(state.category)}"`,
    state.inStock ? 'серед товарів у наявності' : '',
  ].filter((condition) => condition !== '');
  if (conditions.length === 0) {
    return 'Товарів поки немає';
  }
  const message = `${conditions.join(' ')} нічого не знайдено`;
  return message.charAt(0).toLocaleUpperCase('uk-UA') + message.slice(1);
}
