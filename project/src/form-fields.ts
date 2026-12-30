export type FormField = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export function isFormField(target: EventTarget | null): target is FormField {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLSelectElement ||
    target instanceof HTMLTextAreaElement
  );
}

export function getFields(form: HTMLFormElement): FormField[] {
  return Array.from(form.elements).filter(isFormField);
}

export function findField(form: HTMLFormElement, name: string): FormField | undefined {
  return getFields(form).find((field) => field.name === name);
}

export function setFieldValue(form: HTMLFormElement, name: string, value: string): void {
  const field = form.elements.namedItem(name);
  if (field instanceof RadioNodeList || isFormField(field)) {
    field.value = value;
  }
}
