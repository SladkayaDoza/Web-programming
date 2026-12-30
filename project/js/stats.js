import { requireElement } from './dom.js';
import { categoryLabel, formatPrice, formatRoundedPrice } from './format.js';
import { CATEGORIES } from './types/product.js';
function formatOrDash(value, format) {
    return value === null ? '-' : format(value);
}
function formatCategories(counts) {
    return CATEGORIES.map((category) => `${categoryLabel(category)}: ${counts[category]}`).join(', ');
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
    for (const [name, value] of Object.entries(values)) {
        requireElement(`[data-stat="${name}"]`, HTMLElement, container).textContent = value;
    }
}
//# sourceMappingURL=stats.js.map