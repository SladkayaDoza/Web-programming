import { createCell } from './admin-table.js';
import { REQUEST_TIMEOUT_MS } from './config.js';
import { NotFoundError } from './errors.js';
import { buildDetailsUrl, categoryLabel, formatPrice } from './format.js';
import type { ProductService } from './product-service.js';
import { setSafeHref } from './safe-url.js';
import type { StoredSet } from './stored-set.js';
import type { Product } from './types/product.js';

export interface CompareView {
  section: HTMLElement;
  title: HTMLElement;
  status: HTMLElement;
  body: HTMLTableSectionElement;
}

function createCompareRow(item: Product): HTMLTableRowElement {
  const link = document.createElement('a');
  link.className = 'table__link';
  link.textContent = item.title;
  const name = document.createElement('th');
  name.scope = 'row';
  name.append(link);
  setSafeHref(link, buildDetailsUrl(item.id, document.baseURI));
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button button--secondary button--small';
  button.dataset.action = 'remove';
  button.textContent = 'Прибрати';
  button.setAttribute('aria-label', `Прибрати з порівняння: ${item.title}`);
  const price = createCell(formatPrice(item.price));
  price.className = 'table__number';

  const row = document.createElement('tr');
  row.dataset.id = item.id;
  row.append(
    name,
    createCell(categoryLabel(item.category)),
    price,
    createCell(item.inStock ? 'Є в наявності' : 'Немає в наявності'),
    createCell(button),
  );
  return row;
}

export function renderCompare(view: CompareView, items: readonly Product[]): void {
  const hadFocus = view.body.contains(document.activeElement);
  view.section.hidden = items.length === 0;
  view.body.replaceChildren(...items.map(createCompareRow));
  if (hadFocus) {
    view.title.focus();
  }
}

export async function showCompare(
  service: ProductService,
  view: CompareView,
  compare: StoredSet,
): Promise<void> {
  const ids = compare.getIds();
  const signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  const requests = Array.from(ids, async (id) => {
    try {
      return await service.getItem(id, signal);
    } catch (error) {
      if (error instanceof NotFoundError) {
        compare.toggle(id);
      }
      return null;
    }
  });
  const items = (await Promise.all(requests)).filter((item) => item !== null);
  if (compare.getIds() !== ids) {
    return;
  }
  renderCompare(view, items);
  view.status.textContent = items.length === ids.size ? '' : 'Не вдалося завантажити всі товари';
}
