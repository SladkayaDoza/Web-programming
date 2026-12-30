import { expect, it } from 'vitest';
import { diffItem, EDITABLE_FIELDS, isEmptyPatch } from '../src/item-diff.js';
import { NEW_ITEM } from './helpers.js';

const original = { id: 'a1b2', ...NEW_ITEM };

it('не знаходить різниці в однакових товарах', () => {
  expect(isEmptyPatch(diffItem(original, structuredClone(NEW_ITEM)))).toBe(true);
});

it('повертає лише змінені поля', () => {
  expect(diffItem(original, { ...NEW_ITEM, price: 300 })).toEqual({ price: 300 });
});

it('порівнює варіанти за вмістом', () => {
  const variants = [{ name: 'М', feature: 'середній', price: 250 }];
  expect(diffItem(original, { ...NEW_ITEM, variants })).toEqual({ variants });
});

it('перевіряє всі поля, крім id', () => {
  expect(EDITABLE_FIELDS.toSorted()).toEqual(Object.keys(NEW_ITEM).toSorted());
});
