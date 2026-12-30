import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  FAVORITES_KEY,
  loadTheme,
  openStorage,
  parseIds,
  parseTheme,
  readItem,
  saveTheme,
  serializeIds,
  THEME_KEY,
  toggleId,
  writeItem,
} from '../src/storage.js';

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('parseIds', () => {
  it.each([
    ['null', null],
    ['некоректний JSON', '{broken'],
    ['не масив', '{"a":1}'],
    ['масив не рядків', '[1,2]'],
  ])('повертає порожню множину: %s', (_label, text) => {
    expect(parseIds(text).size).toBe(0);
  });

  it('прибирає повтори й зайві значення', () => {
    expect([...parseIds('["a","a","b"]')]).toEqual(['a', 'b']);
    expect([...parseIds('["a","b","c","d"]', 3)]).toEqual(['a', 'b', 'c']);
  });
});

describe('serializeIds і toggleId', () => {
  it('записує ідентифікатори впорядкованими', () => {
    expect(serializeIds(new Set(['item-4', 'item-1']))).toBe('["item-1","item-4"]');
  });

  it('додає або прибирає ідентифікатор, не змінюючи вхідної множини', () => {
    const ids = new Set(['a']);
    expect([...toggleId(ids, 'b')]).toEqual(['a', 'b']);
    expect([...toggleId(ids, 'a')]).toEqual([]);
    expect([...ids]).toEqual(['a']);
  });
});

describe('readItem і writeItem', () => {
  it('читає записане значення', () => {
    expect(writeItem(localStorage, FAVORITES_KEY, '["a"]')).toBe(true);
    expect(readItem(localStorage, FAVORITES_KEY)).toBe('["a"]');
  });

  it('повертає false, якщо сховище переповнене', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Немає місця', 'QuotaExceededError');
    });
    expect(writeItem(localStorage, FAVORITES_KEY, '[]')).toBe(false);
  });

  it('повертає null, якщо читати заборонено', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Заборонено', 'SecurityError');
    });
    expect(readItem(localStorage, FAVORITES_KEY)).toBeNull();
  });

  it('працює без сховища', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('Заборонено', 'SecurityError');
    });
    const storage = openStorage();
    expect(storage).toBeNull();
    expect(readItem(storage, FAVORITES_KEY)).toBeNull();
    expect(writeItem(storage, FAVORITES_KEY, '[]')).toBe(false);
  });
});

describe('тема', () => {
  it.each([
    ['dark', 'dark'],
    ['light', 'light'],
    ['purple', 'system'],
    [null, 'system'],
  ])('значення %s дає %s', (text, theme) => {
    expect(parseTheme(text)).toBe(theme);
  });

  it('зберігається між читаннями', () => {
    expect(saveTheme(localStorage, 'dark')).toBe(true);
    expect(localStorage.getItem(THEME_KEY)).toBe('dark');
    expect(loadTheme(localStorage)).toBe('dark');
  });
});
