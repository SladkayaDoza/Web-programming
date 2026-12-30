import { replaceQuery } from './catalog-history.js';
import { renderCatalogState } from './catalog-view.js';
import type { CatalogView } from './catalog-view.js';
import { hasCards, renderSkeletons } from './catalog.js';
import { REQUEST_TIMEOUT_MS } from './config.js';
import { withTimeout } from './latest-request.js';
import { describeError, toPageState } from './load-state.js';
import { updateWithTransition } from './motion.js';
import type { ProductService } from './product-service.js';
import { READ_RETRY, retry } from './retry.js';
import type { CatalogQuery } from './types/catalog-query.js';

const SKELETON_DELAY_MS = 1500;

export async function loadCatalog(
  service: ProductService,
  view: CatalogView,
  query: CatalogQuery,
  signal: AbortSignal,
): Promise<void> {
  renderCatalogState(view, { status: 'loading' }, query);
  const timerId = setTimeout(() => {
    if (hasCards(view.list)) {
      renderSkeletons(view.list, view.skeletonTemplate);
    }
  }, SKELETON_DELAY_MS);
  try {
    const page = await retry(
      () => service.getPage(query, withTimeout(signal, REQUEST_TIMEOUT_MS)),
      { ...READ_RETRY, signal },
    );
    clearTimeout(timerId);
    const render = (): void => {
      if (!signal.aborted) {
        renderCatalogState(view, toPageState(page), query);
      }
    };
    if (hasCards(view.list)) {
      await updateWithTransition(render);
    } else {
      render();
    }
    if (!signal.aborted && page.page !== query.page) {
      replaceQuery({ ...query, page: page.page });
    }
  } catch (error) {
    clearTimeout(timerId);
    if (signal.aborted) {
      return;
    }
    renderCatalogState(view, { status: 'error', ...describeError(error) }, query);
    console.error(error);
  }
}
