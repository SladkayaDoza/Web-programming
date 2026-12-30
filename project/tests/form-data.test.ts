import { describe, expect, it } from 'vitest';
import { formDataToItem } from '../src/form-data.js';
import { createFormData } from './helpers.js';

const current = { image: 'images/item-1-640.webp', variants: [] };
const values = {
  title: '  Тенісний   мяч ',
  sku: 'BL-013',
  category: 'balls',
  price: '120.50',
  addedAt: '2026-12-30',
  imageAlt: ' ',
  description: ' Для корту ',
};

describe('formDataToItem', () => {
  it('перетворює поля форми на товар', () => {
    expect(formDataToItem(createFormData(values), current)).toEqual({
      ok: true,
      item: {
        title: 'Тенісний мяч',
        sku: 'BL-013',
        category: 'balls',
        price: 120.5,
        addedAt: '2026-12-30',
        image: 'images/item-1-640.webp',
        imageAlt: null,
        description: 'Для корту',
        inStock: false,
        variants: [],
      },
    });
  });

  it('бере назву нового файлу й стан прапорця', () => {
    const data = createFormData({ ...values, inStock: 'on' });
    data.append('image', new File(['x'], 'ball.webp'));
    const result = formDataToItem(data, current);
    expect(result.ok && [result.item.image, result.item.inStock]).toEqual([
      'images/ball.webp',
      true,
    ]);
  });

  it.each([
    ['category', 'cars'],
    ['price', ''],
  ])('повідомляє про некоректне поле %s', (field, value) => {
    expect(formDataToItem(createFormData({ ...values, [field]: value }), current)).toEqual({
      ok: false,
      field,
    });
  });
});
