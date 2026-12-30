// @vitest-environment node
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { includePartials, markCurrentPage, readPartial } from '../../html-partials.js';

const PARTIALS = new Map([
  [
    'nav.html',
    '<a href="%BASE_URL%index.html">Каталог</a><a href="%BASE_URL%about.html">Про проєкт</a>',
  ],
]);

function load(name: string): string {
  const partial = PARTIALS.get(name);
  if (partial === undefined) {
    throw new Error(`Немає фрагмента ${name}`);
  }
  return partial;
}

describe('includePartials', () => {
  it('підставляє фрагмент і позначає лише поточну сторінку', () => {
    expect(includePartials('<body><!-- include: nav.html --></body>', 'about.html', load)).toBe(
      '<body><a href="%BASE_URL%index.html">Каталог</a><a href="%BASE_URL%about.html" aria-current="page">Про проєкт</a></body>',
    );
  });

  it('не змінює сторінку без директив', () => {
    const html = '<p><a href="index.html">Каталог</a></p>';
    expect(includePartials(html, 'index.html', load)).toBe(html);
  });

  it('зупиняється, якщо фрагмента немає', () => {
    expect(() => includePartials('<!-- include: no.html -->', 'index.html', load)).toThrow(
      'no.html',
    );
  });

  it('не приймає шлях у директиві', () => {
    const html = '<!-- include: ../secret.html -->';
    expect(includePartials(html, 'index.html', load)).toBe(html);
  });
});

it('markCurrentPage не чіпає інших посилань', () => {
  expect(markCurrentPage('<a href="%BASE_URL%about.html">', 'index.html')).toBe(
    '<a href="%BASE_URL%about.html">',
  );
});

it('readPartial читає файл фрагмента', () => {
  const directory = resolve(import.meta.dirname, '../../partials');
  expect(readPartial(directory, 'site-footer.html')).toMatch(/^<footer/);
  expect(() => readPartial(directory, 'no.html')).toThrow('ENOENT');
});
