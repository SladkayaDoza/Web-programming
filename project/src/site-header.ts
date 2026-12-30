import { handleActionClick } from './actions.js';
import { requireElement } from './dom.js';
import { formatItemCount } from './format.js';
import { FAVORITES_KEY, openStorage } from './storage.js';
import { createStoredSet } from './stored-set.js';
import { updateListButtons } from './user-lists.js';
import type { UserLists } from './user-lists.js';

export function setupSiteHeader(): UserLists {
  const storage = openStorage();
  const counter = requireElement('#favorites-count', HTMLParagraphElement);
  const status = requireElement('#lists-status', HTMLParagraphElement);
  const showLists = (): void => {
    counter.textContent = `У вибраному ${formatItemCount(lists.favorites.getIds().size)}`;
    updateListButtons(document, lists);
  };
  const lists: UserLists = {
    favorites: createStoredSet(storage, FAVORITES_KEY, showLists),
  };

  document.addEventListener('click', (event) => handleActionClick(event, lists, status));
  showLists();
  return lists;
}
