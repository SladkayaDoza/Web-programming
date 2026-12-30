import { requireClosest } from './dom.js';
import type { StoredSet } from './stored-set.js';

export interface UserLists {
  favorites: StoredSet;
}

export function readItemId(button: HTMLButtonElement): string {
  return requireClosest(button, '[data-id]', HTMLElement).dataset.id ?? '';
}

export function updateListButtons(root: ParentNode, { favorites }: UserLists): void {
  for (const button of root.querySelectorAll('button')) {
    if (button.dataset.action === 'favorite') {
      button.setAttribute('aria-pressed', String(favorites.getIds().has(readItemId(button))));
    }
  }
}
