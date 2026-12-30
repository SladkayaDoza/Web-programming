import { describe, expect, it } from 'vitest';
import {
  buildDetailsUrl,
  categoryLabel,
  formatDate,
  formatItemCount,
  formatPrice,
  toIsoDate,
} from '../src/format.js';

describe('formatItemCount', () => {
  it.each([
    [1, '1 товар'],
    [2, '2 товари'],
    [5, '5 товарів'],
    [11, '11 товарів'],
    [21, '21 товар'],
    [1.5, '1.5 товару'],
  ])('узгоджує слово з числом %d', (count, text) => {
    expect(formatItemCount(count)).toBe(text);
  });
});

describe('categoryLabel', () => {
  it.each([
    ['balls', "М'ячі"],
    ['fitness', 'Фітнес'],
    ['running', 'Біг'],
    ['swimming', 'Плавання'],
  ] as const)('має підпис для %s', (category, label) => {
    expect(categoryLabel(category)).toBe(label);
  });
});

describe('дати й ціни', () => {
  it('показує дату українською', () => {
    expect(formatDate('2026-02-14')).toBe('14 лютого 2026 р.');
  });

  it('записує місцеву дату у форматі РРРР-ММ-ДД', () => {
    expect(toIsoDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });

  it('прибирає копійки лише з цілої ціни', () => {
    expect(formatPrice(899)).toMatch(/^899\s\D+$/);
    expect(formatPrice(120.5)).toMatch(/^120,50\s\D+$/);
  });
});

describe('buildDetailsUrl', () => {
  it('кодує ідентифікатор і переносить лише параметри налагодження', () => {
    expect(buildDetailsUrl('a b', 'https://example.com/index.html?source=mock&page=2')).toBe(
      'https://example.com/details.html?source=mock&id=a+b',
    );
  });
});
