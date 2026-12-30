import { renderTemplate } from './details.js';
import { fillForm } from './form-data.js';
import type { LoadState } from './load-state.js';
import type { Product } from './types/product.js';

export interface EditView {
  content: HTMLElement;
  breadcrumb: HTMLElement;
  title: HTMLElement;
  status: HTMLElement;
  error: HTMLElement;
  errorText: HTMLElement;
  retryButton: HTMLButtonElement;
  form: HTMLFormElement;
  formStatus: HTMLElement;
  deleteButton: HTMLButtonElement;
  dialog: HTMLDialogElement;
  dialogText: HTMLElement;
  notFound: HTMLTemplateElement;
}

function setPageTitle({ breadcrumb }: EditView, title: string): void {
  document.title = `${title} - SPRT`;
  breadcrumb.textContent = title;
}

export function renderEditState(view: EditView, state: LoadState<Product>): void {
  view.status.textContent = state.status === 'loading' ? 'Завантаження...' : '';
  view.content.setAttribute('aria-busy', String(state.status === 'loading'));
  view.content.hidden = state.status === 'loading' || state.status === 'error';
  view.error.hidden = state.status !== 'error';

  switch (state.status) {
    case 'loading':
      break;
    case 'success':
      view.title.textContent = `Редагування: ${state.data.title}`;
      setPageTitle(view, view.title.textContent);
      fillForm(view.form, state.data);
      break;
    case 'empty':
      setPageTitle(view, 'Позицію не знайдено');
      renderTemplate(view.content, view.notFound);
      break;
    case 'error':
      setPageTitle(view, 'Помилка завантаження');
      view.errorText.textContent = state.message;
      view.retryButton.hidden = !state.canRetry;
      break;
    default: {
      const unreachable: never = state;
      throw new Error(`Невідомий стан ${String(unreachable)}`);
    }
  }
}
