import { items } from './data.js';
import { createMockService } from './mock-service.js';
import type { ProductService } from './product-service.js';
import { reviews } from './reviews-data.js';

export function createService(): ProductService {
  return createMockService(items, reviews);
}
