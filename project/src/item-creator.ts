import { REQUEST_TIMEOUT_MS } from './config.js';
import { runFormAction } from './form-state.js';
import { buildPageUrl } from './format.js';
import { setupItemForm } from './item-form.js';
import type { Notice } from './notice.js';
import type { ProductService } from './product-service.js';
import type { NewProduct, Product } from './types/product.js';

export function setupItemCreator(
  service: ProductService,
  form: HTMLFormElement,
  status: HTMLElement,
  getItems: () => readonly Product[],
): void {
  async function createItem(item: NewProduct): Promise<string> {
    const { id } = await service.createItem(item, AbortSignal.timeout(REQUEST_TIMEOUT_MS));
    const notice: Notice = 'created';
    form.reset();
    window.location.assign(buildPageUrl('details.html', { id, notice }, window.location.href));
    return 'Позицію додано';
  }

  setupItemForm(form, {
    getItems,
    onSubmit: (item) => void runFormAction(form, status, 'Збереження...', () => createItem(item)),
  });
}
