import { normalize } from './collection.js';
import { categoryLabel, minLengthMessage } from './format.js';
const SKU_PREFIXES = { balls: 'BL', fitness: 'FT', running: 'RN', swimming: 'SW' };
const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.webp', '.avif'];
export function validateTrimmedLength(minLength) {
    return (value) => (value !== '' && value.trim().length < minLength ? minLengthMessage(minLength) : '');
}
export function validateTitleUnique(value, { items, currentId }) {
    const title = normalize(value);
    const isDuplicate = items.some((item) => item.id !== currentId && normalize(item.title) === title);
    return isDuplicate ? 'Товар із такою назвою вже є в каталозі' : '';
}
export function validateSkuPrefix(value, { category }) {
    if (category === null || value.startsWith(`${SKU_PREFIXES[category]}-`)) {
        return '';
    }
    return `Для категорії "${categoryLabel(category)}" артикул починається з ${SKU_PREFIXES[category]}`;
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
    title: [validateTrimmedLength(2), validateTitleUnique],
    sku: [validateSkuPrefix, validateSkuUnique],
    addedAt: [validateNotInFuture],
    image: [validateImageFormat],
    imageAlt: [validateImageAlt],
    description: [validateTrimmedLength(10)],
};
export const FEEDBACK_RULES = {
    userName: [validateTrimmedLength(2)],
    comment: [validateTrimmedLength(10)],
};
export const ITEM_RULE_MAP = new Map(Object.entries(ITEM_RULES));
export const FEEDBACK_RULE_MAP = new Map(Object.entries(FEEDBACK_RULES));
//# sourceMappingURL=validators.js.map