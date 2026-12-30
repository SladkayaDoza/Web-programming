import { createCard } from './card.js';
import { requireElement } from './dom.js';
import type { Product } from './types/product.js';

export function renderPreview(
  container: HTMLElement,
  item: Product,
  file: File | null,
  template: HTMLTemplateElement,
): void {
  const cardItem = file === null ? item : { ...item, image: URL.createObjectURL(file) };
  requireElement('.catalog', HTMLUListElement, container).replaceChildren(createCard(cardItem, template));
  requireElement('pre', HTMLPreElement, container).textContent = JSON.stringify(item, null, 2);
  container.hidden = false;
  container.focus();
}
