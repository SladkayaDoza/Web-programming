import { requireClosest, requireElement } from './dom.js';
import { formatItemCount } from './format.js';
export const CARD_ACTIONS = ['favorite', 'toggle-description'];
export function isCardAction(value) {
    return CARD_ACTIONS.some((action) => action === value);
}
function toggleFavorite(button) {
    const isPressed = button.getAttribute('aria-pressed') === 'true';
    button.setAttribute('aria-pressed', String(!isPressed));
}
function toggleDescription(button, card) {
    const isExpanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!isExpanded));
    button.textContent = isExpanded ? 'Показати опис' : 'Сховати опис';
    requireElement('.card__description', HTMLElement, card).hidden = isExpanded;
}
export function updateFavoritesCounter(counter, list) {
    const count = list.querySelectorAll('[data-action="favorite"][aria-pressed="true"]').length;
    counter.textContent = `У вибраному ${formatItemCount(count)}`;
}
function runAction(action, button, card) {
    switch (action) {
        case 'favorite':
            toggleFavorite(button);
            break;
        case 'toggle-description':
            toggleDescription(button, card);
            break;
        default: {
            const unreachable = action;
            throw new Error(`Невідома дія ${String(unreachable)}`);
        }
    }
}
export function handleCatalogClick(event, list, counter) {
    if (!(event.target instanceof Element)) {
        return;
    }
    const button = event.target.closest('[data-action]');
    if (!(button instanceof HTMLButtonElement) || !list.contains(button)) {
        return;
    }
    const action = button.dataset.action;
    if (isCardAction(action)) {
        runAction(action, button, requireClosest(button, '.card', HTMLElement));
        updateFavoritesCounter(counter, list);
    }
}
//# sourceMappingURL=actions.js.map