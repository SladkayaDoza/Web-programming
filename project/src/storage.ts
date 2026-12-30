export const FAVORITES_KEY = 'sprt:favorites:v1';
export const COMPARE_KEY = 'sprt:compare:v1';
export const THEME_KEY = 'sprt:theme:v1';
export const COMPARE_LIMIT = 3;
export const THEMES = ['system', 'light', 'dark'] as const;

export type Theme = (typeof THEMES)[number];
export type IdSet = ReadonlySet<string>;

export function openStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readItem(storage: Storage | null, key: string): string | null {
  try {
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function writeItem(storage: Storage | null, key: string, value: string): boolean {
  if (storage === null) {
    return false;
  }
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

export function parseIds(text: string | null, limit = Infinity): IdSet {
  if (text === null) {
    return new Set();
  }
  try {
    const data: unknown = JSON.parse(text);
    return new Set(isStringArray(data) ? data.slice(0, limit) : []);
  } catch {
    return new Set();
  }
}

export function serializeIds(ids: IdSet): string {
  return JSON.stringify([...ids].toSorted());
}

export function toggleId(ids: IdSet, id: string): IdSet {
  return ids.has(id) ? new Set([...ids].filter((item) => item !== id)) : new Set([...ids, id]);
}

export function parseTheme(text: string | null): Theme {
  return THEMES.find((theme) => theme === text) ?? 'system';
}

export function loadTheme(storage: Storage | null): Theme {
  return parseTheme(readItem(storage, THEME_KEY));
}

export function saveTheme(storage: Storage | null, theme: Theme): boolean {
  return writeItem(storage, THEME_KEY, theme);
}
