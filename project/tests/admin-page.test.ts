import { expect, it, vi } from 'vitest';
import { requireElement } from '../src/dom.js';
import { loadItems } from '../src/items-loader.js';
import { createMockService, DEFAULT_MOCK_OPTIONS } from '../src/mock-service.js';
import { openPage } from './pages.js';

it('заповнює таблицю товарів', async () => {
  window.history.replaceState(null, '', '/admin.html?source=mock&delay=0');
  openPage('admin');
  await import('../src/admin-page.js');
  await vi.waitFor(() => {
    expect(document.querySelector('#items-status')?.textContent).toBe('Усього 14 товарів');
  });
  expect(document.querySelectorAll('#items-table-body tr')).toHaveLength(14);
  expect(document.querySelector('#items-table-body a')?.getAttribute('href')).toContain(
    'admin-edit.html?source=mock&delay=0&id=item-1',
  );
});

it('показує помилку завантаження таблиці', async () => {
  openPage('admin');
  const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const service = createMockService([], [], {
    ...DEFAULT_MOCK_OPTIONS,
    minDelayMs: 0,
    maxDelayMs: 0,
    failureRate: 1,
  });
  const items = await loadItems(service, {
    section: requireElement('#items', HTMLElement),
    body: requireElement('#items-table-body', HTMLTableSectionElement),
    status: requireElement('#items-status', HTMLElement),
    error: requireElement('#items-error', HTMLElement),
    errorText: requireElement('#items-error-text', HTMLElement),
    retryButton: requireElement('#items-retry', HTMLButtonElement),
  });
  expect(items).toEqual([]);
  expect(requireElement('#items-error', HTMLElement).hidden).toBe(false);
  log.mockRestore();
});
