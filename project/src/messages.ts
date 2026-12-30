import type { FormField } from './form-fields.js';
import { formatDate, formatSymbolCount, minLengthMessage } from './format.js';

type MessageFactory = (field: FormField) => string;

const isDate = (field: FormField): boolean => field.type === 'date';

function getLimit(field: FormField, name: 'min' | 'max' | 'step'): string {
  const limit = field instanceof HTMLInputElement ? field[name] : '';
  return isDate(field) ? formatDate(limit) : limit;
}

const MESSAGES: ReadonlyMap<keyof ValidityState, MessageFactory> = new Map<
  keyof ValidityState,
  MessageFactory
>([
  ['badInput', (field) => (isDate(field) ? 'Введіть дату повністю' : 'Введіть число')],
  ['valueMissing', (field) => field.dataset.requiredMessage ?? 'Заповніть це поле'],
  ['typeMismatch', () => 'Введіть адресу у форматі name@example.com'],
  [
    'patternMismatch',
    (field) => field.dataset.patternMessage ?? 'Введіть значення у правильному форматі',
  ],
  [
    'tooShort',
    (field) => (field instanceof HTMLSelectElement ? '' : minLengthMessage(field.minLength)),
  ],
  [
    'tooLong',
    (field) =>
      field instanceof HTMLSelectElement
        ? ''
        : `Введіть не більше ${formatSymbolCount(field.maxLength)}`,
  ],
  [
    'rangeUnderflow',
    (field) =>
      isDate(field)
        ? `Вкажіть дату не раніше ${getLimit(field, 'min')}`
        : `Введіть число не менше ${getLimit(field, 'min')}`,
  ],
  [
    'rangeOverflow',
    (field) =>
      isDate(field)
        ? `Вкажіть дату не пізніше ${getLimit(field, 'max')}`
        : `Введіть число не більше ${getLimit(field, 'max')}`,
  ],
  ['stepMismatch', (field) => `Введіть число з точністю до ${getLimit(field, 'step')}`],
]);

export function getNativeMessage(field: FormField): string {
  for (const [key, createMessage] of MESSAGES) {
    if (field.validity[key]) {
      return createMessage(field);
    }
  }
  return '';
}
