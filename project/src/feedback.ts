import { requireElement } from './dom.js';
import { setupValidation } from './form-validation.js';
import type { ValidationContext } from './types/validation.js';
import { FEEDBACK_RULE_MAP } from './validators.js';

const form = requireElement('#feedback-form', HTMLFormElement);
const status = requireElement('#feedback-status', HTMLParagraphElement);

const context: ValidationContext = {
  items: [],
  currentId: null,
  today: '',
  category: null,
  hasImage: false,
};

form.addEventListener('input', () => {
  status.textContent = '';
});

setupValidation(form, {
  rules: FEEDBACK_RULE_MAP,
  summary: requireElement('#feedback-form-summary', HTMLDivElement),
  getContext: () => context,
  onValid: () => {
    form.reset();
    status.textContent =
      'Дякуємо! Форму заповнено правильно. Вона навчальна, тому відгук не надіслано й не збережено.';
  },
});
