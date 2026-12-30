import { createCard } from './card.js';
import type { Product } from './types/product.js';

const SKELETON_COUNT = 6;

export function renderCatalog(
  list: HTMLUListElement,
  items: readonly Product[],
  template: HTMLTemplateElement,
  query: string,
): void {
  list.replaceChildren(...items.map((item, index) => createCard(item, template, query, index)));
}

export function renderSkeletons(list: HTMLUListElement, template: HTMLTemplateElement): void {
  const skeletons = Array.from({ length: SKELETON_COUNT }, () => document.importNode(template.content, true));
  list.replaceChildren(...skeletons);
}
