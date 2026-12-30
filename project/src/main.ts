import { pushQuery, replaceQuery } from './catalog-history.js';
import { loadCatalog } from './catalog-loader.js';
import { readCatalogQuery, writeCatalogQuery } from './catalog-query.js';
import type { CatalogView } from './catalog-view.js';
import { showCompare } from './compare-view.js';
import type { CompareView } from './compare-view.js';
import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { fillFilterForm, readQueryFromForm } from './filter-form.js';
import { isFormField } from './form-fields.js';
import { createLatestRequest } from './latest-request.js';
import { readMockOptions } from './mock-service.js';
import { showNotice } from './notice.js';
import { readLinkTarget } from './pagination-view.js';
import { setupSiteHeader } from './site-header.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
import type { CatalogQuery } from './types/catalog-query.js';

const SEARCH_DELAY_MS = 250;

const pageUrl = new URL(window.location.href);
const service = createService(readDataSource(pageUrl), readMockOptions(pageUrl.search));
const nextSignal = createLatestRequest();
const form = requireElement('#filters-form', HTMLFormElement);
const queryField = requireElement('#filter-query', HTMLInputElement);
const title = requireElement('#catalog-title', HTMLHeadingElement);
const compareView: CompareView = {
  section: requireElement('#compare', HTMLElement),
  title: requireElement('#compare-title', HTMLHeadingElement),
  status: requireElement('#compare-status', HTMLParagraphElement),
  body: requireElement('#compare-body', HTMLTableSectionElement),
};
const lists = setupSiteHeader(() => {
  updateCompare();
});
const updateCompare = (): void => void showCompare(service, compareView, lists.compare);
const view: CatalogView = {
  list: requireElement('#catalog-list', HTMLUListElement),
  cardTemplate: requireElement('#card-template', HTMLTemplateElement),
  skeletonTemplate: requireElement('#skeleton-template', HTMLTemplateElement),
  stats: requireElement('#stats', HTMLDListElement),
  status: requireElement('#catalog-status', HTMLParagraphElement),
  empty: requireElement('#catalog-empty', HTMLDivElement),
  emptyText: requireElement('#catalog-empty-text', HTMLParagraphElement),
  error: requireElement('#catalog-error', HTMLDivElement),
  errorText: requireElement('#catalog-error-text', HTMLParagraphElement),
  retryButton: requireElement('#catalog-retry', HTMLButtonElement),
  pagination: requireElement('#pagination', HTMLElement),
  lists,
};

let shownAddress = '';

function showCatalog(query: CatalogQuery): void {
  shownAddress = writeCatalogQuery(query);
  void loadCatalog(service, view, query, nextSignal());
}

function openQuery(query: CatalogQuery): void {
  pushQuery(query);
  showCatalog(query);
}

const updateAfterPause = debounce(() => {
  const query = readQueryFromForm(form);
  replaceQuery(query);
  showCatalog(query);
}, SEARCH_DELAY_MS);

form.addEventListener('input', (event) => {
  if (event.target === queryField) {
    updateAfterPause();
  }
});
form.addEventListener('change', (event) => {
  if (isFormField(event.target) && event.target !== queryField) {
    openQuery(readQueryFromForm(form));
  }
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  openQuery(readQueryFromForm(form));
});
form.addEventListener('reset', () => {
  if (view.empty.contains(document.activeElement)) {
    queryField.focus();
  }
  openQuery(DEFAULT_QUERY);
});
view.pagination.addEventListener('click', (event) => {
  const target = readLinkTarget(event);
  if (target !== null) {
    event.preventDefault();
    title.focus();
    openQuery(readCatalogQuery(target.searchParams));
  }
});
view.retryButton.addEventListener('click', () => {
  title.focus();
  showCatalog(readCatalogQuery(new URLSearchParams(window.location.search)));
});

showNotice(requireElement('#notice', HTMLParagraphElement));

function showFromAddress(): void {
  const query = readCatalogQuery(new URLSearchParams(window.location.search));
  fillFilterForm(form, query);
  replaceQuery(query);
  showCatalog(query);
}

window.addEventListener('popstate', () => {
  const query = readCatalogQuery(new URLSearchParams(window.location.search));
  if (writeCatalogQuery(query) !== shownAddress) {
    showFromAddress();
  }
});
showFromAddress();
updateCompare();
