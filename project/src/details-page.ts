import { createService } from './create-service.js';
import { showDetailsPage } from './details-view.js';
import type { DetailsView } from './details-view.js';
import { requireElement } from './dom.js';

const view: DetailsView = {
  container: requireElement('#details-content', HTMLDivElement),
  breadcrumb: requireElement('.breadcrumbs [aria-current="page"]', HTMLLIElement),
  status: requireElement('#details-status', HTMLParagraphElement),
  feedback: requireElement('#feedback', HTMLElement),
  templates: {
    details: requireElement('#details-template', HTMLTemplateElement),
    card: requireElement('#card-template', HTMLTemplateElement),
    notFound: requireElement('#not-found-template', HTMLTemplateElement),
    error: requireElement('#error-template', HTMLTemplateElement),
  },
};

const { search } = window.location;
void showDetailsPage(createService(search), view, new URLSearchParams(search).get('id'));
