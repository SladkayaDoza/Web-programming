import { updateFavoritesCounter } from './actions.js';
import { hasCards, renderCatalog, renderSkeletons } from './catalog.js';
import { buildCatalogUrl } from './catalog-query.js';
import { calculateStats, countByCategory } from './collection.js';
import { categoryLabel, formatItemCount } from './format.js';
import { renderPagination } from './pagination-view.js';
import { renderStats } from './stats.js';
export function describeEmptyResult(state) {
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
function describePage({ total, page, pages }) {
    const count = `Знайдено ${formatItemCount(total)}`;
    return pages === 1 ? count : `${count}, сторінка ${page} з ${pages}`;
}
function showItems(view, items, query) {
    renderCatalog(view.list, items, view.cardTemplate, query);
    renderStats(view.stats, calculateStats(items), countByCategory(items));
    updateFavoritesCounter(view.favorites, view.list);
}
export function renderCatalogState(view, state, query) {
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
            renderPagination(view.pagination, state.data, (page) => buildCatalogUrl({ ...query, page }, window.location.href));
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
            const unreachable = state;
            throw new Error(`Невідомий стан ${String(unreachable)}`);
        }
    }
}
//# sourceMappingURL=catalog-view.js.map