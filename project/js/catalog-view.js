import { updateFavoritesCounter } from './actions.js';
import { renderCatalog, renderSkeletons } from './catalog.js';
import { calculateStats, countByCategory } from './collection.js';
import { describeEmptyResult } from './filters.js';
import { formatItemCount } from './format.js';
import { renderStats } from './stats.js';
function showItems(view, items, query) {
    renderCatalog(view.list, items, view.cardTemplate, query);
    renderStats(view.stats, calculateStats(items), countByCategory(items));
    updateFavoritesCounter(view.favorites, view.list);
}
export function renderCatalogState(view, state, filter) {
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
            const unreachable = state;
            throw new Error(`Невідомий стан ${String(unreachable)}`);
        }
    }
}
//# sourceMappingURL=catalog-view.js.map