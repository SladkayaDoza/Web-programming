import { parseIds, readItem, serializeIds, toggleId, writeItem } from './storage.js';
import type { IdSet } from './storage.js';

export interface StoredSet {
  getIds: () => IdSet;
  toggle: (id: string) => boolean;
}

export function createStoredSet(
  storage: Storage | null,
  key: string,
  onChange: () => void,
  limit = Infinity,
): StoredSet {
  const load = (): IdSet => parseIds(readItem(storage, key), limit);
  let ids = load();

  window.addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) {
      ids = load();
      onChange();
    }
  });

  return {
    getIds: () => ids,
    toggle(id) {
      ids = toggleId(ids, id);
      const isSaved = writeItem(storage, key, serializeIds(ids));
      onChange();
      return isSaved;
    },
  };
}
