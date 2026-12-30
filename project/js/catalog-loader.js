import { showError, showItems, showLoading } from './catalog-view.js';
export async function loadCatalog(service, view, state) {
    showLoading(view);
    try {
        const items = await service.searchItems(state.query);
        showItems(view, state, items);
    }
    catch (error) {
        showError(view);
        console.error(error);
    }
}
//# sourceMappingURL=catalog-loader.js.map