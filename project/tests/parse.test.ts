import { describe, expect, it } from 'vitest';
import { items } from '../src/data.js';
import { isProduct, isReview, parseList, parseOne, parsePageResponse } from '../src/parse.js';
import { reviews } from '../src/reviews-data.js';
import { getItem } from './helpers.js';

const item = getItem('item-1');

describe('isProduct', () => {
  it('приймає всі товари каталогу', () => {
    expect(items.every(isProduct)).toBe(true);
  });

  it.each([
    ['ціна рядком', { price: '65' }],
    ['невідома категорія', { category: 'juice' }],
    ['немає назви', { title: undefined }],
    ['варіант без ціни', { variants: [{ name: 'S', feature: '' }] }],
    ['число замість фото', { image: 5 }],
  ])('відкидає товар: %s', (_label, change) => {
    expect(isProduct({ ...item, ...change })).toBe(false);
  });

  it.each([null, 'текст', [item]])('відкидає інше значення: %s', (value) => {
    expect(isProduct(value)).toBe(false);
  });
});

it('isReview перевіряє оцінку від 1 до 5', () => {
  expect(reviews.every(isReview)).toBe(true);
  expect(isReview({ ...reviews[0], rating: 6 })).toBe(false);
});

describe('розбір відповіді', () => {
  it('відкидає некоректні елементи списку', () => {
    expect(parseList(JSON.stringify([item, { id: 'x' }]), isProduct)).toEqual([item]);
    expect(parseList('{"id":1}', isProduct)).toEqual([]);
  });

  it('повертає null для некоректного товару', () => {
    expect(parseOne('null', isProduct)).toBeNull();
    expect(parseOne(JSON.stringify(item), isProduct)).toEqual(item);
  });

  it('обчислює номер сторінки', () => {
    const response = { first: 1, prev: 1, pages: 2, items: 8, data: [item, { id: 'x' }] };
    expect(parsePageResponse(JSON.stringify(response), isProduct)).toEqual({
      data: [item],
      page: 2,
      pages: 2,
      total: 8,
    });
    expect(parsePageResponse(JSON.stringify({ ...response, prev: null }), isProduct)?.page).toBe(1);
    expect(parsePageResponse('[]', isProduct)).toBeNull();
  });
});
