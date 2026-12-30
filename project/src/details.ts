import { createCard } from './card.js';
import type { DetailsData } from './details-loader.js';
import { requireElement } from './dom.js';
import { categoryLabel, formatDate, formatPrice } from './format.js';
import { showPicture } from './image.js';
import { setTransitionName } from './motion.js';
import type { Product, ProductVariant } from './types/product.js';
import type { Review } from './types/review.js';

const RELATED_LIMIT = 3;

export interface DetailsTemplates {
  details: HTMLTemplateElement;
  card: HTMLTemplateElement;
  notFound: HTMLTemplateElement;
  skeleton: HTMLTemplateElement;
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

function createReviewItem(review: Review): HTMLLIElement {
  const author = document.createElement('p');
  author.className = 'review__author';
  author.append(
    `${review.userName}, оцінка ${review.rating} з 5, `,
    createTimeElement(review.createdAt),
  );
  const comment = document.createElement('p');
  comment.className = 'review__comment';
  comment.textContent = review.comment;
  const element = document.createElement('li');
  element.className = 'review';
  element.append(author, comment);
  return element;
}

function describeReviews(reviews: readonly Review[] | null): string {
  if (reviews === null) {
    return 'Відгуки тимчасово недоступні';
  }
  return reviews.length === 0 ? 'Відгуків поки немає' : `Усього відгуків: ${reviews.length}`;
}

function fillReviews(content: ParentNode, reviews: readonly Review[] | null): void {
  requireElement('.reviews__status', HTMLParagraphElement, content).textContent =
    describeReviews(reviews);
  requireElement('.reviews__list', HTMLUListElement, content).append(
    ...(reviews ?? []).map(createReviewItem),
  );
}

function fillRelated(
  content: ParentNode,
  related: readonly Product[],
  template: HTMLTemplateElement,
): void {
  const cards = related
    .slice(0, RELATED_LIMIT)
    .map((item, index) => createCard(item, template, '', index));
  requireElement('#related', HTMLElement, content).hidden = cards.length === 0;
  requireElement('#related .catalog', HTMLUListElement, content).append(...cards);
}

export function renderDetails(
  container: HTMLElement,
  data: DetailsData,
  templates: DetailsTemplates,
): void {
  const { item, reviews, related } = data;
  const content = document.importNode(templates.details.content, true);
  requireElement('h1', HTMLHeadingElement, content).textContent = item.title;
  requireElement('.details__actions', HTMLParagraphElement, content).dataset.id = item.id;
  showPicture(requireElement('picture', HTMLPictureElement, content), item);
  setTransitionName(requireElement('.content__media', HTMLImageElement, content), item.id);

  requireElement('.specs', HTMLDListElement, content).append(
    ...createSpec('Артикул', item.sku),
    ...createSpec('Категорія', categoryLabel(item.category)),
    ...createSpec('Ціна', createDataElement(item.price)),
    ...createSpec('Дата додавання', createTimeElement(item.addedAt)),
    ...createSpec('Наявність', item.inStock ? 'Є в наявності' : 'Немає в наявності'),
  );
  requireElement('.details__description', HTMLParagraphElement, content).textContent =
    item.description;
  requireElement('tbody', HTMLTableSectionElement, content).append(
    ...item.variants.map(createVariantRow),
  );
  if (item.variants.length === 0) {
    requireElement('#variants', HTMLElement, content).remove();
    requireElement('li:has([href="#variants"])', HTMLLIElement, content).remove();
  }

  fillReviews(content, reviews);
  fillRelated(content, related, templates.card);

  container.replaceChildren(content);
}

export function renderTemplate(container: HTMLElement, template: HTMLTemplateElement): void {
  container.replaceChildren(document.importNode(template.content, true));
}
