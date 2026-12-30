// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { items } from '../src/data.js';
import { HttpError, NetworkError, NotFoundError, ParseError } from '../src/errors.js';
import { buildSearchParams, buildUrl, createHttpService } from '../src/http-service.js';
import type { FetchFn } from '../src/http-service.js';
import { reviews } from '../src/reviews-data.js';
import { READ_RETRY, retry } from '../src/retry.js';
import { DEFAULT_QUERY } from '../src/types/catalog-query.js';
import { captureError, getItem, NEW_ITEM } from './helpers.js';

const BASE_URL = 'http://localhost:3000/';
const item = getItem('item-1');

interface Call {
  method: string;
  url: string;
  body: string | null;
  contentType: string | null;
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

function createTestService(...responses: (() => Response)[]) {
  const calls: Call[] = [];
  const fetchFn: FetchFn = (input, init) => {
    const next = responses[Math.min(calls.length, responses.length - 1)];
    calls.push({
      method: init?.method ?? 'GET',
      url: input instanceof URL ? input.href : '',
      body: typeof init?.body === 'string' ? init.body : null,
      contentType: new Headers(init?.headers).get('Content-Type'),
    });
    return new Promise((resolve) => {
      init?.signal?.throwIfAborted();
      resolve(next?.() ?? new Response());
    });
  };
  return { service: createHttpService(BASE_URL, fetchFn), calls };
}

describe('адреси', () => {
  it('кодує ідентифікатор', () => {
    expect(buildUrl(BASE_URL, `items/${encodeURIComponent('a b')}`).href).toBe(
      'http://localhost:3000/items/a%20b',
    );
  });

  it('готує умову пошуку лише для непорожнього запиту', () => {
    expect(buildSearchParams('  ')).toEqual({});
    expect(buildSearchParams(' ГИРЯ ')._where).toContain('"гиря"');
  });
});

describe('читання', () => {
  it('повертає коректні елементи списку', async () => {
    const { service, calls } = createTestService(() => jsonResponse([item, { id: 'broken' }]));
    expect(await service.getItems()).toEqual([item]);
    expect(await service.searchItems('гиря')).toHaveLength(1);
    expect(await service.getItemsByCategory('balls')).toHaveLength(1);
    expect(calls.map(({ url }) => new URL(url).search.slice(0, 9))).toEqual([
      '',
      '?_where=%',
      '?category',
    ]);
  });

  it('читає сторінку каталогу й відгуки', async () => {
    const page = { first: 1, prev: null, pages: 1, items: 1, data: [item] };
    const catalog = createTestService(() => jsonResponse(page));
    expect((await catalog.service.getPage(DEFAULT_QUERY)).data).toEqual([item]);
    expect(catalog.calls[0]?.url).toContain('_per_page=6');
    const { service } = createTestService(() => jsonResponse(reviews));
    expect(await service.getReviews('item-1')).toHaveLength(reviews.length);
  });

  it('перетворює 404 на NotFoundError з ідентифікатором', async () => {
    const { service } = createTestService(() => jsonResponse({}, 404));
    const error = await captureError(service.getItem('x9'));
    expect(error).toBeInstanceOf(NotFoundError);
    expect(error).toHaveProperty('id', 'x9');
  });

  it('перетворює відсутність мережі на NetworkError з причиною', async () => {
    const { service } = createTestService(() => {
      throw new TypeError('Failed to fetch');
    });
    const error = await captureError(service.getItems());
    expect(error).toBeInstanceOf(NetworkError);
    expect(error).toHaveProperty('cause.name', 'TypeError');
  });

  it('зберігає код помилки сервера', async () => {
    const { service } = createTestService(() => jsonResponse({}, 500));
    const error = await captureError(service.getItems());
    expect(error).toBeInstanceOf(HttpError);
    expect(error).toHaveProperty('status', 500);
  });

  it('відкидає некоректне тіло', async () => {
    const { service } = createTestService(() => new Response('<html>'));
    expect(await captureError(service.getItems())).toBeInstanceOf(ParseError);
    const wrong = createTestService(() => jsonResponse({ ...item, price: '65' })).service;
    expect(await captureError(wrong.getItem('item-1'))).toBeInstanceOf(ParseError);
    expect(await captureError(wrong.getPage(DEFAULT_QUERY))).toBeInstanceOf(ParseError);
  });

  it('не загортає скасування', async () => {
    const { service } = createTestService(() => jsonResponse([]));
    const error = await captureError(service.getItems(AbortSignal.abort()));
    expect(error).toHaveProperty('name', 'AbortError');
  });
});

describe('зміна даних', () => {
  it('POST надсилає JSON без id і повертає id сервера', async () => {
    const { service, calls } = createTestService(() =>
      jsonResponse({ id: 'a1b2', ...NEW_ITEM }, 201),
    );
    expect((await service.createItem(NEW_ITEM)).id).toBe('a1b2');
    expect(calls).toEqual([
      {
        method: 'POST',
        url: 'http://localhost:3000/items',
        body: JSON.stringify(NEW_ITEM),
        contentType: 'application/json',
      },
    ]);
  });

  it('PATCH надсилає лише змінене поле', async () => {
    const { service, calls } = createTestService(() => jsonResponse({ ...item, price: 99 }));
    expect((await service.updateItem('item-1', { price: 99 })).price).toBe(99);
    expect(calls[0]).toMatchObject({ method: 'PATCH', body: '{"price":99}' });
  });

  it('DELETE не має тіла', async () => {
    const { service, calls } = createTestService(() => jsonResponse(item));
    await service.deleteItem('item-1');
    expect(calls[0]).toMatchObject({ method: 'DELETE', body: null, contentType: null });
  });

  it('PATCH видаленого товару дає NotFoundError', async () => {
    const { service } = createTestService(() => jsonResponse({}, 404));
    expect(await captureError(service.updateItem('x9', { price: 1 }))).toBeInstanceOf(
      NotFoundError,
    );
  });
});

describe('повтор читання', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    ['503, потім 200', [503, 200], 2],
    ['постійна помилка 500', [500], 3],
    ['404', [404], 1],
  ])('%s', async (_label, statuses, expected) => {
    const { service, calls } = createTestService(
      ...statuses.map((status) => () => jsonResponse(items, status)),
    );
    const request = captureError(retry(() => service.getItems(), READ_RETRY));
    await vi.runAllTimersAsync();
    await request;
    expect(calls).toHaveLength(expected);
  });
});
