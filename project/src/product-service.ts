import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { ProductPatch } from './types/product-patch.js';
import type { Category, NewProduct, Product } from './types/product.js';
import type { Review } from './types/review.js';

export interface ProductService {
  getItems(signal?: AbortSignal): Promise<readonly Product[]>;
  getItem(id: string, signal?: AbortSignal): Promise<Product>;
  getItemsByCategory(category: Category, signal?: AbortSignal): Promise<readonly Product[]>;
  searchItems(query: string, signal?: AbortSignal): Promise<readonly Product[]>;
  getPage(query: CatalogQuery, signal?: AbortSignal): Promise<Page<Product>>;
  getReviews(itemId: string, signal?: AbortSignal): Promise<readonly Review[]>;
  createItem(item: NewProduct, signal?: AbortSignal): Promise<Product>;
  updateItem(id: string, patch: ProductPatch, signal?: AbortSignal): Promise<Product>;
  deleteItem(id: string, signal?: AbortSignal): Promise<void>;
}
