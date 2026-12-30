import { buildImagePath, buildSrcset, CARD_SIZES, IMAGE_WIDTHS } from './image-path.js';
import type { Product } from './types/product.js';

type ImageSource = Pick<Product, 'id' | 'image' | 'imageAlt'>;

const NO_PHOTO = 'no-photo';
const CARD_WIDTH = 640;

function findImageSet({ id, image }: ImageSource): string | null {
  if (image === null) {
    return NO_PHOTO;
  }
  return image === buildImagePath(id, CARD_WIDTH) ? id : null;
}

function showImageSet(image: HTMLImageElement, id: string): void {
  image.srcset = buildSrcset(id, IMAGE_WIDTHS);
  image.sizes = CARD_SIZES;
  image.src = buildImagePath(id, CARD_WIDTH);
}

function showSingleImage(image: HTMLImageElement, path: string): void {
  image.removeAttribute('srcset');
  image.src = path;
}

export function showCardImage(image: HTMLImageElement, item: ImageSource): void {
  const set = findImageSet(item);
  image.addEventListener('error', () => showImageSet(image, NO_PHOTO), { once: true });
  image.alt = item.imageAlt ?? 'Фото товару ще не додано';
  if (set === null) {
    showSingleImage(image, item.image ?? '');
  } else {
    showImageSet(image, set);
  }
}
