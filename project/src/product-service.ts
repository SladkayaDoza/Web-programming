import type { Category, Product } from './types/product.js';
import type { Review } from './types/review.js';

export interface ProductService {
  getItems(signal?: AbortSignal): Promise<readonly Product[]>;
  getItem(id: string, signal?: AbortSignal): Promise<Product>;
  getItemsByCategory(category: Category, signal?: AbortSignal): Promise<readonly Product[]>;
  searchItems(query: string, signal?: AbortSignal): Promise<readonly Product[]>;
  getReviews(itemId: string, signal?: AbortSignal): Promise<readonly Review[]>;
}
