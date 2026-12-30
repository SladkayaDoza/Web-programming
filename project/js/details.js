import { buildSrcset, categoryLabel, formatDate, formatPrice } from './format.js';

export function findById(items, id) {
  return items.find((item) => item.id === id);
}

function createDataElement(value) {
  const element = document.createElement('data');
  element.value = value;
  element.textContent = formatPrice(value);
  return element;
}

function createTimeElement(isoDate) {
  const element = document.createElement('time');
  element.dateTime = isoDate;
  element.textContent = formatDate(isoDate);
  return element;
}

function createSpec(name, value) {
  const term = document.createElement('dt');
  term.className = 'specs__name';
  term.textContent = name;
  const description = document.createElement('dd');
  description.className = 'specs__value';
  description.append(value);
  return [term, description];
}

function createVariantRow(variant) {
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

export function renderDetails(container, item, template) {
  const content = template.content.cloneNode(true);
  content.querySelector('h1').textContent = item.title;

  const image = content.querySelector('.content__media');
  for (const source of content.querySelectorAll('source')) {
    source.srcset = item.image.replace('.jpg', source.dataset.extension);
  }
  image.srcset = buildSrcset(item.image);
  image.src = item.image;
  image.alt = item.imageAlt;

  content.querySelector('.specs').append(
    ...createSpec('Артикул', item.sku),
    ...createSpec('Категорія', categoryLabel(item.category)),
    ...createSpec('Ціна', createDataElement(item.price)),
    ...createSpec('Дата додавання', createTimeElement(item.addedAt)),
    ...createSpec('Наявність', item.inStock ? 'Є в наявності' : 'Немає в наявності'),
  );
  content.querySelector('.details__description').textContent = item.description;
  content.querySelector('tbody').append(...item.variants.map(createVariantRow));

  container.replaceChildren(content);
}

export function renderNotFound(container, template) {
  container.replaceChildren(template.content.cloneNode(true));
}
