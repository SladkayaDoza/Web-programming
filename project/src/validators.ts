import { normalize } from './collection.js';
import { categoryLabel, minLengthMessage } from './format.js';
import type { Feedback } from './types/feedback.js';
import type { Category, NewProduct } from './types/product.js';
import type { RuleMap, ValidationContext, Validator } from './types/validation.js';

const SKU_PREFIXES: Record<Category, string> = {
  balls: 'BL',
  fitness: 'FT',
  running: 'RN',
  swimming: 'SW',
};
const IMAGE_EXTENSIONS: readonly string[] = ['.jpg', '.jpeg', '.webp', '.avif'];

export function validateTrimmedLength(minLength: number): Validator {
  return (value) =>
    value !== '' && value.trim().length < minLength ? minLengthMessage(minLength) : '';
}

export function validateTitleUnique(
  value: string,
  { items, currentId }: ValidationContext,
): string {
  const title = normalize(value);
  const isDuplicate = items.some(
    (item) => item.id !== currentId && normalize(item.title) === title,
  );
  return isDuplicate ? 'Товар із такою назвою вже є в каталозі' : '';
}

export function validateSkuPrefix(value: string, { category }: ValidationContext): string {
  if (category === null || value.startsWith(`${SKU_PREFIXES[category]}-`)) {
    return '';
  }
  return `Для категорії "${categoryLabel(category)}" артикул починається з ${SKU_PREFIXES[category]}`;
}

export function validateSkuUnique(value: string, { items, currentId }: ValidationContext): string {
  const isDuplicate = items.some((item) => item.id !== currentId && item.sku === value);
  return isDuplicate ? 'Товар із таким артикулом уже є в каталозі' : '';
}

export function validateNotInFuture(value: string, { today }: ValidationContext): string {
  return value > today ? 'Дата не може бути в майбутньому' : '';
}

export function validateImageFormat(value: string): string {
  const name = value.toLowerCase();
  return value === '' || IMAGE_EXTENSIONS.some((extension) => name.endsWith(extension))
    ? ''
    : 'Оберіть зображення JPG, WebP або AVIF';
}

export function validateImageAlt(value: string, { hasImage }: ValidationContext): string {
  return hasImage && value.trim() === '' ? 'Опишіть, що видно на обраному зображенні' : '';
}

export const ITEM_RULES = {
  title: [validateTrimmedLength(2), validateTitleUnique],
  sku: [validateSkuPrefix, validateSkuUnique],
  addedAt: [validateNotInFuture],
  image: [validateImageFormat],
  imageAlt: [validateImageAlt],
  description: [validateTrimmedLength(10)],
} satisfies Partial<Record<keyof NewProduct, readonly Validator[]>>;

export const FEEDBACK_RULES = {
  userName: [validateTrimmedLength(2)],
  comment: [validateTrimmedLength(10)],
} satisfies Partial<Record<keyof Feedback, readonly Validator[]>>;

export const ITEM_RULE_MAP: RuleMap = new Map(Object.entries(ITEM_RULES));
export const FEEDBACK_RULE_MAP: RuleMap = new Map(Object.entries(FEEDBACK_RULES));
