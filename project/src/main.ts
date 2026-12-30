import { handleCatalogClick, updateFavoritesCounter } from './actions.js';
import { createEmptyState, createFilteredEmptyState, renderCatalog } from './catalog.js';
import { applyFilters, calculateStats, countByCategory } from './collection.js';
import { items } from './data.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { buildFilterUrl, describeEmptyResult, fillFilterForm, parseFilterState, readFilterState } from './filters.js';
import { isFormField } from './form-fields.js';
import { formatItemCount } from './format.js';
import { renderStats } from './stats.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import type { FilterState } from './types/filter-state.js';

const SEARCH_DELAY_MS = 250;

const form = requireElement('#filters-form', HTMLFormElement);
const queryField = requireElement('#filter-query', HTMLInputElement);
const list = requireElement('#catalog-list', HTMLUListElement);
const template = requireElement('#card-template', HTMLTemplateElement);
const stats = requireElement('#stats', HTMLDListElement);
const results = requireElement('#results-count', HTMLParagraphElement);
const favorites = requireElement('#favorites-count', HTMLParagraphElement);

let state = parseFilterState(window.location.search);

function update(nextState: FilterState): void {
  state = nextState;
  const visibleItems = applyFilters(items, state);
  const emptyState = items.length === 0
    ? createEmptyState('Товарів поки немає')
    : createFilteredEmptyState(describeEmptyResult(state), form.id);
  const count = renderCatalog(list, visibleItems, template, { query: state.query, emptyState });
  renderStats(stats, calculateStats(visibleItems), countByCategory(visibleItems));
  results.textContent = `Знайдено ${formatItemCount(count)}`;
  updateFavoritesCounter(favorites, list);
  window.history.replaceState(null, '', buildFilterUrl(state, window.location.href));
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
  if (list.contains(document.activeElement)) {
    queryField.focus();
  }
  update(DEFAULT_STATE);
});
list.addEventListener('click', (event) => handleCatalogClick(event, list, favorites));

fillFilterForm(form, state);
update(state);
