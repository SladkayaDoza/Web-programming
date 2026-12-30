import { updateFavoritesCounter } from './actions.js';
import { createEmptyState, createFilteredEmptyState, renderCatalog } from './catalog.js';
import { applyFilters, calculateStats, countByCategory } from './collection.js';
import { describeEmptyResult } from './filters.js';
import { formatItemCount } from './format.js';
import { renderStats } from './stats.js';
import type { FilterState } from './types/filter-state.js';
import type { Product } from './types/product.js';

export interface CatalogView {
  form: HTMLFormElement;
  list: HTMLUListElement;
  template: HTMLTemplateElement;
  stats: HTMLDListElement;
  status: HTMLElement;
  favorites: HTMLElement;
}

export function showLoading({ list, status }: CatalogView): void {
  list.setAttribute('aria-busy', 'true');
  status.textContent = 'Завантаження...';
}

export function showItems(view: CatalogView, state: FilterState, items: readonly Product[]): void {
  const visibleItems = applyFilters(items, state);
  const emptyState = createFilteredEmptyState(describeEmptyResult(state), view.form.id);
  const count = renderCatalog(view.list, visibleItems, view.template, { query: state.query, emptyState });
  renderStats(view.stats, calculateStats(visibleItems), countByCategory(visibleItems));
  updateFavoritesCounter(view.favorites, view.list);
  view.status.textContent = `Знайдено ${formatItemCount(count)}`;
  view.list.removeAttribute('aria-busy');
}

export function showError(view: CatalogView): void {
  view.list.replaceChildren(createEmptyState('Спробуйте оновити сторінку трохи пізніше'));
  renderStats(view.stats, calculateStats([]), countByCategory([]));
  updateFavoritesCounter(view.favorites, view.list);
  view.status.textContent = 'Не вдалося завантажити каталог';
  view.list.removeAttribute('aria-busy');
}
