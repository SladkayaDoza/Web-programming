import { renderItemsTable } from './admin-table.js';
import { items } from './data.js';
import { requireElement } from './dom.js';
import { formDataToItem } from './form-data.js';
import { setupValidation } from './form-validation.js';
import { toIsoDate } from './format.js';
import { renderPreview } from './preview.js';
import { ITEM_RULES } from './validators.js';
const form = requireElement('#item-form', HTMLFormElement);
const summary = requireElement('#item-form-summary', HTMLDivElement);
const preview = requireElement('#preview', HTMLElement);
const template = requireElement('#card-template', HTMLTemplateElement);
form.addEventListener('input', () => {
    preview.hidden = true;
});
setupValidation(form, {
    rules: ITEM_RULES,
    summary,
    dependencies: { category: ['sku'], image: ['imageAlt'] },
    getContext: () => ({
        items,
        currentId: null,
        today: toIsoDate(new Date()),
        category: form.elements.category.value || null,
        hasImage: form.elements.image.value !== '',
    }),
    onValid: (formData) => {
        const item = formDataToItem(formData, { id: crypto.randomUUID(), image: null, variants: [] });
        renderPreview(preview, item, formData.get('image'), template);
    },
    onReset: () => {
        preview.hidden = true;
    },
});
renderItemsTable(requireElement('#items-table-body', HTMLTableSectionElement), items);
//# sourceMappingURL=admin-page.js.map