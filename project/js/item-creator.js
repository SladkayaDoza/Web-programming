import { REQUEST_TIMEOUT_MS } from './config.js';
import { runFormAction } from './form-state.js';
import { buildPageUrl } from './format.js';
import { setupItemForm } from './item-form.js';
export function setupItemCreator(service, form, status, getItems) {
    async function createItem(item) {
        const { id } = await service.createItem(item, AbortSignal.timeout(REQUEST_TIMEOUT_MS));
        const notice = 'created';
        form.reset();
        window.location.assign(buildPageUrl('details.html', { id, notice }, window.location.href));
        return 'Позицію додано';
    }
    setupItemForm(form, {
        getItems,
        onSubmit: (item) => void runFormAction(form, status, 'Збереження...', () => createItem(item)),
    });
}
//# sourceMappingURL=item-creator.js.map