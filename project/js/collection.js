import { CATEGORIES } from './types/product.js';
export function normalize(text) {
    return text.trim().toLocaleLowerCase('uk-UA');
}
export function matchesQuery(item, needle) {
    return normalize(item.title).includes(needle) || normalize(item.description).includes(needle);
}
export function filterByQuery(items, query) {
    const needle = normalize(query);
    return items.filter((item) => matchesQuery(item, needle));
}
export function filterByCategory(items, category) {
    return items.filter((item) => category === 'all' || item.category === category);
}
export function filterByStock(items, onlyInStock) {
    return items.filter((item) => !onlyInStock || item.inStock);
}
export function findById(items, id) {
    return items.find((item) => item.id === id);
}
const collator = new Intl.Collator('uk-UA');
export function compareByTitle(a, b) {
    return collator.compare(a.title, b.title);
}
export function compareByPriceAsc(a, b) {
    return a.price - b.price;
}
export function compareByDateDesc(a, b) {
    return b.addedAt.localeCompare(a.addedAt);
}
const COMPARATORS = {
    'title-asc': compareByTitle,
    'price-asc': compareByPriceAsc,
    'price-desc': (a, b) => compareByPriceAsc(b, a),
    'date-desc': compareByDateDesc,
};
export const SORT_KEYS = Object.keys(COMPARATORS);
export function getComparator(sortKey) {
    return COMPARATORS[sortKey] ?? compareByTitle;
}
export function applyFilters(items, state) {
    const found = filterByQuery(items, state.query);
    const inCategory = filterByCategory(found, state.category);
    return filterByStock(inCategory, state.inStock).toSorted(getComparator(state.sort));
}
export function calculateStats(items) {
    const initial = { count: 0, total: 0, min: Infinity, max: -Infinity, inStock: 0 };
    const result = items.reduce((acc, item) => ({
        count: acc.count + 1,
        total: acc.total + item.price,
        min: Math.min(acc.min, item.price),
        max: Math.max(acc.max, item.price),
        inStock: acc.inStock + Number(item.inStock),
    }), initial);
    const isEmpty = result.count === 0;
    return {
        count: result.count,
        average: isEmpty ? null : result.total / result.count,
        min: isEmpty ? null : result.min,
        max: isEmpty ? null : result.max,
        inStock: result.inStock,
    };
}
export function countByCategory(items) {
    const zeros = Object.fromEntries(CATEGORIES.map((category) => [category, 0]));
    return items.reduce((counts, item) => ({
        ...counts,
        [item.category]: counts[item.category] + 1,
    }), zeros);
}
//# sourceMappingURL=collection.js.map