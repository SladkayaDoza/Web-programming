import { replaceQuery } from './catalog-history.js';
import { renderCatalogState } from './catalog-view.js';
import { REQUEST_TIMEOUT_MS } from './config.js';
import { withTimeout } from './latest-request.js';
import { describeError, toPageState } from './load-state.js';
import { READ_RETRY, retry } from './retry.js';
export async function loadCatalog(service, view, query, signal) {
    renderCatalogState(view, { status: 'loading' }, query);
    try {
        const page = await retry(() => service.getPage(query, withTimeout(signal, REQUEST_TIMEOUT_MS)), { ...READ_RETRY, signal });
        renderCatalogState(view, toPageState(page), query);
        if (page.page !== query.page) {
            replaceQuery({ ...query, page: page.page });
        }
    }
    catch (error) {
        if (signal.aborted) {
            return;
        }
        renderCatalogState(view, { status: 'error', ...describeError(error) }, query);
        console.error(error);
    }
}
//# sourceMappingURL=catalog-loader.js.map