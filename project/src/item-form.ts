import { items } from './data.js';
import { requireElement } from './dom.js';
import { formDataToItem } from './form-data.js';
import { findField } from './form-fields.js';
import { setupValidation, showFieldError } from './form-validation.js';
import { readFile } from './form-values.js';
import { toIsoDate } from './format.js';
import { isCategory } from './guards.js';
import { renderPreview } from './preview.js';
import type { Product } from './types/product.js';
import { ITEM_RULE_MAP } from './validators.js';

export interface ItemFormOptions {
  current: Product | null;
  createId: () => string;
  onReset?: (event: Event) => void;
}

function showParseError(form: HTMLFormElement, name: string): void {
  const field = findField(form, name);
  if (field !== undefined) {
    showFieldError(field, 'Значення не підходить, оберіть або введіть інше');
    field.focus();
  }
}

export function setupItemForm(form: HTMLFormElement, { current, createId, onReset }: ItemFormOptions): void {
  const category = requireElement('#item-category', HTMLSelectElement);
  const image = requireElement('#item-image', HTMLInputElement);
  const preview = requireElement('#preview', HTMLElement);
  const template = requireElement('#card-template', HTMLTemplateElement);

  form.addEventListener('input', () => {
    preview.hidden = true;
  });

  setupValidation(form, {
    rules: ITEM_RULE_MAP,
    summary: requireElement('#item-form-summary', HTMLDivElement),
    dependencies: new Map([['category', 'sku'], ['image', 'imageAlt']]),
    getContext: () => ({
      items,
      currentId: current?.id ?? null,
      today: toIsoDate(new Date()),
      category: isCategory(category.value) ? category.value : null,
      hasImage: image.value !== '' || (current !== null && current.image !== null),
    }),
    onValid: (data) => {
      const result = formDataToItem(data, current ?? { image: null, variants: [] });
      if (result.ok) {
        renderPreview(preview, { id: createId(), ...result.item }, readFile(data, 'image'), template);
      } else {
        showParseError(form, result.field);
      }
    },
    onReset: (event) => {
      preview.hidden = true;
      onReset?.(event);
    },
  });
}
