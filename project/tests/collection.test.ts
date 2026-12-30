import { describe, expect, it } from 'vitest';
import {
  applyFilters,
  calculateStats,
  countByCategory,
  filterByQuery,
  filterByStock,
  lookupItem,
} from '../src/collection.js';
import { items } from '../src/data.js';
import { DEFAULT_STATE } from '../src/types/filter-state.js';
import { getItem } from './helpers.js';

const cheap = getItem('item-11');
const expensive = getItem('item-12');

describe('filterByQuery', () => {
  it('не зважає на регістр і пробіли на краях', () => {
    expect(filterByQuery(items, "  М'ЯЧ ")).toHaveLength(6);
  });

  it('шукає в описі', () => {
    expect(filterByQuery(items, 'басейні').map(({ id }) => id)).toEqual(['item-14']);
  });

  it('повертає всі товари для порожнього запиту', () => {
    expect(filterByQuery(items, ' ')).toHaveLength(items.length);
  });
});

describe('applyFilters', () => {
  it.each([
    ['title-asc', 'item-2'],
    ['price-asc', 'item-11'],
    ['price-desc', 'item-12'],
    ['date-desc', 'item-14'],
  ] as const)('сортує %s', (sort, firstId) => {
    expect(applyFilters(items, { ...DEFAULT_STATE, sort })[0]?.id).toBe(firstId);
  });

  it('сортує за українським алфавітом', () => {
    const titles = applyFilters(items, DEFAULT_STATE).map(({ title }) => title);
    expect(titles).toEqual(titles.toSorted(new Intl.Collator('uk-UA').compare));
  });

  it('поєднує категорію, пошук і наявність', () => {
    const found = applyFilters(items, {
      query: "м'яч",
      category: 'balls',
      sort: 'title-asc',
      inStock: true,
    });
    expect(found).toHaveLength(4);
    expect(found.every((item) => item.inStock && item.category === 'balls')).toBe(true);
  });

  it('не змінює вхідний масив', () => {
    const ids = items.map(({ id }) => id);
    applyFilters(items, { ...DEFAULT_STATE, sort: 'price-asc' });
    expect(items.map(({ id }) => id)).toEqual(ids);
  });
});

describe('filterByStock', () => {
  it('залишає лише товари в наявності', () => {
    expect(filterByStock(items, true).every((item) => item.inStock)).toBe(true);
    expect(filterByStock(items, false)).toHaveLength(items.length);
  });
});

describe('calculateStats', () => {
  it('рахує кількість, середню, найнижчу й найвищу ціну', () => {
    expect(calculateStats([cheap, expensive])).toEqual({
      count: 2,
      average: 1815,
      min: 180,
      max: 3450,
      inStock: 2,
    });
  });

  it('повертає null замість цін для порожнього списку', () => {
    expect(calculateStats([])).toEqual({
      count: 0,
      average: null,
      min: null,
      max: null,
      inStock: 0,
    });
  });
});

describe('countByCategory', () => {
  it('рахує товари кожної категорії, зокрема порожньої', () => {
    expect(countByCategory(items)).toEqual({ balls: 5, fitness: 5, running: 2, swimming: 2 });
    expect(countByCategory([cheap]).running).toBe(0);
  });
});

describe('lookupItem', () => {
  it.each([
    ['item-1', 'found'],
    ['item-99', 'not-found'],
    [null, 'not-found'],
  ])('для %s повертає %s', (id, status) => {
    expect(lookupItem(items, id).status).toBe(status);
  });
});
