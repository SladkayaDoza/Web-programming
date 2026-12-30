import { requireElement } from './dom.js';
import {
  buildImagePath,
  buildSrcset,
  CARD_SIZES,
  IMAGE_WIDTHS,
  SQUARE_WIDTHS,
} from './image-path.js';
import { toSafeUrl } from './safe-url.js';
import type { Product } from './types/product.js';

type ImageSource = Pick<Product, 'id' | 'image' | 'imageAlt'>;

const NO_PHOTO = 'no-photo';
const CARD_WIDTH = 640;

function findImageSet({ id, image }: ImageSource): string | null {
  if (image === null || toSafeUrl(image, document.baseURI) === null) {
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

export function showCardImage(image: HTMLImageElement, item: ImageSource, isFirst: boolean): void {
  const set = findImageSet(item);
  image.loading = isFirst ? 'eager' : 'lazy';
  image.fetchPriority = isFirst ? 'high' : 'auto';
  image.addEventListener(
    'error',
    () => {
      showImageSet(image, NO_PHOTO);
    },
    { once: true },
  );
  image.alt = item.imageAlt ?? 'Фото товару ще не додано';
  if (set === null) {
    showSingleImage(image, item.image ?? '');
  } else {
    showImageSet(image, set);
  }
}

export function showPicture(picture: HTMLPictureElement, item: ImageSource): void {
  const image = requireElement('img', HTMLImageElement, picture);
  const wide = requireElement('source[media]', HTMLSourceElement, picture);
  const square = requireElement('source:not([media])', HTMLSourceElement, picture);
  const set = findImageSet(item);
  const showSources = (id: string): void => {
    wide.srcset = buildSrcset(id, IMAGE_WIDTHS);
    square.srcset = buildSrcset(`${id}-square`, SQUARE_WIDTHS);
    picture.prepend(wide, square);
    image.src = buildImagePath(`${id}-square`, SQUARE_WIDTHS[0]);
  };
  image.addEventListener(
    'error',
    () => {
      showSources(NO_PHOTO);
    },
    { once: true },
  );
  image.alt = item.imageAlt ?? 'Фото товару ще не додано';
  if (set === null) {
    wide.remove();
    square.remove();
    showSingleImage(image, item.image ?? '');
  } else {
    showSources(set);
  }
}
