import { renderCatalogState } from './catalog-view.js';
import { applyFilters } from './collection.js';
import { REQUEST_TIMEOUT_MS } from './config.js';
import { withTimeout } from './latest-request.js';
import { describeError, toListState } from './load-state.js';
import { READ_RETRY, retry } from './retry.js';
export async function loadCatalog(service, view, filter, signal) {
    renderCatalogState(view, { status: 'loading' }, filter);
    try {
        const items = await retry(() => service.searchItems(filter.query, withTimeout(signal, REQUEST_TIMEOUT_MS)), { ...READ_RETRY, signal });
        renderCatalogState(view, toListState(applyFilters(items, filter)), filter);
    }
    catch (error) {
        if (signal.aborted) {
            return;
        }
        renderCatalogState(view, { status: 'error', ...describeError(error) }, filter);
        console.error(error);
    }
}
//# sourceMappingURL=catalog-loader.js.map