import { NO_PHOTO } from './card.js';
import { requireElement } from './dom.js';
import { buildSrcset, categoryLabel, formatDate, formatPrice } from './format.js';
function createDataElement(value) {
    const element = document.createElement('data');
    element.value = String(value);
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
function renderDetails(container, item, template) {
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
    requireElement('.specs', HTMLDListElement, content).append(...createSpec('Артикул', item.sku), ...createSpec('Категорія', categoryLabel(item.category)), ...createSpec('Ціна', createDataElement(item.price)), ...createSpec('Дата додавання', createTimeElement(item.addedAt)), ...createSpec('Наявність', item.inStock ? 'Є в наявності' : 'Немає в наявності'));
    requireElement('.details__description', HTMLParagraphElement, content).textContent = item.description;
    requireElement('tbody', HTMLTableSectionElement, content).append(...item.variants.map(createVariantRow));
    container.replaceChildren(content);
}
export function renderNotFound(container, template) {
    container.replaceChildren(document.importNode(template.content, true));
}
export function renderLookupResult(container, result, templates) {
    switch (result.status) {
        case 'found':
            renderDetails(container, result.item, templates.found);
            break;
        case 'not-found':
            renderNotFound(container, templates.notFound);
            break;
    }
}
//# sourceMappingURL=details.js.map