import { requireElement } from './dom.js';
function createItem(content) {
    const item = document.createElement('li');
    item.append(content);
    return item;
}
function createLink(text, url) {
    const link = document.createElement('a');
    link.className = 'pagination__link';
    link.href = url;
    link.textContent = text;
    return createItem(link);
}
function createCurrent(page) {
    const current = document.createElement('span');
    current.className = 'pagination__link';
    current.setAttribute('aria-current', 'page');
    current.textContent = String(page);
    return createItem(current);
}
export function renderPagination(nav, { page, pages }, createUrl) {
    const items = Array.from({ length: pages }, (_, index) => index + 1).map((number) => (number === page ? createCurrent(number) : createLink(String(number), createUrl(number))));
    if (page > 1) {
        items.unshift(createLink('Попередня', createUrl(page - 1)));
    }
    if (page < pages) {
        items.push(createLink('Наступна', createUrl(page + 1)));
    }
    requireElement('.pagination__list', HTMLUListElement, nav).replaceChildren(...items);
    nav.hidden = pages <= 1;
}
export function readLinkTarget(event) {
    const hasModifier = event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
    if (hasModifier || event.button !== 0 || !(event.target instanceof Element)) {
        return null;
    }
    const link = event.target.closest('a');
    return link === null ? null : new URL(link.href);
}
//# sourceMappingURL=pagination-view.js.map