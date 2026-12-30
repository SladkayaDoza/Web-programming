import { items } from './data.js';
import { createMockService, readMockOptions } from './mock-service.js';
import type { ProductService } from './product-service.js';
import { reviews } from './reviews-data.js';

export function createService(search: string): ProductService {
  return createMockService(items, reviews, readMockOptions(search));
}
