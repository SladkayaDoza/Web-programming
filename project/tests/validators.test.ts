import { describe, expect, it } from 'vitest';
import { items } from '../src/data.js';
import type { ValidationContext } from '../src/types/validation.js';
import {
  validateImageAlt,
  validateImageFormat,
  validateNotInFuture,
  validateSkuPrefix,
  validateSkuUnique,
  validateTitleUnique,
  validateTrimmedLength,
} from '../src/validators.js';

const context: ValidationContext = {
  items,
  currentId: null,
  today: '2026-12-30',
  category: 'fitness',
  hasImage: false,
};

describe('унікальність', () => {
  it('знаходить дублікат назви без урахування регістру', () => {
    expect(validateTitleUnique(" ФУТБОЛЬНИЙ м'яч", context)).not.toBe('');
  });

  it('не вважає товар дублікатом самого себе', () => {
    const editing = { ...context, currentId: 'item-1' };
    expect(validateTitleUnique("Футбольний м'яч", editing)).toBe('');
    expect(validateSkuUnique('BL-001', editing)).toBe('');
  });

  it('знаходить дублікат артикула', () => {
    expect(validateSkuUnique('BL-001', context)).not.toBe('');
  });
});

describe('артикул, дата й довжина', () => {
  it('порівнює артикул з категорією, якщо її обрано', () => {
    expect(validateSkuPrefix('BL-050', context)).toContain('FT');
    expect(validateSkuPrefix('FT-050', context)).toBe('');
    expect(validateSkuPrefix('BL-050', { ...context, category: null })).toBe('');
  });

  it.each([
    ['2026-12-30', true],
    ['2026-12-31', false],
  ])('дата %s не в майбутньому: %s', (date, isValid) => {
    expect(validateNotInFuture(date, context) === '').toBe(isValid);
  });

  it('не рахує пробіли на краях', () => {
    expect(validateTrimmedLength(10)('            ', context)).toContain('10 символів');
    expect(validateTrimmedLength(10)('', context)).toBe('');
  });
});

describe('зображення', () => {
  it.each([
    ['photo.WEBP', true],
    ['photo.png', false],
    ['', true],
  ])('формат "%s" підходить: %s', (name, isValid) => {
    expect(validateImageFormat(name) === '').toBe(isValid);
  });

  it('вимагає опис лише за наявності зображення', () => {
    expect(validateImageAlt(' ', { ...context, hasImage: true })).not.toBe('');
    expect(validateImageAlt('', context)).toBe('');
  });
});
