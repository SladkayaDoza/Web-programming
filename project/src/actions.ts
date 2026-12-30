import { requireClosest, requireElement } from './dom.js';
import type { StoredSet } from './stored-set.js';
import { readItemId } from './user-lists.js';
import type { UserLists } from './user-lists.js';

export const CARD_ACTIONS = ['favorite', 'toggle-description'] as const;

export type CardAction = (typeof CARD_ACTIONS)[number];

export function isCardAction(value: string | undefined): value is CardAction {
  return CARD_ACTIONS.some((action) => action === value);
}

function toggleStored(set: StoredSet, id: string): string {
  return set.toggle(id) ? '' : 'Браузер не дозволяє зберегти вибір, він діє лише на цій сторінці';
}

function toggleDescription(button: HTMLButtonElement): void {
  const isExpanded = button.getAttribute('aria-expanded') === 'true';
  const card = requireClosest(button, '.card', HTMLElement);
  button.setAttribute('aria-expanded', String(!isExpanded));
  button.textContent = isExpanded ? 'Показати опис' : 'Сховати опис';
  requireElement('.card__description', HTMLElement, card).hidden = isExpanded;
}

function runAction(action: CardAction, button: HTMLButtonElement, lists: UserLists): string {
  switch (action) {
    case 'favorite':
      return toggleStored(lists.favorites, readItemId(button));
    case 'toggle-description':
      toggleDescription(button);
      return '';
    default: {
      const unreachable: never = action;
      throw new Error(`Невідома дія ${String(unreachable)}`);
    }
  }
}

export function handleActionClick(event: MouseEvent, lists: UserLists, status: HTMLElement): void {
  const button = event.target instanceof Element ? event.target.closest('[data-action]') : null;
  if (button instanceof HTMLButtonElement && isCardAction(button.dataset.action)) {
    status.textContent = runAction(button.dataset.action, button, lists);
  }
}
