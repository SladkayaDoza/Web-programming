import { NO_PHOTO } from './card.js';
import type { LookupResult } from './collection.js';
import { requireElement } from './dom.js';
import { buildSrcset, categoryLabel, formatDate, formatPrice } from './format.js';
import type { Product, ProductVariant } from './types/product.js';

export interface DetailsTemplates {
  found: HTMLTemplateElement;
  notFound: HTMLTemplateElement;
}

function createDataElement(value: number): HTMLDataElement {
  const element = document.createElement('data');
  element.value = String(value);
  element.textContent = formatPrice(value);
  return element;
}

function createTimeElement(isoDate: string): HTMLTimeElement {
  const element = document.createElement('time');
  element.dateTime = isoDate;
  element.textContent = formatDate(isoDate);
  return element;
}

function createSpec(name: string, value: string | HTMLElement): HTMLElement[] {
  const term = document.createElement('dt');
  term.className = 'specs__name';
  term.textContent = name;
  const description = document.createElement('dd');
  description.className = 'specs__value';
  description.append(value);
  return [term, description];
}

function createVariantRow(variant: ProductVariant): HTMLTableRowElement {
  const row = document.createElement('tr');
  const name = document.createElement('th');
  name.scope = 'row';
  name.textContent = variant.name;
  const feature = document.createElement('td');
  feature.textContent = variant.feature;
  const price = document.createElement('td');
  price.className = 'table__number';
  price.append(createDataElement(variant.price));
  row.append(name, feature, price);
  return row;
}

function renderDetails(container: HTMLElement, item: Product, template: HTMLTemplateElement): void {
  const content = document.importNode(template.content, true);
  requireElement('h1', HTMLHeadingElement, content).textContent = item.title;

  const imagePath = item.image ?? NO_PHOTO;
  for (const source of content.querySelectorAll('source')) {
    source.srcset = imagePath.replace('.jpg', source.dataset.extension ?? '.jpg');
  }
  const image = requireElement('.content__media', HTMLImageElement, content);
  image.srcset = buildSrcset(imagePath);
  image.src = imagePath;
  image.alt = item.imageAlt ?? 'Фото товару ще не додано';

  requireElement('.specs', HTMLDListElement, content).append(
    ...createSpec('Артикул', item.sku),
    ...createSpec('Категорія', categoryLabel(item.category)),
    ...createSpec('Ціна', createDataElement(item.price)),
    ...createSpec('Дата додавання', createTimeElement(item.addedAt)),
    ...createSpec('Наявність', item.inStock ? 'Є в наявності' : 'Немає в наявності'),
  );
  requireElement('.details__description', HTMLParagraphElement, content).textContent = item.description;
  requireElement('tbody', HTMLTableSectionElement, content).append(...item.variants.map(createVariantRow));

  container.replaceChildren(content);
}

export function renderNotFound(container: HTMLElement, template: HTMLTemplateElement): void {
  container.replaceChildren(document.importNode(template.content, true));
}

export function renderLookupResult(
  container: HTMLElement,
  result: LookupResult,
  templates: DetailsTemplates,
): void {
  switch (result.status) {
    case 'found':
      renderDetails(container, result.item, templates.found);
      break;
    case 'not-found':
      renderNotFound(container, templates.notFound);
      break;
  }
}
