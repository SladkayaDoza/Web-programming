import { requireElement } from './dom.js';
import { setupValidation } from './form-validation.js';
import { FEEDBACK_RULES } from './validators.js';
const form = requireElement('#feedback-form');
const summary = requireElement('#feedback-form-summary');
const status = requireElement('#feedback-status');
form.addEventListener('input', () => {
    status.textContent = '';
});
setupValidation(form, {
    rules: FEEDBACK_RULES,
    summary,
    getContext: () => ({}),
    onValid: () => {
        form.reset();
        status.textContent = 'Дякуємо! Відгук перевірено. Після появи сервера він зберігатиметься на сайті.';
    },
});
//# sourceMappingURL=feedback.js.map