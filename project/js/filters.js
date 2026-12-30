import { SORT_KEYS } from './collection.js';
import { categoryLabel } from './format.js';
import { CATEGORIES } from './types/product.js';
export const DEFAULT_STATE = { query: '', category: 'all', sort: 'title-asc', inStock: false };
export function readFilterState(form) {
    const data = new FormData(form);
    return {
        query: data.get('query'),
        category: data.get('category'),
        sort: data.get('sort'),
        inStock: data.has('inStock'),
    };
}
export function fillFilterForm(form, state) {
    form.elements.query.value = state.query;
    form.elements.category.value = state.category;
    form.elements.sort.value = state.sort;
    form.elements.inStock.checked = state.inStock;
}
export function parseFilterState(search) {
    const params = new URLSearchParams(search);
    const category = params.get('category');
    const sort = params.get('sort');
    return {
        query: params.get('query') ?? DEFAULT_STATE.query,
        category: CATEGORIES.includes(category) ? category : DEFAULT_STATE.category,
        sort: SORT_KEYS.includes(sort) ? sort : DEFAULT_STATE.sort,
        inStock: params.has('inStock'),
    };
}
export function buildFilterUrl(state, baseUrl) {
    const url = new URL(baseUrl);
    url.search = '';
    for (const key of ['query', 'category', 'sort']) {
        if (state[key] !== DEFAULT_STATE[key]) {
            url.searchParams.set(key, state[key]);
        }
    }
    if (state.inStock) {
        url.searchParams.set('inStock', 'on');
    }
    return url.href;
}
export function describeEmptyResult(state) {
    const query = state.query.trim();
    const conditions = [
        query === '' ? '' : `за запитом "${query}"`,
        state.category === 'all' ? '' : `у категорії "${categoryLabel(state.category)}"`,
        state.inStock ? 'серед товарів у наявності' : '',
    ].filter((condition) => condition !== '');
    const message = `${conditions.join(' ')} нічого не знайдено`;
    return message[0].toLocaleUpperCase('uk-UA') + message.slice(1);
}
//# sourceMappingURL=filters.js.map