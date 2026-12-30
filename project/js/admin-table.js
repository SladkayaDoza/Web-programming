import { categoryLabel, formatPrice } from './format.js';
function createCell(content) {
    const cell = document.createElement('td');
    cell.append(content);
    return cell;
}
function createEditLink(item) {
    const url = new URL('admin-edit.html', document.baseURI);
    url.searchParams.set('id', item.id);
    const link = document.createElement('a');
    link.className = 'table__link';
    link.href = url.href;
    link.textContent = `Редагувати: ${item.title}`;
    const actions = document.createElement('div');
    actions.className = 'table__actions';
    actions.append(link);
    return actions;
}
function createItemRow(item) {
    const name = document.createElement('th');
    name.scope = 'row';
    name.textContent = item.title;
    const price = createCell(formatPrice(item.price));
    price.className = 'table__number';
    const row = document.createElement('tr');
    row.append(name, createCell(categoryLabel(item.category)), price, createCell(item.inStock ? 'Є в наявності' : 'Немає в наявності'), createCell(createEditLink(item)));
    return row;
}
export function renderItemsTable(tableBody, items) {
    tableBody.replaceChildren(...items.map(createItemRow));
}
//# sourceMappingURL=admin-table.js.map