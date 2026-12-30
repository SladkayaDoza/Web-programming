import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadCatalog } from '../src/catalog-loader.js';
import { renderCatalogState } from '../src/catalog-view.js';
import type { CatalogView } from '../src/catalog-view.js';
import { items } from '../src/data.js';
import { requireElement } from '../src/dom.js';
import { createMockService, DEFAULT_MOCK_OPTIONS } from '../src/mock-service.js';
import { paginate } from '../src/paginate.js';
import { setupSiteHeader } from '../src/site-header.js';
import { FAVORITES_KEY } from '../src/storage.js';
import { DEFAULT_QUERY } from '../src/types/catalog-query.js';
import { getItem } from './helpers.js';
import { openPage } from './pages.js';

function createView(): CatalogView {
  return {
    list: requireElement('#catalog-list', HTMLUListElement),
    cardTemplate: requireElement('#card-template', HTMLTemplateElement),
    skeletonTemplate: requireElement('#skeleton-template', HTMLTemplateElement),
    stats: requireElement('#stats', HTMLDListElement),
    status: requireElement('#catalog-status', HTMLElement),
    empty: requireElement('#catalog-empty', HTMLElement),
    emptyText: requireElement('#catalog-empty-text', HTMLElement),
    error: requireElement('#catalog-error', HTMLElement),
    errorText: requireElement('#catalog-error-text', HTMLElement),
    retryButton: requireElement('#catalog-retry', HTMLButtonElement),
    pagination: requireElement('#pagination', HTMLElement),
    lists: setupSiteHeader(),
  };
}

let view: CatalogView;

beforeEach(() => {
  localStorage.setItem(FAVORITES_KEY, '["item-2","item-9"]');
  openPage('index');
  view = createView();
});

describe('renderCatalogState', () => {
  it('показує шість скелетних карток під час завантаження', () => {
    renderCatalogState(view, { status: 'loading' }, DEFAULT_QUERY);
    expect(view.list.querySelectorAll('[aria-hidden="true"]')).toHaveLength(6);
    expect(view.list.getAttribute('aria-busy')).toBe('true');
    expect(view.status.textContent).toBe('Завантаження...');
  });

  it('показує картки, статистику, сторінки й збережене вибране', () => {
    const data = paginate(items, 1, 6);
    renderCatalogState(view, { status: 'success', data }, DEFAULT_QUERY);
    expect(view.list.children).toHaveLength(6);
    expect(view.status.textContent).toBe('Знайдено 14 товарів, сторінка 1 з 3');
    expect(view.stats.querySelector('[data-stat="count"]')?.textContent).toBe('6');
    expect(view.list.querySelectorAll('[aria-pressed="true"]')).toHaveLength(1);
    expect(view.pagination.hidden).toBe(false);
  });

  it('використовує елементи тих самих товарів повторно', () => {
    const [first, second] = [getItem('item-1'), getItem('item-2')];
    const show = (list: (typeof first)[]): void => {
      renderCatalogState(view, { status: 'success', data: paginate(list, 1, 6) }, DEFAULT_QUERY);
    };
    show([first, second]);
    const [firstElement, secondElement] = view.list.children;
    show([second, first]);
    expect([...view.list.children]).toEqual([secondElement, firstElement]);
  });

  it('показує запит у повідомленні про порожній результат', () => {
    renderCatalogState(view, { status: 'empty' }, { ...DEFAULT_QUERY, query: '<b>zzz</b>' });
    expect(view.empty.hidden).toBe(false);
    expect(view.emptyText.textContent).toBe('За запитом "<b>zzz</b>" нічого не знайдено');
    expect(view.emptyText.children).toHaveLength(0);
  });

  it.each([true, false])('кнопка повтору видима: %s', (canRetry) => {
    renderCatalogState(view, { status: 'error', message: 'Збій', canRetry }, DEFAULT_QUERY);
    expect(view.errorText.textContent).toBe('Збій');
    expect(view.retryButton.hidden).toBe(!canRetry);
  });
});

describe('loadCatalog', () => {
  const options = { ...DEFAULT_MOCK_OPTIONS, minDelayMs: 1, maxDelayMs: 1 };

  it('завантажує сторінку й виправляє її номер в адресі', async () => {
    window.history.replaceState(null, '', '?page=99');
    const query = { ...DEFAULT_QUERY, page: 99 };
    await loadCatalog(
      createMockService(items, [], options),
      view,
      query,
      new AbortController().signal,
    );
    expect(view.list.children).toHaveLength(2);
    expect(window.location.search).toBe('?page=3');
  });

  it('показує помилку сервісу', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const service = createMockService(items, [], { ...options, failureRate: 1 });
    await loadCatalog(service, view, DEFAULT_QUERY, new AbortController().signal);
    expect(view.error.hidden).toBe(false);
    expect(log).toHaveBeenCalledOnce();
    log.mockRestore();
  });

  it('нічого не показує після скасування', async () => {
    const controller = new AbortController();
    const loading = loadCatalog(
      createMockService(items, [], options),
      view,
      DEFAULT_QUERY,
      controller.signal,
    );
    controller.abort();
    await loading;
    expect(view.status.textContent).toBe('Завантаження...');
    expect(view.error.hidden).toBe(true);
  });
});
