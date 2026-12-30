import { renderItemsTable } from './admin-table.js';
import { REQUEST_TIMEOUT_MS } from './config.js';
import { formatItemCount } from './format.js';
import { describeError } from './load-state.js';
import type { ProductService } from './product-service.js';
import { READ_RETRY, retry } from './retry.js';
import type { Product } from './types/product.js';

export interface ItemsView {
  section: HTMLElement;
  body: HTMLTableSectionElement;
  status: HTMLElement;
  error: HTMLElement;
  errorText: HTMLElement;
  retryButton: HTMLButtonElement;
}

export async function loadItems(
  service: ProductService,
  view: ItemsView,
): Promise<readonly Product[]> {
  view.status.textContent = 'Завантаження...';
  view.error.hidden = true;
  try {
    const items = await retry(
      () => service.getItems(AbortSignal.timeout(REQUEST_TIMEOUT_MS)),
      READ_RETRY,
    );
    renderItemsTable(view.body, items);
    view.status.textContent = `Усього ${formatItemCount(items.length)}`;
    return items;
  } catch (error) {
    const { message, canRetry } = describeError(error);
    view.status.textContent = '';
    view.errorText.textContent = message;
    view.retryButton.hidden = !canRetry;
    view.error.hidden = false;
    console.error(error);
    return [];
  } finally {
    view.section.setAttribute('aria-busy', 'false');
  }
}
