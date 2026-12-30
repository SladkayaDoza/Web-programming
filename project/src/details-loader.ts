import type { ProductService } from './product-service.js';
import type { Product } from './types/product.js';
import type { Review } from './types/review.js';

export interface DetailsData {
  item: Product;
  reviews: readonly Review[] | null;
  related: readonly Product[];
}

export async function loadDetails(
  service: ProductService,
  id: string,
  signal?: AbortSignal,
): Promise<DetailsData> {
  const [itemResult, reviewsResult] = await Promise.allSettled([
    service.getItem(id, signal),
    service.getReviews(id, signal),
  ]);
  if (itemResult.status === 'rejected') {
    throw itemResult.reason;
  }
  const item = itemResult.value;
  const sameCategory = await service.getItemsByCategory(item.category, signal);
  return {
    item,
    reviews: reviewsResult.status === 'fulfilled' ? reviewsResult.value : null,
    related: sameCategory.filter((other) => other.id !== item.id),
  };
}
