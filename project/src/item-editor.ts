import { REQUEST_TIMEOUT_MS } from './config.js';
import { renderEditState } from './edit-view.js';
import type { EditView } from './edit-view.js';
import { NotFoundError } from './errors.js';
import { fillForm } from './form-data.js';
import { runFormAction } from './form-state.js';
import { buildPageUrl } from './format.js';
import { diffItem, isEmptyPatch } from './item-diff.js';
import { setupItemForm } from './item-form.js';
import { describeError } from './load-state.js';
import type { Notice } from './notice.js';
import type { ProductService } from './product-service.js';
import { READ_RETRY, retry } from './retry.js';
import type { Product } from './types/product.js';

function setupEditor(
  service: ProductService,
  view: EditView,
  item: Product,
  items: readonly Product[],
): void {
  const { form, formStatus, dialog } = view;
  let current = item;

  async function runAction(
    pendingText: string,
    action: (signal: AbortSignal) => Promise<string>,
  ): Promise<void> {
    await runFormAction(form, formStatus, pendingText, async () => {
      try {
        return await action(AbortSignal.timeout(REQUEST_TIMEOUT_MS));
      } catch (error) {
        if (error instanceof NotFoundError) {
          renderEditState(view, { status: 'empty' });
          view.content.focus();
        }
        throw error;
      }
    });
  }

  setupItemForm(form, {
    getItems: () => items,
    getCurrent: () => current,
    onSubmit: (edited) => {
      const patch = diffItem(current, edited);
      if (isEmptyPatch(patch)) {
        formStatus.textContent = 'Змін немає';
        return;
      }
      void runAction('Збереження...', async (signal) => {
        current = await service.updateItem(current.id, patch, signal);
        renderEditState(view, { status: 'success', data: current });
        return 'Зміни збережено';
      });
    },
    onReset: (event) => {
      event.preventDefault();
      formStatus.textContent = '';
      fillForm(form, current);
    },
  });
  form.addEventListener('input', () => {
    formStatus.textContent = '';
  });

  view.deleteButton.addEventListener('click', () => {
    view.dialogText.textContent = `Товар "${current.title}" буде видалено. Цю дію не можна скасувати.`;
    dialog.returnValue = '';
    dialog.showModal();
  });
  dialog.addEventListener('close', () => {
    if (dialog.returnValue !== 'confirm') {
      return;
    }
    void runAction('Видалення...', async (signal) => {
      await service.deleteItem(current.id, signal);
      const notice: Notice = 'deleted';
      window.location.assign(buildPageUrl('index.html', { notice }, window.location.href));
      return 'Позицію видалено';
    });
  });
}

export async function showEditPage(
  service: ProductService,
  view: EditView,
  id: string | null,
): Promise<void> {
  if (id === null) {
    renderEditState(view, { status: 'empty' });
    return;
  }
  renderEditState(view, { status: 'loading' });
  try {
    const [item, items] = await retry(() => {
      const signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
      return Promise.all([service.getItem(id, signal), service.getItems(signal)]);
    }, READ_RETRY);
    renderEditState(view, { status: 'success', data: item });
    setupEditor(service, view, item, items);
  } catch (error) {
    if (error instanceof NotFoundError) {
      renderEditState(view, { status: 'empty' });
      return;
    }
    renderEditState(view, { status: 'error', ...describeError(error) });
    console.error(error);
  }
}
