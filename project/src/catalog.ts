import { createCard } from './card.js';
import type { Product } from './types/product.js';

const SKELETON_COUNT = 6;

export function renderCatalog(
  list: HTMLUListElement,
  items: readonly Product[],
  template: HTMLTemplateElement,
  query: string,
): void {
  const current = new Map(
    Array.from(list.children, (element) => [element.querySelector('.card')?.id, element]),
  );
  list.replaceChildren(
    ...items.map((item, index) => {
      const card = createCard(item, template, query, index);
      const kept = current.get(item.id);
      if (kept === undefined) {
        return card;
      }
      kept.classList.add('catalog__item--kept');
      kept.replaceChildren(...card.children);
      return kept;
    }),
  );
}

export function hasCards(list: HTMLUListElement): boolean {
  return list.querySelector('.card__link') !== null;
}

export function renderSkeletons(list: HTMLUListElement, template: HTMLTemplateElement): void {
  const skeletons = Array.from({ length: SKELETON_COUNT }, () =>
    document.importNode(template.content, true),
  );
  list.replaceChildren(...skeletons);
}
