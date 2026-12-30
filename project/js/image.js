import { buildImagePath, buildSrcset, CARD_SIZES, IMAGE_WIDTHS } from './image-path.js';
const NO_PHOTO = 'no-photo';
const CARD_WIDTH = 640;
function findImageSet({ id, image }) {
    if (image === null) {
        return NO_PHOTO;
    }
    return image === buildImagePath(id, CARD_WIDTH) ? id : null;
}
function showImageSet(image, id) {
    image.srcset = buildSrcset(id, IMAGE_WIDTHS);
    image.sizes = CARD_SIZES;
    image.src = buildImagePath(id, CARD_WIDTH);
}
function showSingleImage(image, path) {
    image.removeAttribute('srcset');
    image.src = path;
}
export function showCardImage(image, item) {
    const set = findImageSet(item);
    image.addEventListener('error', () => showImageSet(image, NO_PHOTO), { once: true });
    image.alt = item.imageAlt ?? 'Фото товару ще не додано';
    if (set === null) {
        showSingleImage(image, item.image ?? '');
    }
    else {
        showImageSet(image, set);
    }
}
//# sourceMappingURL=image.js.map