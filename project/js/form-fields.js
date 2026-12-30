export function isFormField(target) {
    return target instanceof HTMLInputElement
        || target instanceof HTMLSelectElement
        || target instanceof HTMLTextAreaElement;
}
export function getFields(form) {
    return Array.from(form.elements).filter(isFormField);
}
export function findField(form, name) {
    return getFields(form).find((field) => field.name === name);
}
export function setFieldValue(form, name, value) {
    const field = form.elements.namedItem(name);
    if (field instanceof RadioNodeList || isFormField(field)) {
        field.value = value;
    }
}
//# sourceMappingURL=form-fields.js.map