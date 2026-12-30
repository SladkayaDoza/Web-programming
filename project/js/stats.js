import { categoryLabel, formatPrice, formatRoundedPrice } from './format.js';
function formatOrDash(value, format) {
    return value === null ? '-' : format(value);
}
function formatCategories(counts) {
    return Object.entries(counts)
        .map(([category, count]) => `${categoryLabel(category)}: ${count}`)
        .join(', ');
}
export function renderStats(container, stats, counts) {
    const values = {
        count: String(stats.count),
        average: formatOrDash(stats.average, formatRoundedPrice),
        min: formatOrDash(stats.min, formatPrice),
        max: formatOrDash(stats.max, formatPrice),
        inStock: String(stats.inStock),
        categories: formatCategories(counts),
    };
    for (const element of container.querySelectorAll('[data-stat]')) {
        element.textContent = values[element.dataset.stat];
    }
}
//# sourceMappingURL=stats.js.map