import { describe, expect, it } from 'vitest';
import { setSafeHref, toSafeUrl } from '../src/safe-url.js';

const BASE = 'https://example.com/shop/index.html';

describe('toSafeUrl', () => {
  it.each([
    'javascript:alert(1)',
    'JavaScript:alert(1)',
    ' javascript:alert(1)',
    'java\nscript:alert(1)',
    'data:text/html,<b>1</b>',
    'https://',
  ])('відхиляє %j', (value) => {
    expect(toSafeUrl(value, BASE)).toBeNull();
  });

  it.each([
    ['https://example.org/a.jpg', 'https://example.org/a.jpg'],
    ['http://localhost:3000/a.jpg', 'http://localhost:3000/a.jpg'],
    ['images/item-1.webp', 'https://example.com/shop/images/item-1.webp'],
    ['details.html?id=<b>', 'https://example.com/shop/details.html?id=%3Cb%3E'],
  ])('приймає %j', (value, expected) => {
    expect(toSafeUrl(value, BASE)).toBe(expected);
  });
});

describe('setSafeHref', () => {
  function createLink(): HTMLAnchorElement {
    const link = document.createElement('a');
    link.textContent = 'Скакалка';
    document.body.replaceChildren(link);
    return link;
  }

  it('записує безпечну адресу', () => {
    const link = createLink();
    setSafeHref(link, 'details.html?id=item-5');
    expect(link.href).toContain('/details.html?id=item-5');
  });

  it('залишає текст замість посилання з небезпечною адресою', () => {
    setSafeHref(createLink(), 'javascript:alert(1)');
    expect(document.querySelector('a')).toBeNull();
    expect(document.body.textContent).toBe('Скакалка');
  });
});
