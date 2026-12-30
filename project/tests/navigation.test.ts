import { beforeEach, describe, expect, it } from 'vitest';
import { pushQuery, replaceQuery } from '../src/catalog-history.js';
import { requireElement } from '../src/dom.js';
import { fillFilterForm, readQueryFromForm } from '../src/filter-form.js';
import { readNotice, showNotice } from '../src/notice.js';
import { readLinkTarget, renderPagination } from '../src/pagination-view.js';
import { DEFAULT_QUERY } from '../src/types/catalog-query.js';
import { openPage } from './pages.js';

beforeEach(() => {
  window.history.replaceState(null, '', '/index.html');
  openPage('index');
});

describe('renderPagination', () => {
  const texts = (page: number, pages: number): (string | null)[] => {
    const nav = requireElement('#pagination', HTMLElement);
    renderPagination(nav, { data: [], page, pages, total: 0 }, (number) => `?page=${number}`);
    return [...nav.querySelectorAll('li')].map(({ textContent }) => textContent);
  };

  it.each([
    [1, ['1', '2', '3', 'Наступна']],
    [2, ['Попередня', '1', '2', '3', 'Наступна']],
    [3, ['Попередня', '1', '2', '3']],
  ])('на сторінці %d показує %j', (page, expected) => {
    expect(texts(page, 3)).toEqual(expected);
    expect(document.querySelector('#pagination [aria-current="page"]')?.textContent).toBe(
      String(page),
    );
  });

  it('ховається, якщо сторінка одна', () => {
    texts(1, 1);
    expect(requireElement('#pagination', HTMLElement).hidden).toBe(true);
  });

  it('не перехоплює клацання з Ctrl', () => {
    texts(1, 2);
    const link = requireElement('#pagination a', HTMLAnchorElement);
    const targets: (URL | null)[] = [];
    link.addEventListener('click', (event) => {
      event.preventDefault();
      targets.push(readLinkTarget(event));
    });
    link.dispatchEvent(new MouseEvent('click', { ctrlKey: true, cancelable: true }));
    link.dispatchEvent(new MouseEvent('click', { cancelable: true }));
    expect(targets.map((target) => target?.search)).toEqual([undefined, '?page=2']);
  });
});

describe('форма фільтрів', () => {
  it('повертає записаний стан і першу сторінку', () => {
    const form = requireElement('#filters-form', HTMLFormElement);
    const query = { ...DEFAULT_QUERY, query: 'йога', sort: 'price-asc', inStock: true } as const;
    fillFilterForm(form, { ...query, category: 'fitness', page: 3 });
    expect(readQueryFromForm(form)).toEqual({ ...query, category: 'fitness', page: 1 });
  });
});

describe('історія', () => {
  it('додає крок лише для нової адреси', () => {
    const length = window.history.length;
    pushQuery({ ...DEFAULT_QUERY, page: 2 });
    pushQuery({ ...DEFAULT_QUERY, page: 2 });
    replaceQuery({ ...DEFAULT_QUERY, page: 3 });
    expect(window.history.length).toBe(length + 1);
    expect(window.location.search).toBe('?page=3');
  });
});

describe('повідомлення з адреси', () => {
  it.each([
    ['notice=created', 'Позицію додано'],
    ['notice=toString', ''],
    ['notice=<b>x</b>', ''],
    ['', ''],
  ])('%s', (search, text) => {
    expect(readNotice(new URLSearchParams(search))).toBe(text);
  });

  it('показується один раз', () => {
    window.history.replaceState(null, '', '?notice=deleted&page=2');
    const status = requireElement('#notice', HTMLElement);
    showNotice(status);
    expect(status.textContent).toBe('Позицію видалено');
    expect(window.location.search).toBe('?page=2');
  });
});
