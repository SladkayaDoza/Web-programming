import { loadDetails } from './details-loader.js';
import { renderDetails, renderNotFound } from './details.js';
import type { DetailsTemplates } from './details.js';
import { NotFoundError } from './errors.js';
import { REQUEST_TIMEOUT_MS } from './latest-request.js';
import type { ProductService } from './product-service.js';

export interface DetailsView {
  container: HTMLElement;
  breadcrumb: HTMLElement;
  status: HTMLElement;
  feedback: HTMLElement;
  templates: DetailsTemplates;
}

function setPageTitle({ breadcrumb }: DetailsView, title: string): void {
  document.title = `${title} - SPRT`;
  breadcrumb.textContent = title;
}

function showNotFound(view: DetailsView): void {
  setPageTitle(view, 'Позицію не знайдено');
  renderNotFound(view.container, view.templates.notFound);
}

export async function showDetailsPage(
  service: ProductService,
  view: DetailsView,
  id: string | null,
): Promise<void> {
  if (id === null) {
    showNotFound(view);
    return;
  }
  const startedAt = performance.now();
  view.status.textContent = 'Завантаження...';
  try {
    const data = await loadDetails(service, id, AbortSignal.timeout(REQUEST_TIMEOUT_MS));
    setPageTitle(view, data.item.title);
    renderDetails(view.container, data, view.templates);
    view.feedback.hidden = false;
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    console.info(`Сторінку товару завантажено за ${Math.round(performance.now() - startedAt)} мс`);
  } catch (error) {
    if (error instanceof NotFoundError) {
      showNotFound(view);
    } else {
      setPageTitle(view, 'Помилка завантаження');
      view.container.replaceChildren(document.importNode(view.templates.error.content, true));
      console.error(error);
    }
  } finally {
    view.status.textContent = '';
  }
}
