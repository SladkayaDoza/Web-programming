import { lookupItem } from './collection.js';
import { items } from './data.js';
import { renderTemplate } from './details.js';
import { requireElement } from './dom.js';
import { fillForm } from './form-data.js';
import { setupItemForm } from './item-form.js';
import { renderPreview } from './preview.js';
import type { Product } from './types/product.js';

function setupEditForm(item: Product): void {
  const form = requireElement('#item-form', HTMLFormElement);
  setupItemForm(form, {
    getItems: () => items,
    getCurrent: () => item,
    onSubmit: (edited) => {
      renderPreview(
        requireElement('#preview', HTMLElement),
        { id: item.id, ...edited },
        null,
        requireElement('#card-template', HTMLTemplateElement),
      );
    },
    onReset: (event) => {
      event.preventDefault();
      fillForm(form, item);
    },
  });
  requireElement('h1', HTMLHeadingElement).textContent = `Редагування: ${item.title}`;
  fillForm(form, item);
}

const id = new URLSearchParams(window.location.search).get('id');
const result = lookupItem(items, id);
const title = result.status === 'found' ? `Редагування: ${result.item.title}` : 'Позицію не знайдено';

document.title = `${title} - SPRT`;
requireElement('.breadcrumbs [aria-current="page"]', HTMLLIElement).textContent = title;

if (result.status === 'found') {
  setupEditForm(result.item);
} else {
  renderTemplate(
    requireElement('#edit-content', HTMLDivElement),
    requireElement('#not-found-template', HTMLTemplateElement),
  );
}
