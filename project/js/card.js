import { buildDetailsUrl, buildSrcset, categoryLabel, formatDate, formatPrice } from './format.js';
import { createHighlightedText } from './highlight.js';

const NO_PHOTO = 'images/no-photo-800.jpg';

export function createCard(item, template, query = '') {
  const fragment = template.content.cloneNode(true);
  const card = fragment.querySelector('.card');
  const detailsUrl = buildDetailsUrl(item.id, template.baseURI);
  const descriptionId = `description-${item.id}`;

  card.id = item.id;
  card.dataset.id = item.id;

  const link = card.querySelector('.card__link');
  link.replaceChildren(...createHighlightedText(item.title, query));
  link.href = detailsUrl;

  const image = card.querySelector('.card__image');
  const imagePath = item.image ?? NO_PHOTO;
  image.srcset = buildSrcset(imagePath);
  image.src = imagePath;
  image.alt = item.imageAlt ?? 'Фото товару ще не додано';

  const description = card.querySelector('.card__description');
  description.id = descriptionId;
  description.textContent = item.description;
  card.querySelector('[data-action="toggle-description"]')?.setAttribute('aria-controls', descriptionId);

  const category = card.querySelector('.card__category');
  category.dataset.category = item.category;
  category.textContent = categoryLabel(item.category);

  const stock = card.querySelector('.card__stock');
  stock.dataset.inStock = item.inStock;
  stock.textContent = item.inStock ? 'Є в наявності' : 'Немає в наявності';

  const date = card.querySelector('time');
  date.dateTime = item.addedAt;
  date.textContent = formatDate(item.addedAt);

  const price = card.querySelector('.card__value');
  price.value = item.price;
  price.textContent = formatPrice(item.price);

  const more = card.querySelector('.card__more');
  more.href = detailsUrl;
  more.setAttribute('aria-label', `Докладніше: ${item.title}`);

  return fragment.firstElementChild;
}
