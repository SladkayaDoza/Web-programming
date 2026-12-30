import { handleActionClick } from './actions.js';
import { requireElement } from './dom.js';
import { formatItemCount } from './format.js';
import { COMPARE_KEY, COMPARE_LIMIT, FAVORITES_KEY, openStorage } from './storage.js';
import { createStoredSet } from './stored-set.js';
import { setupThemeSwitch } from './theme.js';
import { updateListButtons } from './user-lists.js';
import type { UserLists } from './user-lists.js';

export function setupSiteHeader(onCompareChange: () => void = () => {}): UserLists {
  const storage = openStorage();
  const counter = requireElement('#favorites-count', HTMLParagraphElement);
  const status = requireElement('#lists-status', HTMLParagraphElement);
  const showLists = (): void => {
    counter.textContent = `У вибраному ${formatItemCount(lists.favorites.getIds().size)}`;
    updateListButtons(document, lists);
  };
  const lists: UserLists = {
    favorites: createStoredSet(storage, FAVORITES_KEY, showLists),
    compare: createStoredSet(
      storage,
      COMPARE_KEY,
      () => {
        showLists();
        onCompareChange();
      },
      COMPARE_LIMIT,
    ),
  };

  setupThemeSwitch(requireElement('#theme-switch', HTMLFieldSetElement), storage);
  document.body.addEventListener('click', (event) => {
    handleActionClick(event, lists, status);
  });
  showLists();
  return lists;
}
