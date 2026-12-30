import { showError, showItems, showLoading } from './catalog-view.js';
import type { CatalogView } from './catalog-view.js';
import { isAbortError } from './errors.js';
import { REQUEST_TIMEOUT_MS, withTimeout } from './latest-request.js';
import type { ProductService } from './product-service.js';
import type { FilterState } from './types/filter-state.js';

export async function loadCatalog(
  service: ProductService,
  view: CatalogView,
  state: FilterState,
  signal: AbortSignal,
): Promise<void> {
  showLoading(view);
  try {
    const items = await service.searchItems(state.query, withTimeout(signal, REQUEST_TIMEOUT_MS));
    showItems(view, state, items);
  } catch (error) {
    if (isAbortError(error) && signal.aborted) {
      return;
    }
    showError(view);
    console.error(error);
  }
}
