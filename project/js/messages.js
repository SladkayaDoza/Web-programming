import { formatDate, formatSymbolCount, minLengthMessage } from './format.js';
const MESSAGES = {
    badInput: (field) => (field.type === 'date' ? 'Введіть дату повністю' : 'Введіть число'),
    valueMissing: (field) => field.dataset.requiredMessage ?? 'Заповніть це поле',
    typeMismatch: () => 'Введіть адресу у форматі name@example.com',
    patternMismatch: (field) => field.dataset.patternMessage,
    tooShort: (field) => minLengthMessage(field.minLength),
    tooLong: (field) => `Введіть не більше ${formatSymbolCount(field.maxLength)}`,
    rangeUnderflow: (field) => (field.type === 'date'
        ? `Вкажіть дату не раніше ${formatDate(field.min)}`
        : `Введіть число не менше ${field.min}`),
    rangeOverflow: (field) => (field.type === 'date'
        ? `Вкажіть дату не пізніше ${formatDate(field.max)}`
        : `Введіть число не більше ${field.max}`),
    stepMismatch: (field) => `Введіть число з точністю до ${field.step}`,
};
export function getNativeMessage(field) {
    const failed = Object.keys(MESSAGES).find((key) => field.validity[key]);
    return failed === undefined ? '' : MESSAGES[failed](field);
}
//# sourceMappingURL=messages.js.map