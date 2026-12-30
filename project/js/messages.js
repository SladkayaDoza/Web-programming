import { formatDate, formatSymbolCount, minLengthMessage } from './format.js';
const isDate = (field) => field.type === 'date';
function getLimit(field, name) {
    const limit = field instanceof HTMLInputElement ? field[name] : '';
    return isDate(field) ? formatDate(limit) : limit;
}
const MESSAGES = new Map([
    ['badInput', (field) => (isDate(field) ? 'Введіть дату повністю' : 'Введіть число')],
    ['valueMissing', (field) => field.dataset.requiredMessage ?? 'Заповніть це поле'],
    ['typeMismatch', () => 'Введіть адресу у форматі name@example.com'],
    ['patternMismatch', (field) => field.dataset.patternMessage ?? 'Введіть значення у правильному форматі'],
    ['tooShort', (field) => (field instanceof HTMLSelectElement ? '' : minLengthMessage(field.minLength))],
    ['tooLong', (field) => (field instanceof HTMLSelectElement
            ? ''
            : `Введіть не більше ${formatSymbolCount(field.maxLength)}`)],
    ['rangeUnderflow', (field) => (isDate(field)
            ? `Вкажіть дату не раніше ${getLimit(field, 'min')}`
            : `Введіть число не менше ${getLimit(field, 'min')}`)],
    ['rangeOverflow', (field) => (isDate(field)
            ? `Вкажіть дату не пізніше ${getLimit(field, 'max')}`
            : `Введіть число не більше ${getLimit(field, 'max')}`)],
    ['stepMismatch', (field) => `Введіть число з точністю до ${getLimit(field, 'step')}`],
]);
export function getNativeMessage(field) {
    for (const [key, createMessage] of MESSAGES) {
        if (field.validity[key]) {
            return createMessage(field);
        }
    }
    return '';
}
//# sourceMappingURL=messages.js.map