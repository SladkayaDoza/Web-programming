import type { ProductPatch } from './types/product-patch.js';
import type { NewProduct, Product } from './types/product.js';

export const EDITABLE_FIELDS: readonly (keyof NewProduct)[] = [
  'title',
  'sku',
  'category',
  'price',
  'addedAt',
  'image',
  'imageAlt',
  'description',
  'inStock',
  'variants',
];

function isSameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- K зв'язує ключ і тип значення поля
function copyField<K extends keyof NewProduct>(
  patch: ProductPatch,
  source: NewProduct,
  key: K,
): void {
  patch[key] = source[key];
}

export function diffItem(original: Product, edited: NewProduct): ProductPatch {
  const patch: ProductPatch = {};
  for (const key of EDITABLE_FIELDS) {
    if (!isSameValue(original[key], edited[key])) {
      copyField(patch, edited, key);
    }
  }
  return patch;
}

export function isEmptyPatch(patch: ProductPatch): boolean {
  return Object.keys(patch).length === 0;
}
