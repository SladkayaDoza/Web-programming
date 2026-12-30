import { buildPageUrl, categoryLabel, formatPrice } from './format.js';
import { setSafeHref } from './safe-url.js';
import type { Product } from './types/product.js';

export function createCell(content: string | HTMLElement): HTMLTableCellElement {
  const cell = document.createElement('td');
  cell.append(content);
  return cell;
}

function createEditLink(item: Product): HTMLDivElement {
  const link = document.createElement('a');
  link.className = 'table__link';
  link.textContent = `Редагувати: ${item.title}`;
  const actions = document.createElement('div');
  actions.className = 'table__actions';
  actions.append(link);
  setSafeHref(link, buildPageUrl('admin-edit.html', { id: item.id }, document.baseURI));
  return actions;
}

function createItemRow(item: Product): HTMLTableRowElement {
  const name = document.createElement('th');
  name.scope = 'row';
  name.textContent = item.title;

  const price = createCell(formatPrice(item.price));
  price.className = 'table__number';

  const row = document.createElement('tr');
  row.append(
    name,
    createCell(categoryLabel(item.category)),
    price,
    createCell(item.inStock ? 'Є в наявності' : 'Немає в наявності'),
    createCell(createEditLink(item)),
  );
  return row;
}

export function renderItemsTable(
  tableBody: HTMLTableSectionElement,
  items: readonly Product[],
): void {
  tableBody.replaceChildren(...items.map(createItemRow));
}
