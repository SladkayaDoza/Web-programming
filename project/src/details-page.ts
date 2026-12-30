import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import { showDetailsPage } from './details-view.js';
import type { DetailsView } from './details-view.js';
import { requireElement } from './dom.js';
import { readMockOptions } from './mock-service.js';
import { showNotice } from './notice.js';
import { setupSiteHeader } from './site-header.js';

const pageUrl = new URL(window.location.href);
const service = createService(readDataSource(pageUrl), readMockOptions(pageUrl.search));
const view: DetailsView = {
  container: requireElement('#details-content', HTMLDivElement),
  breadcrumb: requireElement('.breadcrumbs [aria-current="page"]', HTMLLIElement),
  status: requireElement('#details-status', HTMLParagraphElement),
  feedback: requireElement('#feedback', HTMLElement),
  error: requireElement('#details-error', HTMLDivElement),
  errorText: requireElement('#details-error-text', HTMLParagraphElement),
  retryButton: requireElement('#details-retry', HTMLButtonElement),
  templates: {
    details: requireElement('#details-template', HTMLTemplateElement),
    card: requireElement('#card-template', HTMLTemplateElement),
    notFound: requireElement('#not-found-template', HTMLTemplateElement),
    skeleton: requireElement('#skeleton-template', HTMLTemplateElement),
  },
  lists: setupSiteHeader(),
};
showNotice(requireElement('#notice', HTMLParagraphElement));

const showPage = (): void => void showDetailsPage(service, view, pageUrl.searchParams.get('id'));

view.retryButton.addEventListener('click', () => {
  view.container.focus();
  showPage();
});
showPage();
