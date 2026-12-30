import { requireClosest } from './dom.js';
import { COMPARE_LIMIT } from './storage.js';
import type { StoredSet } from './stored-set.js';

export interface UserLists {
  favorites: StoredSet;
  compare: StoredSet;
}

export function isCompareFull(compare: StoredSet): boolean {
  return compare.getIds().size >= COMPARE_LIMIT;
}

export function readItemId(button: HTMLButtonElement): string {
  return requireClosest(button, '[data-id]', HTMLElement).dataset.id ?? '';
}

export function updateListButtons(root: ParentNode, { favorites, compare }: UserLists): void {
  for (const button of root.querySelectorAll('button')) {
    if (button.dataset.action === 'favorite') {
      button.setAttribute('aria-pressed', String(favorites.getIds().has(readItemId(button))));
    }
    if (button.dataset.action === 'compare') {
      const isCompared = compare.getIds().has(readItemId(button));
      button.setAttribute('aria-pressed', String(isCompared));
      button.setAttribute('aria-disabled', String(!isCompared && isCompareFull(compare)));
    }
  }
}
