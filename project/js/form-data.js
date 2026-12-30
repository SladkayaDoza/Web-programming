function cleanText(value) {
    return value.trim().replace(/\s+/g, ' ');
}
function toNullable(value) {
    return value === '' ? null : value;
}
export function toNumber(value) {
    return value.trim() === '' ? null : Number(value);
}
export function formDataToItem(formData, { id, image, variants }) {
    const file = formData.get('image');
    return {
        id,
        title: cleanText(formData.get('title')),
        sku: formData.get('sku'),
        category: formData.get('category'),
        price: toNumber(formData.get('price')),
        addedAt: formData.get('addedAt'),
        image: file.name === '' ? image : `images/${file.name}`,
        imageAlt: toNullable(cleanText(formData.get('imageAlt'))),
        description: cleanText(formData.get('description')),
        inStock: formData.has('inStock'),
        variants,
    };
}
export function fillForm(form, item) {
    for (const [name, value] of Object.entries(item)) {
        const field = form.elements[name];
        if (field === undefined) {
            continue;
        }
        if (field.type === 'checkbox') {
            field.checked = value;
        }
        else {
            field.value = field.type === 'file' ? '' : value ?? '';
        }
    }
}
//# sourceMappingURL=form-data.js.map