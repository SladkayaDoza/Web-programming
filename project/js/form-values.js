export function readText(data, name) {
    const value = data.get(name);
    return typeof value === 'string' ? value : '';
}
export function readFile(data, name) {
    const value = data.get(name);
    return value instanceof File && value.name !== '' ? value : null;
}
export function parseOptionalNumber(text) {
    const number = Number(text);
    return text.trim() === '' || Number.isNaN(number) ? null : number;
}
//# sourceMappingURL=form-values.js.map