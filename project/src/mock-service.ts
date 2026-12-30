import { applyFilters, filterByCategory, filterByQuery, findById } from './collection.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { parseOptionalNumber } from './form-values.js';
import { paginate } from './paginate.js';
import { isProduct, isReview, parseList, parseOne } from './parse.js';
import type { ProductService } from './product-service.js';
import { PER_PAGE } from './types/catalog-query.js';
import type { Product } from './types/product.js';
import type { Review } from './types/review.js';

export interface MockOptions {
  minDelayMs: number;
  maxDelayMs: number;
  failureRate: number;
  random: () => number;
  createId: () => string;
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  minDelayMs: 300,
  maxDelayMs: 1200,
  failureRate: 0,
  random: Math.random,
  createId: () => crypto.randomUUID(),
};

function pickDelay({ minDelayMs, maxDelayMs, random }: MockOptions): number {
  return minDelayMs + random() * (maxDelayMs - minDelayMs);
}

async function respond(
  createBody: () => unknown,
  options: MockOptions,
  signal?: AbortSignal,
): Promise<string> {
  await delay(pickDelay(options), signal);
  if (options.random() < options.failureRate) {
    throw new ServiceError('Сервіс тимчасово недоступний');
  }
  return JSON.stringify(createBody());
}

export function createMockService(
  initialItems: readonly Product[],
  reviews: readonly Review[],
  options: MockOptions = DEFAULT_MOCK_OPTIONS,
): ProductService {
  let items = [...initialItems];

  async function respondWithItem(
    id: string,
    createBody: () => unknown,
    signal?: AbortSignal,
  ): Promise<Product> {
    const item = parseOne(await respond(createBody, options, signal), isProduct);
    if (item === null) {
      throw new NotFoundError(id);
    }
    return item;
  }

  return {
    async getItems(signal) {
      return parseList(await respond(() => items, options, signal), isProduct);
    },
    getItem(id, signal) {
      return respondWithItem(id, () => findById(items, id) ?? null, signal);
    },
    async getItemsByCategory(category, signal) {
      return parseList(
        await respond(() => filterByCategory(items, category), options, signal),
        isProduct,
      );
    },
    async searchItems(query, signal) {
      return parseList(
        await respond(() => filterByQuery(items, query), options, signal),
        isProduct,
      );
    },
    async getReviews(itemId, signal) {
      const found = reviews.filter((review) => review.itemId === itemId);
      return parseList(await respond(() => found, options, signal), isReview);
    },
    async getPage(query, signal) {
      const found = parseList(
        await respond(() => applyFilters(items, query), options, signal),
        isProduct,
      );
      return paginate(found, query.page, PER_PAGE);
    },
    createItem(newItem, signal) {
      const id = options.createId();
      return respondWithItem(
        id,
        () => {
          const item = { id, ...newItem };
          items = [...items, item];
          return item;
        },
        signal,
      );
    },
    updateItem(id, patch, signal) {
      return respondWithItem(
        id,
        () => {
          items = items.map((item) => (item.id === id ? { ...item, ...patch } : item));
          return findById(items, id) ?? null;
        },
        signal,
      );
    },
    async deleteItem(id, signal) {
      await respondWithItem(
        id,
        () => {
          const deleted = findById(items, id) ?? null;
          items = items.filter((item) => item.id !== id);
          return deleted;
        },
        signal,
      );
    },
  };
}

function parseDelay(text: string): Pick<MockOptions, 'minDelayMs' | 'maxDelayMs'> | null {
  const match = /^(\d+)(?:-(\d+))?$/.exec(text);
  if (match === null) {
    return null;
  }
  const minDelayMs = Number(match[1]);
  const maxDelayMs = Number(match[2] ?? match[1]);
  return minDelayMs > maxDelayMs ? null : { minDelayMs, maxDelayMs };
}

export function readMockOptions(search: string): MockOptions {
  const params = new URLSearchParams(search);
  const failureRate = parseOptionalNumber(params.get('failureRate') ?? '');
  return {
    ...DEFAULT_MOCK_OPTIONS,
    ...parseDelay(params.get('delay') ?? ''),
    failureRate:
      failureRate !== null && failureRate >= 0 && failureRate <= 1
        ? failureRate
        : DEFAULT_MOCK_OPTIONS.failureRate,
  };
}
