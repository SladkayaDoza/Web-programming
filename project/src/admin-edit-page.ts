import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import { requireElement } from './dom.js';
import type { EditView } from './edit-view.js';
import { showEditPage } from './item-editor.js';
import { readMockOptions } from './mock-service.js';
import { setupSiteHeader } from './site-header.js';

const pageUrl = new URL(window.location.href);
const service = createService(readDataSource(pageUrl), readMockOptions(pageUrl.search));
const view: EditView = {
  content: requireElement('#edit-content', HTMLDivElement),
  breadcrumb: requireElement('.breadcrumbs [aria-current="page"]', HTMLLIElement),
  title: requireElement('#edit-title', HTMLHeadingElement),
  status: requireElement('#edit-status', HTMLParagraphElement),
  error: requireElement('#edit-error', HTMLDivElement),
  errorText: requireElement('#edit-error-text', HTMLParagraphElement),
  retryButton: requireElement('#edit-retry', HTMLButtonElement),
  form: requireElement('#item-form', HTMLFormElement),
  formStatus: requireElement('#item-form-status', HTMLParagraphElement),
  deleteButton: requireElement('#item-delete', HTMLButtonElement),
  dialog: requireElement('#delete-dialog', HTMLDialogElement),
  dialogText: requireElement('#delete-text', HTMLParagraphElement),
  notFound: requireElement('#not-found-template', HTMLTemplateElement),
};
const showPage = (): void => void showEditPage(service, view, pageUrl.searchParams.get('id'));

setupSiteHeader();
view.retryButton.addEventListener('click', showPage);
showPage();
