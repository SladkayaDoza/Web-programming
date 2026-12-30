import { handleCatalogClick } from './actions.js';
import { loadCatalog } from './catalog-loader.js';
import type { CatalogView } from './catalog-view.js';
import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { buildFilterUrl, fillFilterForm, parseFilterState, readFilterState } from './filters.js';
import { isFormField } from './form-fields.js';
import { createLatestRequest } from './latest-request.js';
import { readMockOptions } from './mock-service.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import type { FilterState } from './types/filter-state.js';

const SEARCH_DELAY_MS = 250;

const pageUrl = new URL(window.location.href);
const service = createService(readDataSource(pageUrl), readMockOptions(pageUrl.search));
const nextSignal = createLatestRequest();
const form = requireElement('#filters-form', HTMLFormElement);
const queryField = requireElement('#filter-query', HTMLInputElement);
const title = requireElement('#catalog-title', HTMLHeadingElement);
const view: CatalogView = {
  list: requireElement('#catalog-list', HTMLUListElement),
  cardTemplate: requireElement('#card-template', HTMLTemplateElement),
  skeletonTemplate: requireElement('#skeleton-template', HTMLTemplateElement),
  stats: requireElement('#stats', HTMLDListElement),
  status: requireElement('#catalog-status', HTMLParagraphElement),
  favorites: requireElement('#favorites-count', HTMLParagraphElement),
  empty: requireElement('#catalog-empty', HTMLDivElement),
  emptyText: requireElement('#catalog-empty-text', HTMLParagraphElement),
  error: requireElement('#catalog-error', HTMLDivElement),
  errorText: requireElement('#catalog-error-text', HTMLParagraphElement),
  retryButton: requireElement('#catalog-retry', HTMLButtonElement),
};

function update(state: FilterState): void {
  window.history.replaceState(null, '', buildFilterUrl(state, window.location.href));
  void loadCatalog(service, view, state, nextSignal());
}

const updateFromForm = (): void => update(readFilterState(new FormData(form)));
const updateAfterPause = debounce(updateFromForm, SEARCH_DELAY_MS);

form.addEventListener('input', (event) => {
  if (event.target === queryField) {
    updateAfterPause();
  }
});
form.addEventListener('change', (event) => {
  if (isFormField(event.target) && event.target !== queryField) {
    updateFromForm();
  }
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  updateFromForm();
});
form.addEventListener('reset', () => {
  if (view.empty.contains(document.activeElement)) {
    queryField.focus();
  }
  update(DEFAULT_STATE);
});
view.list.addEventListener('click', (event) => handleCatalogClick(event, view.list, view.favorites));
view.retryButton.addEventListener('click', () => {
  title.focus();
  updateFromForm();
});

const initialState = parseFilterState(pageUrl.search);
fillFilterForm(form, initialState);
update(initialState);
