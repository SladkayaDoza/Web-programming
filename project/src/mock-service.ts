import { filterByCategory, filterByQuery, findById } from './collection.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { isProduct, isReview, parseList, parseOne } from './parse.js';
import type { ProductService } from './product-service.js';
import type { Product } from './types/product.js';
import type { Review } from './types/review.js';

export interface MockOptions {
  minDelayMs: number;
  maxDelayMs: number;
  failureRate: number;
  random: () => number;
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  minDelayMs: 300,
  maxDelayMs: 1200,
  failureRate: 0,
  random: Math.random,
};

function pickDelay({ minDelayMs, maxDelayMs, random }: MockOptions): number {
  return minDelayMs + random() * (maxDelayMs - minDelayMs);
}

async function respond(body: unknown, options: MockOptions, signal?: AbortSignal): Promise<string> {
  await delay(pickDelay(options), signal);
  if (options.random() < options.failureRate) {
    throw new ServiceError('Сервіс тимчасово недоступний');
  }
  return JSON.stringify(body);
}

export function createMockService(
  items: readonly Product[],
  reviews: readonly Review[],
  options: MockOptions = DEFAULT_MOCK_OPTIONS,
): ProductService {
  return {
    async getItems(signal) {
      return parseList(await respond(items, options, signal), isProduct);
    },
    async getItem(id, signal) {
      const item = parseOne(await respond(findById(items, id) ?? null, options, signal), isProduct);
      if (item === null) {
        throw new NotFoundError(id);
      }
      return item;
    },
    async getItemsByCategory(category, signal) {
      return parseList(await respond(filterByCategory(items, category), options, signal), isProduct);
    },
    async searchItems(query, signal) {
      return parseList(await respond(filterByQuery(items, query), options, signal), isProduct);
    },
    async getReviews(itemId, signal) {
      const found = reviews.filter((review) => review.itemId === itemId);
      return parseList(await respond(found, options, signal), isReview);
    },
  };
}
