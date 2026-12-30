import { lookupItem } from './collection.js';
import { items } from './data.js';
import { renderNotFound } from './details.js';
import { requireElement } from './dom.js';
import { fillForm } from './form-data.js';
import { setupItemForm } from './item-form.js';
function setupEditForm(item) {
    const form = requireElement('#item-form', HTMLFormElement);
    setupItemForm(form, {
        current: item,
        createId: () => item.id,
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
}
else {
    renderNotFound(requireElement('#edit-content', HTMLDivElement), requireElement('#not-found-template', HTMLTemplateElement));
}
//# sourceMappingURL=admin-edit-page.js.map