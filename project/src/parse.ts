import { isCategory } from './guards.js';
import { RATINGS } from './types/feedback.js';
import type { Rating } from './types/feedback.js';
import type { Page } from './types/catalog-query.js';
import type { Product, ProductVariant } from './types/product.js';
import type { Review } from './types/review.js';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringOrNull(value: unknown): value is string | null {
  return typeof value === 'string' || value === null;
}

function isRating(value: unknown): value is Rating {
  return RATINGS.some((rating) => rating === value);
}

function isVariant(value: unknown): value is ProductVariant {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    typeof value.feature === 'string' &&
    typeof value.price === 'number'
  );
}

export function isProduct(value: unknown): value is Product {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.sku === 'string' &&
    typeof value.category === 'string' &&
    isCategory(value.category) &&
    typeof value.price === 'number' &&
    typeof value.addedAt === 'string' &&
    isStringOrNull(value.image) &&
    isStringOrNull(value.imageAlt) &&
    typeof value.description === 'string' &&
    typeof value.inStock === 'boolean' &&
    Array.isArray(value.variants) &&
    value.variants.every(isVariant)
  );
}

export function isReview(value: unknown): value is Review {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.itemId === 'string' &&
    typeof value.userName === 'string' &&
    isRating(value.rating) &&
    typeof value.comment === 'string' &&
    typeof value.createdAt === 'string'
  );
}

interface PageResponse {
  first: number;
  prev: number | null;
  pages: number;
  items: number;
  data: unknown[];
}

export function isPageResponse(value: unknown): value is PageResponse {
  return (
    isRecord(value) &&
    typeof value.first === 'number' &&
    (typeof value.prev === 'number' || value.prev === null) &&
    typeof value.pages === 'number' &&
    typeof value.items === 'number' &&
    Array.isArray(value.data)
  );
}

export function parseList<T>(json: string, isItem: (value: unknown) => value is T): T[] {
  const data: unknown = JSON.parse(json);
  if (!Array.isArray(data)) {
    return [];
  }
  const values: readonly unknown[] = data;
  return values.filter(isItem);
}

export function parseOne<T>(json: string, isItem: (value: unknown) => value is T): T | null {
  const data: unknown = JSON.parse(json);
  return isItem(data) ? data : null;
}

export function parsePageResponse<T>(
  json: string,
  isItem: (value: unknown) => value is T,
): Page<T> | null {
  const response: unknown = JSON.parse(json);
  if (!isPageResponse(response)) {
    return null;
  }
  return {
    data: response.data.filter(isItem),
    page: response.prev === null ? response.first : response.prev + 1,
    pages: response.pages,
    total: response.items,
  };
}
