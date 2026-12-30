import { beforeAll, expect, it, vi } from 'vitest';
import { requireElement } from '../src/dom.js';
import { openPage } from './pages.js';

const titles = (): (string | null)[] =>
  [...document.querySelectorAll('.card__title')].map(({ textContent }) => textContent);

async function waitForStatus(text: string): Promise<void> {
  await vi.waitFor(() => {
    expect(document.querySelector('#catalog-status')?.textContent).toBe(text);
  });
}

beforeAll(async () => {
  window.history.replaceState(null, '', '/index.html?source=mock&delay=0&sort=random');
  openPage('index');
  await import('../src/main.js');
});

it('відкриває першу сторінку й виправляє адресу', async () => {
  await waitForStatus('Знайдено 14 товарів, сторінка 1 з 3');
  expect(titles()).toHaveLength(6);
  expect(window.location.search).toBe('?source=mock&delay=0');
});

it('перемикає сторінку без перезавантаження', async () => {
  requireElement('#pagination a', HTMLAnchorElement).click();
  await waitForStatus('Знайдено 14 товарів, сторінка 2 з 3');
  expect(window.location.search).toContain('page=2');
  expect(document.activeElement?.id).toBe('catalog-title');
});

it('фільтрує за категорією', async () => {
  requireElement('[name="category"][value="running"]', HTMLInputElement).click();
  await waitForStatus('Знайдено 2 товари');
  expect(titles()).toEqual(['Бігові кросівки', 'Ґрунтові бігові кросівки']);
});

it('шукає після паузи в наборі', async () => {
  const field = requireElement('#filter-query', HTMLInputElement);
  field.value = 'немає такого';
  field.dispatchEvent(new Event('input', { bubbles: true }));
  await waitForStatus('Знайдено 0 товарів');
  expect(requireElement('#catalog-empty', HTMLElement).hidden).toBe(false);
});

it('скидає фільтри', async () => {
  requireElement('#catalog-empty button', HTMLButtonElement).click();
  await waitForStatus('Знайдено 14 товарів, сторінка 1 з 3');
  expect(window.location.search).toBe('?source=mock&delay=0');
});

it('повертається кнопкою "Назад"', async () => {
  window.history.back();
  await waitForStatus('Знайдено 0 товарів');
  expect(requireElement('#filter-query', HTMLInputElement).value).toBe('немає такого');
});
