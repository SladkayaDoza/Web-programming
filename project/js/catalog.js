import { createCard } from './card.js';

export function createEmptyState(message) {
  const element = document.createElement('li');
  element.className = 'catalog__empty';
  element.textContent = message;
  return element;
}

export function renderCatalog(list, items, template) {
  if (items.length === 0) {
    list.replaceChildren(createEmptyState('Товарів поки немає'));
    return 0;
  }
  list.replaceChildren(...items.map((item) => createCard(item, template)));
  return items.length;
}
