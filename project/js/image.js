import { buildSrcset } from './format.js';
const NO_PHOTO = 'images/no-photo-800.jpg';
function setSource(image, path) {
    image.srcset = buildSrcset(path);
    image.src = path;
}
export function showImage(image, path, alt) {
    const sources = image.closest('picture')?.querySelectorAll('source') ?? [];
    const imagePath = path ?? NO_PHOTO;
    for (const source of sources) {
        if (imagePath.endsWith('-800.jpg')) {
            source.srcset = imagePath.replace('.jpg', source.dataset.extension ?? '.jpg');
        }
        else {
            source.remove();
        }
    }
    image.addEventListener('error', () => {
        sources.forEach((source) => source.remove());
        setSource(image, NO_PHOTO);
    }, { once: true });
    setSource(image, imagePath);
    image.alt = alt ?? 'Фото товару ще не додано';
}
//# sourceMappingURL=image.js.map