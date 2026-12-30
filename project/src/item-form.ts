import { requireElement } from './dom.js';
import { formDataToItem } from './form-data.js';
import { findField } from './form-fields.js';
import { setupValidation, showFieldError } from './form-validation.js';
import { toIsoDate } from './format.js';
import { isCategory } from './guards.js';
import type { NewProduct, Product } from './types/product.js';
import { ITEM_RULE_MAP } from './validators.js';

export interface ItemFormOptions {
  getItems: () => readonly Product[];
  getCurrent?: () => Product;
  onSubmit: (item: NewProduct) => void;
  onReset?: (event: Event) => void;
}

function showParseError(form: HTMLFormElement, name: string): void {
  const field = findField(form, name);
  if (field !== undefined) {
    showFieldError(field, 'Значення не підходить, оберіть або введіть інше');
    field.focus();
  }
}

export function setupItemForm(form: HTMLFormElement, options: ItemFormOptions): void {
  const category = requireElement('#item-category', HTMLSelectElement);
  const image = requireElement('#item-image', HTMLInputElement);
  const readCurrent = (): Product | null => options.getCurrent?.() ?? null;

  setupValidation(form, {
    rules: ITEM_RULE_MAP,
    summary: requireElement('#item-form-summary', HTMLDivElement),
    dependencies: new Map([
      ['category', 'sku'],
      ['image', 'imageAlt'],
    ]),
    getContext: () => {
      const current = readCurrent();
      return {
        items: options.getItems(),
        currentId: current?.id ?? null,
        today: toIsoDate(new Date()),
        category: isCategory(category.value) ? category.value : null,
        hasImage: image.value !== '' || (current !== null && current.image !== null),
      };
    },
    onValid: (data) => {
      const result = formDataToItem(data, readCurrent() ?? { image: null, variants: [] });
      if (result.ok) {
        options.onSubmit(result.item);
      } else {
        showParseError(form, result.field);
      }
    },
    onReset: options.onReset,
  });
}
