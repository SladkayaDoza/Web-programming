import { requireElement } from './dom.js';
import { loadTheme, parseTheme, saveTheme, THEME_KEY } from './storage.js';
import type { Theme } from './storage.js';

export function applyTheme(root: HTMLElement, theme: Theme): void {
  if (theme === 'system') {
    delete root.dataset.theme;
  } else {
    root.dataset.theme = theme;
  }
}

export function setupThemeSwitch(fieldset: HTMLFieldSetElement, storage: Storage | null): void {
  const showTheme = (): void => {
    const theme = loadTheme(storage);
    applyTheme(document.documentElement, theme);
    requireElement(`[value="${theme}"]`, HTMLInputElement, fieldset).checked = true;
  };

  fieldset.addEventListener('change', ({ target }) => {
    if (target instanceof HTMLInputElement) {
      const theme = parseTheme(target.value);
      applyTheme(document.documentElement, theme);
      saveTheme(storage, theme);
    }
  });
  window.addEventListener('storage', (event) => {
    if (event.key === THEME_KEY || event.key === null) {
      showTheme();
    }
  });
  showTheme();
}
