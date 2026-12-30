// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { readDataSource } from '../src/config.js';
import { items } from '../src/data.js';
import { NotFoundError, ServiceError } from '../src/errors.js';
import { createMockService, DEFAULT_MOCK_OPTIONS, readMockOptions } from '../src/mock-service.js';
import type { MockOptions } from '../src/mock-service.js';
import { reviews } from '../src/reviews-data.js';
import { DEFAULT_QUERY } from '../src/types/catalog-query.js';
import { captureError, NEW_ITEM } from './helpers.js';

function createTestService(options: Partial<MockOptions> = {}) {
  return createMockService(items, reviews, {
    minDelayMs: 0,
    maxDelayMs: 0,
    failureRate: 0,
    random: () => 0,
    createId: () => 'new-1',
    ...options,
  });
}

describe('читання', () => {
  it('повертає товари, пошук, категорію та відгуки', async () => {
    const service = createTestService();
    expect(await service.getItems()).toHaveLength(14);
    expect(await service.searchItems("М'ЯЧ")).toHaveLength(6);
    expect(await service.getItemsByCategory('running')).toHaveLength(2);
    expect(await service.getReviews('item-1')).toHaveLength(3);
    expect((await service.getPage({ ...DEFAULT_QUERY, page: 99 })).page).toBe(3);
  });

  it('відрізняє відсутній товар від збою', async () => {
    expect(await captureError(createTestService().getItem('x9'))).toBeInstanceOf(NotFoundError);
    const failure = await captureError(createTestService({ failureRate: 1 }).getItems());
    expect(failure).toBeInstanceOf(ServiceError);
    expect(failure).not.toBeInstanceOf(NotFoundError);
  });
});

describe('зміна даних', () => {
  it('створює, змінює й видаляє товар лише у своїй копії', async () => {
    const service = createTestService();
    expect((await service.createItem(NEW_ITEM)).id).toBe('new-1');
    expect((await service.updateItem('new-1', { price: 300 })).price).toBe(300);
    expect((await service.getPage(DEFAULT_QUERY)).total).toBe(15);
    await service.deleteItem('new-1');
    expect(await captureError(service.deleteItem('new-1'))).toBeInstanceOf(NotFoundError);
    expect(items).toHaveLength(14);
  });
});

describe('readMockOptions', () => {
  it.each([
    ['?delay=500&failureRate=0.5', 500, 500, 0.5],
    ['?delay=0-3000', 0, 3000, 0],
    ['?delay=abc&failureRate=2', 300, 1200, 0],
    ['?delay=9-1', 300, 1200, 0],
  ])('%s', (search, minDelayMs, maxDelayMs, failureRate) => {
    expect(readMockOptions(search)).toEqual({
      ...DEFAULT_MOCK_OPTIONS,
      minDelayMs,
      maxDelayMs,
      failureRate,
    });
  });
});

describe('readDataSource', () => {
  it.each([
    ['http://localhost:5173/', 'api'],
    ['http://127.0.0.1:5500/', 'api'],
    ['https://example.github.io/', 'mock'],
    ['http://localhost/?source=mock', 'mock'],
    ['https://example.github.io/?source=api', 'api'],
    ['https://example.github.io/?source=other', 'mock'],
  ])('%s: %s', (url, source) => {
    expect(readDataSource(new URL(url))).toBe(source);
  });
});
