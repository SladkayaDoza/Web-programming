import { findById } from './collection.js';
import { items } from './data.js';
import { renderDetails, renderNotFound } from './details.js';
import { requireElement } from './dom.js';
const container = requireElement('#details-content');
const breadcrumb = requireElement('.breadcrumbs [aria-current="page"]');
const feedback = requireElement('#feedback');
const id = new URLSearchParams(window.location.search).get('id');
const item = findById(items, id);
const title = item?.title ?? 'Позицію не знайдено';
document.title = `${title} - SPRT`;
breadcrumb.textContent = title;
feedback.hidden = item === undefined;
if (item === undefined) {
    renderNotFound(container, requireElement('#not-found-template'));
}
else {
    renderDetails(container, item, requireElement('#details-template'));
}
//# sourceMappingURL=details-page.js.map