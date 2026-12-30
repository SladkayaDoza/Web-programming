export function requireElement(selector, root = document) {
    const element = root.querySelector(selector);
    if (element === null) {
        throw new Error(`Не знайдено елемент ${selector}`);
    }
    return element;
}
//# sourceMappingURL=dom.js.map