import { beforeEach, describe, expect, it } from 'vitest';
import { createCard } from '../src/card.js';
import { requireElement } from '../src/dom.js';
import type { Product } from '../src/types/product.js';
import { getItem } from './helpers.js';
import { openPage } from './pages.js';

function render(item: Product, query = '', index = 0): HTMLLIElement {
  return createCard(item, requireElement('#card-template', HTMLTemplateElement), query, index);
}

beforeEach(() => {
  openPage('index');
});

describe('createCard', () => {
  it('заповнює картку даними товару', () => {
    const card = render(getItem('item-1'));
    expect(card.querySelector('.card__title')?.textContent).toBe("Футбольний м'яч");
    expect(card.querySelector('time')?.dateTime).toBe('2026-10-12');
    expect(card.querySelector('data')?.value).toBe('899');
    expect(card.querySelector('.card__stock')?.textContent).toBe('Є в наявності');
    for (const link of card.querySelectorAll('a')) {
      expect(link.href).toContain('details.html?id=item-1');
    }
  });

  it('показує розмітку в назві як текст', () => {
    const title = '<img src=x onerror="alert(1)">';
    const card = render({ ...getItem('item-1'), title });
    expect(card.querySelector('.card__title')?.textContent).toBe(title);
    expect(card.querySelectorAll('img')).toHaveLength(1);
  });

  it('виділяє знайдений фрагмент назви', () => {
    expect(render(getItem('item-1'), "М'ЯЧ").querySelector('mark')?.textContent).toBe("м'яч");
    expect(render(getItem('item-1'), 'трав').querySelector('mark')).toBeNull();
  });

  it('одразу завантажує фото лише перших трьох карток', () => {
    const image = (index: number) => render(getItem('item-1'), '', index).querySelector('img');
    expect(image(2)?.loading).toBe('eager');
    expect(image(3)?.loading).toBe('lazy');
    expect(image(3)?.getAttribute('srcset')).toContain('images/item-1-320.webp 320w');
  });

  it('показує стандартне фото, якщо свого немає або воно не завантажилося', () => {
    expect(render(getItem('item-14')).querySelector('img')?.src).toContain('no-photo-640.webp');
    const image = render({ ...getItem('item-1'), image: 'images/my.jpg' }).querySelector('img');
    expect(image?.src).toContain('images/my.jpg');
    expect(image?.hasAttribute('srcset')).toBe(false);
    image?.dispatchEvent(new Event('error'));
    expect(image?.src).toContain('no-photo-640.webp');
  });

  it('не використовує небезпечну адресу фото', () => {
    const image = render({ ...getItem('item-1'), image: 'javascript:alert(1)' });
    expect(image.querySelector('img')?.src).toContain('no-photo-640.webp');
  });

  it('дає кнопкам назви з назвою товару', () => {
    const button = render(getItem('item-1')).querySelector('[data-action="favorite"]');
    expect(button?.getAttribute('aria-labelledby')).toBe('favorite-item-1 title-item-1');
  });

  it('кидає зрозумілу помилку для неповного шаблону', () => {
    const template = document.createElement('template');
    template.innerHTML = '<li class="catalog__item"><article class="card"></article></li>';
    expect(() => createCard(getItem('item-1'), template)).toThrow('.card__link');
  });
});
