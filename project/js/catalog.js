import { createCard } from './card.js';
export function createEmptyState(message) {
    const element = document.createElement('li');
    element.className = 'catalog__empty';
    element.textContent = message;
    return element;
}
export function createFilteredEmptyState(message, formId) {
    const text = document.createElement('p');
    text.textContent = message;
    const button = document.createElement('button');
    button.className = 'button button--secondary';
    button.type = 'reset';
    button.setAttribute('form', formId);
    button.textContent = 'Скинути фільтри';
    const element = createEmptyState('');
    element.append(text, button);
    return element;
}
export function renderCatalog(list, items, template, { query, emptyState }) {
    if (items.length === 0) {
        list.replaceChildren(emptyState);
        return 0;
    }
    list.replaceChildren(...items.map((item) => createCard(item, template, query)));
    return items.length;
}
//# sourceMappingURL=catalog.js.map