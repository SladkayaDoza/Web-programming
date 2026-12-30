import { describeError } from './load-state.js';

export function setPending(form: HTMLFormElement, isPending: boolean): void {
  form.setAttribute('aria-busy', String(isPending));
  for (const element of form.elements) {
    if (element instanceof HTMLButtonElement) {
      element.disabled = isPending;
    }
  }
}

export async function runFormAction(
  form: HTMLFormElement,
  status: HTMLElement,
  pendingText: string,
  action: () => Promise<string>,
): Promise<void> {
  setPending(form, true);
  status.textContent = pendingText;
  try {
    status.textContent = await action();
  } catch (error) {
    status.textContent = describeError(error).message;
    console.error(error);
  } finally {
    setPending(form, false);
    status.focus();
  }
}
