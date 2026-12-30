import { createCard } from './card.js';
import { requireElement } from './dom.js';
export function renderPreview(container, item, file, template) {
    const cardItem = file === null ? item : { ...item, image: URL.createObjectURL(file) };
    requireElement('.catalog', HTMLUListElement, container).replaceChildren(createCard(cardItem, template));
    requireElement('pre', HTMLPreElement, container).textContent = JSON.stringify(item, null, 2);
    container.hidden = false;
    container.focus();
}
//# sourceMappingURL=preview.js.map