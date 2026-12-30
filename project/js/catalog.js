import { createCard } from './card.js';
const SKELETON_COUNT = 6;
export function renderCatalog(list, items, template, query) {
    list.replaceChildren(...items.map((item, index) => createCard(item, template, query, index)));
}
export function renderSkeletons(list, template) {
    const skeletons = Array.from({ length: SKELETON_COUNT }, () => document.importNode(template.content, true));
    list.replaceChildren(...skeletons);
}
//# sourceMappingURL=catalog.js.map