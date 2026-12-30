import { showError, showItems, showLoading } from './catalog-view.js';
import type { CatalogView } from './catalog-view.js';
import type { ProductService } from './product-service.js';
import type { FilterState } from './types/filter-state.js';

export async function loadCatalog(
  service: ProductService,
  view: CatalogView,
  state: FilterState,
): Promise<void> {
  showLoading(view);
  try {
    const items = await service.searchItems(state.query);
    showItems(view, state, items);
  } catch (error) {
    showError(view);
    console.error(error);
  }
}
