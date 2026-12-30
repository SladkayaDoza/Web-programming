import { expect, it } from 'vitest';
import { items } from '../src/data.js';
import { buildImagePath, buildSrcset, CARD_SIZES, IMAGE_WIDTHS } from '../src/image-path.js';

it('кодує ідентифікатор у шляху', () => {
  expect(buildImagePath('a b', 320)).toBe('images/a%20b-320.webp');
});

it('перелічує файли від найменшого до найбільшого', () => {
  expect(buildSrcset('item-1', [320, 640])).toBe(
    'images/item-1-320.webp 320w, images/item-1-640.webp 640w',
  );
  expect(IMAGE_WIDTHS).toEqual([320, 480, 640, 960]);
  expect(buildSrcset('item-1', [])).toBe('');
});

it('має ширину картки для кожного макета', () => {
  expect(CARD_SIZES).toBe(
    '(width >= 64rem) 20rem, (width >= 53rem) 33vw, (width >= 36rem) 50vw, calc(100vw - 4rem)',
  );
});

it('збігається зі шляхами в даних', () => {
  const withPhoto = items.filter(({ image }) => image !== null);
  expect(withPhoto).toHaveLength(12);
  expect(withPhoto.every(({ id, image }) => image === buildImagePath(id, 640))).toBe(true);
});
