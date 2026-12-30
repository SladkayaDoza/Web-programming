import { hasCards, renderCatalog, renderSkeletons } from './catalog.js';
import { buildCatalogUrl } from './catalog-query.js';
import { calculateStats, countByCategory } from './collection.js';
import { categoryLabel, formatItemCount } from './format.js';
import type { LoadState } from './load-state.js';
import { renderPagination } from './pagination-view.js';
import { renderStats } from './stats.js';
import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { FilterState } from './types/filter-state.js';
import type { Product } from './types/product.js';
import { updateListButtons } from './user-lists.js';
import type { UserLists } from './user-lists.js';

export interface CatalogView {
  list: HTMLUListElement;
  cardTemplate: HTMLTemplateElement;
  skeletonTemplate: HTMLTemplateElement;
  stats: HTMLDListElement;
  status: HTMLElement;
  empty: HTMLElement;
  emptyText: HTMLElement;
  error: HTMLElement;
  errorText: HTMLElement;
  retryButton: HTMLButtonElement;
  pagination: HTMLElement;
  lists: UserLists;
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

function describePage({ total, page, pages }: Page<unknown>): string {
  const count = `Знайдено ${formatItemCount(total)}`;
  return pages === 1 ? count : `${count}, сторінка ${page} з ${pages}`;
}

function showItems(view: CatalogView, items: readonly Product[], query: string): void {
  renderCatalog(view.list, items, view.cardTemplate, query);
  renderStats(view.stats, calculateStats(items), countByCategory(items));
  updateListButtons(view.list, view.lists);
}

export function renderCatalogState(
  view: CatalogView,
  state: LoadState<Page<Product>>,
  query: CatalogQuery,
): void {
  view.list.setAttribute('aria-busy', String(state.status === 'loading'));
  view.empty.hidden = state.status !== 'empty';
  view.error.hidden = state.status !== 'error';
  view.pagination.hidden = state.status === 'empty' || state.status === 'error';

  switch (state.status) {
    case 'loading':
      if (!hasCards(view.list)) {
        renderSkeletons(view.list, view.skeletonTemplate);
      }
      view.status.textContent = 'Завантаження...';
      break;
    case 'success':
      showItems(view, state.data.data, query.query);
      renderPagination(view.pagination, state.data, (page) =>
        buildCatalogUrl({ ...query, page }, window.location.href),
      );
      view.status.textContent = describePage(state.data);
      break;
    case 'empty':
      showItems(view, [], query.query);
      view.emptyText.textContent = describeEmptyResult(query);
      view.status.textContent = 'Знайдено 0 товарів';
      break;
    case 'error':
      showItems(view, [], query.query);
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
