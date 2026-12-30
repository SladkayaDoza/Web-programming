import { formatItemCount } from './format.js';
function toggleFavorite(button) {
    const isPressed = button.getAttribute('aria-pressed') === 'true';
    button.setAttribute('aria-pressed', String(!isPressed));
}
function toggleDescription(button, card) {
    const isExpanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!isExpanded));
    button.textContent = isExpanded ? 'Показати опис' : 'Сховати опис';
    card.querySelector('.card__description').hidden = isExpanded;
}
export function updateFavoritesCounter(counter, list) {
    const count = list.querySelectorAll('[data-action="favorite"][aria-pressed="true"]').length;
    counter.textContent = `У вибраному ${formatItemCount(count)}`;
}
export function createCatalogClickHandler(counter) {
    return function handleCatalogClick(event) {
        const button = event.target.closest('[data-action]');
        if (button === null) {
            return;
        }
        if (button.dataset.action === 'favorite') {
            toggleFavorite(button);
            updateFavoritesCounter(counter, event.currentTarget);
        }
        else if (button.dataset.action === 'toggle-description') {
            toggleDescription(button, button.closest('.card'));
        }
    };
}
//# sourceMappingURL=actions.js.map