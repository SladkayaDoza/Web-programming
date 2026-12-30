import { REQUEST_TIMEOUT_MS } from './config.js';
import { loadDetails } from './details-loader.js';
import type { DetailsData } from './details-loader.js';
import { renderDetails, renderTemplate } from './details.js';
import type { DetailsTemplates } from './details.js';
import { NotFoundError } from './errors.js';
import { describeError } from './load-state.js';
import type { LoadState } from './load-state.js';
import type { ProductService } from './product-service.js';
import { READ_RETRY, retry } from './retry.js';
import { showProductJsonLd, updatePageMeta } from './seo.js';
import { updateListButtons } from './user-lists.js';
import type { UserLists } from './user-lists.js';

export interface DetailsView {
  container: HTMLElement;
  breadcrumb: HTMLElement;
  status: HTMLElement;
  feedback: HTMLElement;
  error: HTMLElement;
  errorText: HTMLElement;
  retryButton: HTMLButtonElement;
  templates: DetailsTemplates;
  lists: UserLists;
}

function setPageTitle({ breadcrumb }: DetailsView, title: string): void {
  document.title = `${title} - SPRT`;
  breadcrumb.textContent = title;
}

export function renderDetailsState(view: DetailsView, state: LoadState<DetailsData>): void {
  const { container, templates } = view;
  container.setAttribute('aria-busy', String(state.status === 'loading'));
  view.status.textContent = state.status === 'loading' ? 'Завантаження...' : '';
  view.feedback.hidden = state.status !== 'success';
  view.error.hidden = state.status !== 'error';

  switch (state.status) {
    case 'loading':
      renderTemplate(container, templates.skeleton);
      break;
    case 'success':
      setPageTitle(view, state.data.item.title);
      updatePageMeta(state.data.item);
      showProductJsonLd(state.data.item);
      renderDetails(container, state.data, templates);
      updateListButtons(container, view.lists);
      break;
    case 'empty':
      setPageTitle(view, 'Позицію не знайдено');
      renderTemplate(container, templates.notFound);
      break;
    case 'error':
      setPageTitle(view, 'Помилка завантаження');
      container.replaceChildren();
      view.errorText.textContent = state.message;
      view.retryButton.hidden = !state.canRetry;
      break;
    default: {
      const unreachable: never = state;
      throw new Error(`Невідомий стан ${String(unreachable)}`);
    }
  }
}

export async function showDetailsPage(
  service: ProductService,
  view: DetailsView,
  id: string | null,
): Promise<void> {
  if (id === null) {
    renderDetailsState(view, { status: 'empty' });
    return;
  }
  const startedAt = performance.now();
  renderDetailsState(view, { status: 'loading' });
  try {
    const data = await retry(
      () => loadDetails(service, id, AbortSignal.timeout(REQUEST_TIMEOUT_MS)),
      READ_RETRY,
    );
    renderDetailsState(view, { status: 'success', data });
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    console.info(`Сторінку товару завантажено за ${Math.round(performance.now() - startedAt)} мс`);
  } catch (error) {
    if (error instanceof NotFoundError) {
      renderDetailsState(view, { status: 'empty' });
      return;
    }
    renderDetailsState(view, { status: 'error', ...describeError(error) });
    console.error(error);
  }
}
