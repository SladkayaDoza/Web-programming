import { createCard } from './card.js';
import type { Product } from './types/product.js';

export interface CatalogOptions {
  query: string;
  emptyState: HTMLLIElement;
}

export function createEmptyState(message: string): HTMLLIElement {
  const element = document.createElement('li');
  element.className = 'catalog__empty';
  element.textContent = message;
  return element;
}

export function createFilteredEmptyState(message: string, formId: string): HTMLLIElement {
  const text = document.createElement('p');
  text.textContent = message;
  const button = document.createElement('button');
  button.className = 'button button--secondary';
  button.type = 'reset';
  button.setAttribute('form', formId);
  button.textContent = 'Скинути фільтри';
  const element = createEmptyState('');
  element.append(text, button);
  return element;
}

export function renderCatalog(
  list: HTMLUListElement,
  items: readonly Product[],
  template: HTMLTemplateElement,
  { query, emptyState }: CatalogOptions,
): number {
  if (items.length === 0) {
    list.replaceChildren(emptyState);
    return 0;
  }
  list.replaceChildren(...items.map((item) => createCard(item, template, query)));
  return items.length;
}
