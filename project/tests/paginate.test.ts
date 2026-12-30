import { expect, it } from 'vitest';
import { paginate } from '../src/paginate.js';

it.each([
  ['першу сторінку', 1, [1, 2], 1],
  ['останню неповну сторінку', 2, [3], 2],
  ['останню замість сторінки за межами', 9, [3], 2],
  ['першу замість нульової', 0, [1, 2], 1],
])('повертає %s', (_label, requested, data, page) => {
  expect(paginate([1, 2, 3], requested, 2)).toEqual({ data, page, pages: 2, total: 3 });
});

it('має одну сторінку для порожнього масиву', () => {
  expect(paginate([], 1, 6)).toEqual({ data: [], page: 1, pages: 1, total: 0 });
});
