import { lookupItem } from './collection.js';
import { items } from './data.js';
import { renderNotFound } from './details.js';
import { requireElement } from './dom.js';
import { fillForm, formDataToItem } from './form-data.js';
import { setupValidation } from './form-validation.js';
import { toIsoDate } from './format.js';
import { renderPreview } from './preview.js';
import { ITEM_RULES } from './validators.js';
const container = requireElement('#edit-content');
const breadcrumb = requireElement('.breadcrumbs [aria-current="page"]');
const result = lookupItem(items, new URLSearchParams(window.location.search).get('id'));
function setupEditForm(item) {
    const form = requireElement('#item-form');
    const summary = requireElement('#item-form-summary');
    const preview = requireElement('#preview');
    const template = requireElement('#card-template');
    form.addEventListener('input', () => {
        preview.hidden = true;
    });
    setupValidation(form, {
        rules: ITEM_RULES,
        summary,
        dependencies: { category: ['sku'], image: ['imageAlt'] },
        getContext: () => ({
            items,
            currentId: item.id,
            today: toIsoDate(new Date()),
            category: form.elements.category.value || null,
            hasImage: true,
        }),
        onValid: (formData) => {
            renderPreview(preview, formDataToItem(formData, item), formData.get('image'), template);
        },
        onReset: (event) => {
            event.preventDefault();
            fillForm(form, item);
            preview.hidden = true;
        },
    });
    requireElement('h1').textContent = `Редагування: ${item.title}`;
    fillForm(form, item);
}
const title = result.status === 'found' ? `Редагування: ${result.item.title}` : 'Позицію не знайдено';
document.title = `${title} - SPRT`;
breadcrumb.textContent = title;
if (result.status === 'found') {
    setupEditForm(result.item);
}
else {
    renderNotFound(container, requireElement('#not-found-template'));
}
//# sourceMappingURL=admin-edit-page.js.map