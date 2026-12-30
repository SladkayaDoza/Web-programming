import { isCategory } from './guards.js';
import { RATINGS } from './types/feedback.js';
export function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function isStringOrNull(value) {
    return typeof value === 'string' || value === null;
}
function isRating(value) {
    return RATINGS.some((rating) => rating === value);
}
function isVariant(value) {
    return isRecord(value)
        && typeof value.name === 'string'
        && typeof value.feature === 'string'
        && typeof value.price === 'number';
}
export function isProduct(value) {
    return isRecord(value)
        && typeof value.id === 'string'
        && typeof value.title === 'string'
        && typeof value.sku === 'string'
        && typeof value.category === 'string'
        && isCategory(value.category)
        && typeof value.price === 'number'
        && typeof value.addedAt === 'string'
        && isStringOrNull(value.image)
        && isStringOrNull(value.imageAlt)
        && typeof value.description === 'string'
        && typeof value.inStock === 'boolean'
        && Array.isArray(value.variants)
        && value.variants.every(isVariant);
}
export function isReview(value) {
    return isRecord(value)
        && typeof value.id === 'string'
        && typeof value.itemId === 'string'
        && typeof value.userName === 'string'
        && isRating(value.rating)
        && typeof value.comment === 'string'
        && typeof value.createdAt === 'string';
}
export function parseList(json, isItem) {
    const data = JSON.parse(json);
    if (!Array.isArray(data)) {
        return [];
    }
    const values = data;
    return values.filter(isItem);
}
export function parseOne(json, isItem) {
    const data = JSON.parse(json);
    return isItem(data) ? data : null;
}
//# sourceMappingURL=parse.js.map