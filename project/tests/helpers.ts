import { findById } from '../src/collection.js';
import { items } from '../src/data.js';
import type { NewProduct, Product } from '../src/types/product.js';

export const NEW_ITEM: NewProduct = {
  title: 'Еспандер',
  sku: 'FT-010',
  category: 'fitness',
  price: 250,
  addedAt: '2026-12-29',
  image: null,
  imageAlt: null,
  description: 'Гумовий еспандер для рук.',
  inStock: true,
  variants: [],
};

export function getItem(id: string): Product {
  const item = findById(items, id);
  if (item === undefined) {
    throw new Error(`Немає товару ${id}`);
  }
  return item;
}

export function createFormData(values: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) {
    data.append(name, value);
  }
  return data;
}

export async function captureError(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
    return null;
  } catch (error) {
    return error;
  }
}
