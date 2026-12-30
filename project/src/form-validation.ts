import { requireClosest, requireElement } from './dom.js';
import { findField, getFields, isFormField } from './form-fields.js';
import type { FormField } from './form-fields.js';
import { getNativeMessage } from './messages.js';
import type { RuleMap, ValidationContext, Validator } from './types/validation.js';

export interface FieldError {
  field: FormField;
  message: string;
}

export interface ValidationOptions {
  rules: RuleMap;
  summary: HTMLElement;
  dependencies?: ReadonlyMap<string, string>;
  getContext: () => ValidationContext;
  onValid: (data: FormData) => void;
  onReset?: (event: Event) => void;
}

const CHANGE_TYPES: readonly string[] = ['radio', 'checkbox', 'select-one', 'file'];

export function getRules(rules: RuleMap, name: string): readonly Validator[] {
  return rules.get(name) ?? [];
}

export function validateField(
  field: FormField,
  rules: RuleMap,
  context: ValidationContext,
): string {
  field.setCustomValidity('');
  const nativeMessage = getNativeMessage(field);
  if (nativeMessage !== '') {
    return nativeMessage;
  }
  for (const rule of getRules(rules, field.name)) {
    const message = rule(field.value, context);
    if (message !== '') {
      field.setCustomValidity(message);
      return message;
    }
  }
  return '';
}

function getErrorTarget(field: FormField): HTMLElement {
  return field.type === 'radio' ? requireClosest(field, 'fieldset', HTMLFieldSetElement) : field;
}

function getErrorElement(field: FormField): HTMLElement {
  const row = requireClosest(field, 'fieldset[role="radiogroup"], .form__row', HTMLElement);
  return requireElement('.form__error', HTMLElement, row);
}

function hasShownError(field: FormField): boolean {
  return getErrorTarget(field).getAttribute('aria-invalid') === 'true';
}

export function showFieldError(field: FormField, message: string): void {
  getErrorElement(field).textContent = message;
  getErrorTarget(field).setAttribute('aria-invalid', 'true');
}

export function clearFieldError(field: FormField): void {
  getErrorElement(field).textContent = '';
  getErrorTarget(field).removeAttribute('aria-invalid');
}

function updateFieldError(field: FormField, rules: RuleMap, context: ValidationContext): string {
  const message = validateField(field, rules, context);
  if (message === '') {
    clearFieldError(field);
  } else {
    showFieldError(field, message);
  }
  return message;
}

function getCheckedFields(form: HTMLFormElement): FormField[] {
  const fields = getFields(form).filter((field) => field.willValidate && field.name !== '');
  return fields.filter(
    (field, index) => fields.findIndex(({ name }) => name === field.name) === index,
  );
}

export function validateForm(
  form: HTMLFormElement,
  rules: RuleMap,
  context: ValidationContext,
): FieldError[] {
  return getCheckedFields(form)
    .map((field) => ({ field, message: updateFieldError(field, rules, context) }))
    .filter(({ message }) => message !== '');
}

function getFieldName(field: FormField): string {
  const label =
    field.type === 'radio'
      ? requireElement('legend', HTMLLegendElement, getErrorTarget(field))
      : field.labels?.[0];
  return label?.textContent ?? field.name;
}

function createErrorItem({ field, message }: FieldError): HTMLLIElement {
  const link = document.createElement('a');
  link.className = 'form__summary-link';
  link.href = `#${field.id}`;
  link.textContent = `${getFieldName(field)}: ${message}`;
  const item = document.createElement('li');
  item.append(link);
  return item;
}

export function renderErrorSummary(summary: HTMLElement, errors: readonly FieldError[]): void {
  const title = document.createElement('p');
  title.className = 'form__summary-title';
  title.textContent = `У формі є помилки: ${errors.length}`;
  const list = document.createElement('ul');
  list.append(...errors.map(createErrorItem));
  summary.replaceChildren(title, list);
  summary.hidden = false;
  summary.focus();
}

export function clearErrors(form: HTMLFormElement, summary: HTMLElement): void {
  getCheckedFields(form).forEach(clearFieldError);
  summary.hidden = true;
}

export function setupValidation(form: HTMLFormElement, options: ValidationOptions): void {
  const { rules, summary, dependencies, getContext, onValid, onReset } = options;
  const update = (field: FormField): string => updateFieldError(field, rules, getContext());

  form.noValidate = true;

  form.addEventListener('input', ({ target }) => {
    if (isFormField(target) && target.willValidate && hasShownError(target)) {
      update(target);
    }
  });

  form.addEventListener('change', ({ target }) => {
    if (!isFormField(target)) {
      return;
    }
    if (CHANGE_TYPES.includes(target.type)) {
      update(target);
    }
    const dependentName = dependencies?.get(target.name);
    const dependent = dependentName === undefined ? undefined : findField(form, dependentName);
    if (dependent !== undefined && hasShownError(dependent)) {
      update(dependent);
    }
  });

  form.addEventListener('focusout', ({ target, relatedTarget }) => {
    const isTextField =
      isFormField(target) && target.willValidate && !CHANGE_TYPES.includes(target.type);
    if (isTextField && !(relatedTarget instanceof HTMLButtonElement)) {
      update(target);
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const errors = validateForm(form, rules, getContext());
    if (errors.length > 0) {
      renderErrorSummary(summary, errors);
      return;
    }
    summary.hidden = true;
    onValid(new FormData(form));
  });

  form.addEventListener('reset', (event) => {
    clearErrors(form, summary);
    onReset?.(event);
  });
}
