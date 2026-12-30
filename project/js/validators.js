import { normalize } from './collection.js';
import { categoryLabel } from './format.js';
import { minLengthMessage } from './messages.js';
const SKU_PREFIXES = { balls: 'BL', fitness: 'FT', running: 'RN', swimming: 'SW' };
const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.webp', '.avif'];
export function validateTrimmedLength(value, { minLength }) {
    return value !== '' && value.trim().length < minLength ? minLengthMessage(minLength) : '';
}
export function validateTitleUnique(value, { items, currentId }) {
    const title = normalize(value);
    const isDuplicate = items.some((item) => item.id !== currentId && normalize(item.title) === title);
    return isDuplicate ? 'Товар із такою назвою вже є в каталозі' : '';
}
export function validateSkuPrefix(value, { category }) {
    const prefix = SKU_PREFIXES[category];
    return prefix === undefined || value.startsWith(`${prefix}-`)
        ? ''
        : `Для категорії "${categoryLabel(category)}" артикул починається з ${prefix}`;
}
export function validateSkuUnique(value, { items, currentId }) {
    const isDuplicate = items.some((item) => item.id !== currentId && item.sku === value);
    return isDuplicate ? 'Товар із таким артикулом уже є в каталозі' : '';
}
export function validateNotInFuture(value, { today }) {
    return value > today ? 'Дата не може бути в майбутньому' : '';
}
export function validateImageFormat(value) {
    const name = value.toLowerCase();
    return value === '' || IMAGE_EXTENSIONS.some((extension) => name.endsWith(extension))
        ? ''
        : 'Оберіть зображення JPG, WebP або AVIF';
}
export function validateImageAlt(value, { hasImage }) {
    return hasImage && value.trim() === '' ? 'Опишіть, що видно на обраному зображенні' : '';
}
export const ITEM_RULES = {
    title: [validateTrimmedLength, validateTitleUnique],
    sku: [validateSkuPrefix, validateSkuUnique],
    addedAt: [validateNotInFuture],
    image: [validateImageFormat],
    imageAlt: [validateImageAlt],
    description: [validateTrimmedLength],
};
export const FEEDBACK_RULES = {
    userName: [validateTrimmedLength],
    comment: [validateTrimmedLength],
};
//# sourceMappingURL=validators.js.map