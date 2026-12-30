import { readCatalogQuery } from './catalog-query.js';
import { requireElement } from './dom.js';
import { setFieldValue } from './form-fields.js';
import { readText } from './form-values.js';
export function readQueryFromForm(form) {
    const data = new FormData(form);
    const params = new URLSearchParams();
    for (const name of new Set(data.keys())) {
        params.set(name, readText(data, name));
    }
    return readCatalogQuery(params);
}
export function fillFilterForm(form, query) {
    setFieldValue(form, 'q', query.query);
    setFieldValue(form, 'category', query.category);
    setFieldValue(form, 'sort', query.sort);
    requireElement('[name="inStock"]', HTMLInputElement, form).checked = query.inStock;
}
//# sourceMappingURL=filter-form.js.map