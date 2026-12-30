import { renderItemsTable } from './admin-table.js';
import { items } from './data.js';
import { requireElement } from './dom.js';
import { setupItemForm } from './item-form.js';
setupItemForm(requireElement('#item-form', HTMLFormElement), {
    current: null,
    createId: () => crypto.randomUUID(),
});
renderItemsTable(requireElement('#items-table-body', HTMLTableSectionElement), items);
//# sourceMappingURL=admin-page.js.map