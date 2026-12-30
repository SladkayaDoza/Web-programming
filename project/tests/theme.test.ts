import { beforeEach, expect, it } from 'vitest';
import { requireElement } from '../src/dom.js';
import { THEME_KEY } from '../src/storage.js';
import { setupThemeSwitch } from '../src/theme.js';
import { openPage } from './pages.js';

function setup(): HTMLFieldSetElement {
  const fieldset = requireElement('#theme-switch', HTMLFieldSetElement);
  setupThemeSwitch(fieldset, localStorage);
  return fieldset;
}

beforeEach(() => {
  localStorage.clear();
  openPage('index');
});

it('застосовує збережену тему', () => {
  localStorage.setItem(THEME_KEY, 'dark');
  const fieldset = setup();
  expect(document.documentElement.dataset.theme).toBe('dark');
  expect(requireElement('[value="dark"]', HTMLInputElement, fieldset).checked).toBe(true);
});

it('для невідомого значення обирає тему системи', () => {
  localStorage.setItem(THEME_KEY, 'purple');
  setup();
  expect(document.documentElement.dataset.theme).toBeUndefined();
});

it('зберігає вибір і повертається до системної', () => {
  const fieldset = setup();
  requireElement('[value="light"]', HTMLInputElement, fieldset).click();
  expect(document.documentElement.dataset.theme).toBe('light');
  expect(localStorage.getItem(THEME_KEY)).toBe('light');
  requireElement('[value="system"]', HTMLInputElement, fieldset).click();
  expect(document.documentElement.dataset.theme).toBeUndefined();
});

it('змінюється разом з іншою вкладкою', () => {
  setup();
  localStorage.setItem(THEME_KEY, 'dark');
  window.dispatchEvent(new StorageEvent('storage', { key: THEME_KEY }));
  expect(document.documentElement.dataset.theme).toBe('dark');
});
