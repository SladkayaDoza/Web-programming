import { findField } from './form-fields.js';
import { parseOptionalNumber, readFile, readText } from './form-values.js';
import { isCategory } from './guards.js';
import type { NewProduct, Product } from './types/product.js';

export type ParseResult = { ok: true; item: NewProduct } | { ok: false; field: keyof NewProduct };

function normalizeSpaces(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

function toNullable(text: string): string | null {
  return text === '' ? null : text;
}

export function formDataToItem(
  data: FormData,
  current: Pick<Product, 'image' | 'variants'>,
): ParseResult {
  const category = readText(data, 'category');
  if (!isCategory(category)) {
    return { ok: false, field: 'category' };
  }
  const price = parseOptionalNumber(readText(data, 'price'));
  if (price === null) {
    return { ok: false, field: 'price' };
  }
  const file = readFile(data, 'image');
  return {
    ok: true,
    item: {
      title: normalizeSpaces(readText(data, 'title')),
      sku: readText(data, 'sku'),
      category,
      price,
      addedAt: readText(data, 'addedAt'),
      image: file === null ? current.image : `images/${file.name}`,
      imageAlt: toNullable(normalizeSpaces(readText(data, 'imageAlt'))),
      description: normalizeSpaces(readText(data, 'description')),
      inStock: data.has('inStock'),
      variants: current.variants,
    },
  };
}

export function fillForm(form: HTMLFormElement, item: Product): void {
  for (const [name, value] of Object.entries(item)) {
    const field = findField(form, name);
    if (field === undefined) {
      continue;
    }
    if (field instanceof HTMLInputElement && field.type === 'checkbox') {
      field.checked = value === true;
    } else {
      field.value = field.type === 'file' || value === null ? '' : String(value);
    }
  }
}
