import { requireElement } from './dom.js';
import { buildDetailsUrl, categoryLabel, formatDate, formatPrice } from './format.js';
import { createHighlightedText } from './highlight.js';
import { showCardImage } from './image.js';
import { getStaggerIndex, setTransitionName } from './motion.js';
import { setSafeHref } from './safe-url.js';
import type { Product } from './types/product.js';

const FIRST_CARDS = 3;

export function createCard(
  item: Product,
  template: HTMLTemplateElement,
  query = '',
  index = FIRST_CARDS,
): HTMLLIElement {
  const fragment = document.importNode(template.content, true);
  const listItem = requireElement('.catalog__item', HTMLLIElement, fragment);
  const card = requireElement('.card', HTMLElement, listItem);
  const detailsUrl = buildDetailsUrl(item.id, template.baseURI);
  const descriptionId = `description-${item.id}`;

  listItem.style.setProperty('--index', String(getStaggerIndex(index)));
  card.id = item.id;
  card.dataset.id = item.id;

  const link = requireElement('.card__link', HTMLAnchorElement, card);
  link.replaceChildren(...createHighlightedText(item.title, query));
  link.id = `title-${item.id}`;
  for (const button of card.querySelectorAll('button')) {
    button.id = `${button.dataset.action ?? 'button'}-${item.id}`;
    button.setAttribute('aria-labelledby', `${button.id} ${link.id}`);
  }
  setSafeHref(link, detailsUrl);

  const image = requireElement('.card__image', HTMLImageElement, card);
  showCardImage(image, item, index < FIRST_CARDS);
  setTransitionName(image, item.id);

  const description = requireElement('.card__description', HTMLParagraphElement, card);
  description.id = descriptionId;
  description.textContent = item.description;
  card
    .querySelector('[data-action="toggle-description"]')
    ?.setAttribute('aria-controls', descriptionId);

  const category = requireElement('.card__category', HTMLParagraphElement, card);
  category.dataset.category = item.category;
  category.textContent = categoryLabel(item.category);

  const stock = requireElement('.card__stock', HTMLParagraphElement, card);
  stock.dataset.inStock = String(item.inStock);
  stock.textContent = item.inStock ? 'Є в наявності' : 'Немає в наявності';

  const date = requireElement('time', HTMLTimeElement, card);
  date.dateTime = item.addedAt;
  date.textContent = formatDate(item.addedAt);

  const price = requireElement('.card__value', HTMLDataElement, card);
  price.value = String(item.price);
  price.textContent = formatPrice(item.price);

  const more = requireElement('.card__more', HTMLAnchorElement, card);
  more.setAttribute('aria-label', `Докладніше: ${item.title}`);
  setSafeHref(more, detailsUrl);

  return listItem;
}
