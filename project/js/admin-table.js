import { categoryLabel, formatPrice } from './format.js';
function createCell(content, tagName = 'td') {
    const cell = document.createElement(tagName);
    cell.append(content);
    return cell;
}
function createItemRow(item) {
    const name = createCell(item.title, 'th');
    name.scope = 'row';
    const price = createCell(formatPrice(item.price));
    price.className = 'table__number';
    const url = new URL('admin-edit.html', document.baseURI);
    url.searchParams.set('id', item.id);
    const link = document.createElement('a');
    link.className = 'table__link';
    link.href = url.href;
    link.textContent = `Редагувати: ${item.title}`;
    const actions = document.createElement('div');
    actions.className = 'table__actions';
    actions.append(link);
    const row = document.createElement('tr');
    row.append(name, createCell(categoryLabel(item.category)), price, createCell(item.inStock ? 'Є в наявності' : 'Немає в наявності'), createCell(actions));
    return row;
}
export function renderItemsTable(tableBody, items) {
    tableBody.replaceChildren(...items.map(createItemRow));
}
//# sourceMappingURL=admin-table.js.map