import { lookupItem } from './collection.js';
import { items } from './data.js';
import { renderLookupResult } from './details.js';
import { requireElement } from './dom.js';
const id = new URLSearchParams(window.location.search).get('id');
const result = lookupItem(items, id);
const title = result.status === 'found' ? result.item.title : 'Позицію не знайдено';
document.title = `${title} - SPRT`;
requireElement('.breadcrumbs [aria-current="page"]', HTMLLIElement).textContent = title;
requireElement('#feedback', HTMLElement).hidden = result.status === 'not-found';
renderLookupResult(requireElement('#details-content', HTMLDivElement), result, {
    found: requireElement('#details-template', HTMLTemplateElement),
    notFound: requireElement('#not-found-template', HTMLTemplateElement),
});
//# sourceMappingURL=details-page.js.map