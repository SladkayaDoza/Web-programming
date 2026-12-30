export function requireElement(selector, type, root = document) {
    const element = root.querySelector(selector);
    if (!(element instanceof type)) {
        throw new Error(`Не знайдено елемент ${selector} потрібного типу`);
    }
    return element;
}
export function requireClosest(element, selector, type) {
    const ancestor = element.closest(selector);
    if (!(ancestor instanceof type)) {
        throw new Error(`Не знайдено батьківський елемент ${selector} потрібного типу`);
    }
    return ancestor;
}
//# sourceMappingURL=dom.js.map