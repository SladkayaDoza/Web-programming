import { createCard } from './card.js';
export function renderPreview(container, item, file, template) {
    const cardItem = file.name === '' ? item : { ...item, image: URL.createObjectURL(file) };
    container.querySelector('.catalog').replaceChildren(createCard(cardItem, template));
    container.querySelector('pre').textContent = JSON.stringify(item, null, 2);
    container.hidden = false;
    container.focus();
}
//# sourceMappingURL=preview.js.map