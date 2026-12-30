import { expect, it } from 'vitest';
import { isCardAction } from '../src/actions.js';
import { parseOptionalNumber } from '../src/form-values.js';
import { isCategory, isCategoryFilter, isSortKey } from '../src/guards.js';

it.each([
  ['balls', true],
  ['Balls', false],
  ['all', false],
  ['', false],
])('isCategory: "%s" - %s', (value, expected) => {
  expect(isCategory(value)).toBe(expected);
});

it('приймає "all" лише як значення фільтра', () => {
  expect(isCategoryFilter('all')).toBe(true);
  expect(isCategoryFilter('juice')).toBe(false);
});

it('розрізняє регістр у ключах сортування', () => {
  expect(isSortKey('price-asc')).toBe(true);
  expect(isSortKey('PRICE-ASC')).toBe(false);
});

it('відкидає невідому дію картки', () => {
  expect(isCardAction('favorite')).toBe(true);
  expect(isCardAction(undefined)).toBe(false);
});

it.each([
  ['', null],
  ['   ', null],
  ['дорого', null],
  ['120.50', 120.5],
])('parseOptionalNumber: "%s"', (text, expected) => {
  expect(parseOptionalNumber(text)).toBe(expected);
});
