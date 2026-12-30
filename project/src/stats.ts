import type { CatalogStats } from './collection.js';
import { requireElement } from './dom.js';
import { categoryLabel, formatPrice, formatRoundedPrice } from './format.js';
import { CATEGORIES } from './types/product.js';
import type { Category } from './types/product.js';

function formatOrDash(value: number | null, format: (value: number) => string): string {
  return value === null ? '-' : format(value);
}

function formatCategories(counts: Record<Category, number>): string {
  return CATEGORIES.map((category) => `${categoryLabel(category)}: ${counts[category]}`).join(', ');
}

export function renderStats(
  container: HTMLDListElement,
  stats: CatalogStats,
  counts: Record<Category, number>,
): void {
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
