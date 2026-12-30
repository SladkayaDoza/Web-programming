import { findField } from './form-fields.js';
import { parseOptionalNumber, readFile, readText } from './form-values.js';
import { isCategory } from './guards.js';
function normalizeSpaces(text) {
    return text.trim().replace(/\s+/g, ' ');
}
function toNullable(text) {
    return text === '' ? null : text;
}
export function formDataToItem(data, current) {
    const category = readText(data, 'category');
    if (!isCategory(category)) {
        return { ok: false, field: 'category' };
    }
    const price = parseOptionalNumber(readText(data, 'price'));
    if (price === null) {
        return { ok: false, field: 'price' };
    }
    const file = readFile(data, 'image');
    return {
        ok: true,
        item: {
            title: normalizeSpaces(readText(data, 'title')),
            sku: readText(data, 'sku'),
            category,
            price,
            addedAt: readText(data, 'addedAt'),
            image: file === null ? current.image : `images/${file.name}`,
            imageAlt: toNullable(normalizeSpaces(readText(data, 'imageAlt'))),
            description: normalizeSpaces(readText(data, 'description')),
            inStock: data.has('inStock'),
            variants: current.variants,
        },
    };
}
export function fillForm(form, item) {
    for (const [name, value] of Object.entries(item)) {
        const field = findField(form, name);
        if (field === undefined) {
            continue;
        }
        if (field instanceof HTMLInputElement && field.type === 'checkbox') {
            field.checked = value === true;
        }
        else {
            field.value = field.type === 'file' || value === null ? '' : String(value);
        }
    }
}
//# sourceMappingURL=form-data.js.map