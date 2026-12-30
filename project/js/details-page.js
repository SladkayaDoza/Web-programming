import { lookupItem } from './collection.js';
import { items } from './data.js';
import { renderDetails, renderNotFound } from './details.js';
import { requireElement } from './dom.js';
const container = requireElement('#details-content', HTMLDivElement);
const breadcrumb = requireElement('.breadcrumbs [aria-current="page"]', HTMLLIElement);
const feedback = requireElement('#feedback', HTMLElement);
const id = new URLSearchParams(window.location.search).get('id');
const result = lookupItem(items, id);
const title = result.status === 'found' ? result.item.title : 'Позицію не знайдено';
document.title = `${title} - SPRT`;
breadcrumb.textContent = title;
feedback.hidden = result.status === 'not-found';
if (result.status === 'found') {
    renderDetails(container, result.item, requireElement('#details-template', HTMLTemplateElement));
}
else {
    renderNotFound(container, requireElement('#not-found-template', HTMLTemplateElement));
}
//# sourceMappingURL=details-page.js.map