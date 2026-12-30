import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import { requireElement } from './dom.js';
import { setupItemCreator } from './item-creator.js';
import { loadItems } from './items-loader.js';
import type { ItemsView } from './items-loader.js';
import { readMockOptions } from './mock-service.js';
import { setupSiteHeader } from './site-header.js';
import type { Product } from './types/product.js';

const pageUrl = new URL(window.location.href);
const service = createService(readDataSource(pageUrl), readMockOptions(pageUrl.search));
const view: ItemsView = {
  section: requireElement('#items', HTMLElement),
  body: requireElement('#items-table-body', HTMLTableSectionElement),
  status: requireElement('#items-status', HTMLParagraphElement),
  error: requireElement('#items-error', HTMLDivElement),
  errorText: requireElement('#items-error-text', HTMLParagraphElement),
  retryButton: requireElement('#items-retry', HTMLButtonElement),
};
let items: readonly Product[] = [];

async function showItems(): Promise<void> {
  items = await loadItems(service, view);
}

setupSiteHeader();
setupItemCreator(
  service,
  requireElement('#item-form', HTMLFormElement),
  requireElement('#item-form-status', HTMLParagraphElement),
  () => items,
);
view.retryButton.addEventListener('click', () => void showItems());
void showItems();
