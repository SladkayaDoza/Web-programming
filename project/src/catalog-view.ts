import { updateFavoritesCounter } from './actions.js';
import { renderCatalog, renderSkeletons } from './catalog.js';
import { calculateStats, countByCategory } from './collection.js';
import { describeEmptyResult } from './filters.js';
import { formatItemCount } from './format.js';
import type { LoadState } from './load-state.js';
import { renderStats } from './stats.js';
import type { FilterState } from './types/filter-state.js';
import type { Product } from './types/product.js';

export interface CatalogView {
  list: HTMLUListElement;
  cardTemplate: HTMLTemplateElement;
  skeletonTemplate: HTMLTemplateElement;
  stats: HTMLDListElement;
  status: HTMLElement;
  favorites: HTMLElement;
  empty: HTMLElement;
  emptyText: HTMLElement;
  error: HTMLElement;
  errorText: HTMLElement;
  retryButton: HTMLButtonElement;
}

function showItems(view: CatalogView, items: readonly Product[], query: string): void {
  renderCatalog(view.list, items, view.cardTemplate, query);
  renderStats(view.stats, calculateStats(items), countByCategory(items));
  updateFavoritesCounter(view.favorites, view.list);
}

export function renderCatalogState(
  view: CatalogView,
  state: LoadState<readonly Product[]>,
  filter: FilterState,
): void {
  view.list.setAttribute('aria-busy', String(state.status === 'loading'));
  view.empty.hidden = state.status !== 'empty';
  view.error.hidden = state.status !== 'error';

  switch (state.status) {
    case 'loading':
      renderSkeletons(view.list, view.skeletonTemplate);
      view.status.textContent = 'Завантаження...';
      break;
    case 'success':
      showItems(view, state.data, filter.query);
      view.status.textContent = `Знайдено ${formatItemCount(state.data.length)}`;
      break;
    case 'empty':
      showItems(view, [], filter.query);
      view.emptyText.textContent = describeEmptyResult(filter);
      view.status.textContent = 'Знайдено 0 товарів';
      break;
    case 'error':
      showItems(view, [], filter.query);
      view.errorText.textContent = state.message;
      view.retryButton.hidden = !state.canRetry;
      view.status.textContent = '';
      break;
    default: {
      const unreachable: never = state;
      throw new Error(`Невідомий стан ${String(unreachable)}`);
    }
  }
}
