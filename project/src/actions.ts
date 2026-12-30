import { requireClosest, requireElement } from './dom.js';
import { formatItemCount } from './format.js';

export const CARD_ACTIONS = ['favorite', 'toggle-description'] as const;

export type CardAction = (typeof CARD_ACTIONS)[number];

export function isCardAction(value: string | undefined): value is CardAction {
  return CARD_ACTIONS.some((action) => action === value);
}

function toggleFavorite(button: HTMLButtonElement): void {
  const isPressed = button.getAttribute('aria-pressed') === 'true';
  button.setAttribute('aria-pressed', String(!isPressed));
}

function toggleDescription(button: HTMLButtonElement, card: HTMLElement): void {
  const isExpanded = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!isExpanded));
  button.textContent = isExpanded ? 'Показати опис' : 'Сховати опис';
  requireElement('.card__description', HTMLElement, card).hidden = isExpanded;
}

export function updateFavoritesCounter(counter: HTMLElement, list: HTMLElement): void {
  const count = list.querySelectorAll('[data-action="favorite"][aria-pressed="true"]').length;
  counter.textContent = `У вибраному ${formatItemCount(count)}`;
}

function runAction(action: CardAction, button: HTMLButtonElement, card: HTMLElement): void {
  switch (action) {
    case 'favorite':
      toggleFavorite(button);
      break;
    case 'toggle-description':
      toggleDescription(button, card);
      break;
    default: {
      const unreachable: never = action;
      throw new Error(`Невідома дія ${String(unreachable)}`);
    }
  }
}

export function handleCatalogClick(event: MouseEvent, list: HTMLElement, counter: HTMLElement): void {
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
