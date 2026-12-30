import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderCatalog } from '../src/catalog.js';
import { showCompare } from '../src/compare-view.js';
import type { CompareView } from '../src/compare-view.js';
import { items } from '../src/data.js';
import { requireElement } from '../src/dom.js';
import { createMockService, DEFAULT_MOCK_OPTIONS } from '../src/mock-service.js';
import { setupSiteHeader } from '../src/site-header.js';
import { COMPARE_KEY, FAVORITES_KEY } from '../src/storage.js';
import { createStoredSet } from '../src/stored-set.js';
import { updateListButtons } from '../src/user-lists.js';
import { openPage } from './pages.js';

const service = createMockService(items, [], {
  ...DEFAULT_MOCK_OPTIONS,
  minDelayMs: 0,
  maxDelayMs: 0,
});

function showCards(): void {
  const list = requireElement('#catalog-list', HTMLUListElement);
  renderCatalog(list, items.slice(0, 5), requireElement('#card-template', HTMLTemplateElement), '');
  updateListButtons(document, setupSiteHeader());
}

function click(action: string, id: string): HTMLButtonElement {
  const button = requireElement(`#${action}-${id}`, HTMLButtonElement);
  button.click();
  return button;
}

beforeEach(() => {
  localStorage.clear();
  openPage('index');
});

describe('кнопки картки', () => {
  it('зберігає вибране й оновлює лічильник', () => {
    showCards();
    expect(click('favorite', 'item-2').getAttribute('aria-pressed')).toBe('true');
    expect(localStorage.getItem(FAVORITES_KEY)).toBe('["item-2"]');
    expect(document.querySelector('#favorites-count')?.textContent).toBe('У вибраному 1 товар');
  });

  it('показує й ховає опис', () => {
    showCards();
    const button = click('toggle-description', 'item-1');
    expect(button.textContent).toBe('Сховати опис');
    expect(requireElement('#description-item-1', HTMLElement).hidden).toBe(false);
  });

  it('повідомляє, якщо зберегти не вдалося', () => {
    showCards();
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Немає місця', 'QuotaExceededError');
    });
    click('favorite', 'item-1');
    expect(document.querySelector('#lists-status')?.textContent).toContain('не дозволяє');
    setItem.mockRestore();
  });

  it('не дає порівнювати більше трьох товарів', () => {
    localStorage.setItem(COMPARE_KEY, '["item-1","item-2","item-3"]');
    showCards();
    expect(click('compare', 'item-4').getAttribute('aria-disabled')).toBe('true');
    expect(document.querySelector('#lists-status')?.textContent).toContain('не більше ніж 3');
    expect(click('compare', 'item-1').getAttribute('aria-pressed')).toBe('false');
    expect(localStorage.getItem(COMPARE_KEY)).toBe('["item-2","item-3"]');
  });
});

describe('showCompare', () => {
  const createView = (): CompareView => ({
    section: requireElement('#compare', HTMLElement),
    title: requireElement('#compare-title', HTMLElement),
    status: requireElement('#compare-status', HTMLElement),
    body: requireElement('#compare-body', HTMLTableSectionElement),
  });

  it('показує обрані товари й забуває видалений', async () => {
    localStorage.setItem(COMPARE_KEY, '["item-1","x9"]');
    const view = createView();
    const compare = createStoredSet(localStorage, COMPARE_KEY, () => undefined);
    await showCompare(service, view, compare);
    expect([...compare.getIds()]).toEqual(['item-1']);
    await showCompare(service, view, compare);
    expect(view.section.hidden).toBe(false);
    expect(view.body.rows).toHaveLength(1);
    expect(view.body.textContent).toContain("Футбольний м'яч");
  });

  it('ховає розділ для порожнього списку', async () => {
    const view = createView();
    await showCompare(
      service,
      view,
      createStoredSet(localStorage, COMPARE_KEY, () => undefined),
    );
    expect(view.section.hidden).toBe(true);
  });
});
