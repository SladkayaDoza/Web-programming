import { handleCatalogClick } from './actions.js';
import { loadCatalog } from './catalog-loader.js';
import { createService } from './create-service.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { buildFilterUrl, fillFilterForm, parseFilterState, readFilterState } from './filters.js';
import { isFormField } from './form-fields.js';
import { createLatestRequest } from './latest-request.js';
import { DEFAULT_STATE } from './types/filter-state.js';
const SEARCH_DELAY_MS = 250;
const service = createService(window.location.search);
const nextSignal = createLatestRequest();
const queryField = requireElement('#filter-query', HTMLInputElement);
const view = {
    form: requireElement('#filters-form', HTMLFormElement),
    list: requireElement('#catalog-list', HTMLUListElement),
    template: requireElement('#card-template', HTMLTemplateElement),
    stats: requireElement('#stats', HTMLDListElement),
    status: requireElement('#catalog-status', HTMLParagraphElement),
    favorites: requireElement('#favorites-count', HTMLParagraphElement),
};
const { form, list } = view;
function update(state) {
    window.history.replaceState(null, '', buildFilterUrl(state, window.location.href));
    void loadCatalog(service, view, state, nextSignal());
}
const updateFromForm = () => update(readFilterState(new FormData(form)));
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
list.addEventListener('click', (event) => handleCatalogClick(event, list, view.favorites));
const initialState = parseFilterState(window.location.search);
fillFilterForm(form, initialState);
update(initialState);
//# sourceMappingURL=main.js.map