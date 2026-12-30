import { beforeEach, expect, it, vi } from 'vitest';
import { FAVORITES_KEY } from '../src/storage.js';
import { createStoredSet } from '../src/stored-set.js';

beforeEach(() => {
  localStorage.clear();
});

it('читає збережене й записує зміну', () => {
  localStorage.setItem(FAVORITES_KEY, '["item-1"]');
  const onChange = vi.fn();
  const set = createStoredSet(localStorage, FAVORITES_KEY, onChange);
  expect(set.toggle('item-4')).toBe(true);
  expect([...set.getIds()]).toEqual(['item-1', 'item-4']);
  expect(localStorage.getItem(FAVORITES_KEY)).toBe('["item-1","item-4"]');
  expect(onChange).toHaveBeenCalledOnce();
});

it('оновлюється після зміни в іншій вкладці', () => {
  const onChange = vi.fn();
  const set = createStoredSet(localStorage, FAVORITES_KEY, onChange);
  localStorage.setItem(FAVORITES_KEY, '["item-2"]');
  window.dispatchEvent(new StorageEvent('storage', { key: FAVORITES_KEY }));
  expect([...set.getIds()]).toEqual(['item-2']);
  expect(onChange).toHaveBeenCalledOnce();
});

it('не реагує на чужий ключ', () => {
  const onChange = vi.fn();
  createStoredSet(localStorage, FAVORITES_KEY, onChange);
  window.dispatchEvent(new StorageEvent('storage', { key: 'portfolio:theme' }));
  expect(onChange).not.toHaveBeenCalled();
});

it('без сховища діє на сторінці, але повідомляє про невдачу', () => {
  const set = createStoredSet(null, FAVORITES_KEY, () => undefined);
  expect(set.toggle('item-1')).toBe(false);
  expect(set.getIds().has('item-1')).toBe(true);
});
