import { showError, showItems, showLoading } from './catalog-view.js';
import { isAbortError } from './errors.js';
import { REQUEST_TIMEOUT_MS, withTimeout } from './latest-request.js';
export async function loadCatalog(service, view, state, signal) {
    showLoading(view);
    try {
        const items = await service.searchItems(state.query, withTimeout(signal, REQUEST_TIMEOUT_MS));
        showItems(view, state, items);
    }
    catch (error) {
        if (isAbortError(error) && signal.aborted) {
            return;
        }
        showError(view);
        console.error(error);
    }
}
//# sourceMappingURL=catalog-loader.js.map