const priceFormat = new Intl.NumberFormat('uk-UA', {
    style: 'currency',
    currency: 'UAH',
    trailingZeroDisplay: 'stripIfInteger',
});
const roundedPriceFormat = new Intl.NumberFormat('uk-UA', {
    style: 'currency',
    currency: 'UAH',
    maximumFractionDigits: 0,
});
const dateFormat = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'long', timeZone: 'UTC' });
const pluralRules = new Intl.PluralRules('uk-UA');
const CATEGORY_LABELS = { balls: "М'ячі", fitness: 'Фітнес', running: 'Біг', swimming: 'Плавання' };
export const CATEGORIES = Object.keys(CATEGORY_LABELS);
const ITEM_FORMS = { one: 'товар', few: 'товари', many: 'товарів', other: 'товару' };
export function formatPrice(value) {
    return priceFormat.format(value);
}
export function formatRoundedPrice(value) {
    return roundedPriceFormat.format(value);
}
export function formatDate(isoDate) {
    return dateFormat.format(new Date(isoDate));
}
export function toIsoDate(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
}
export function pluralize(count, forms) {
    return forms[pluralRules.select(count)];
}
export function formatItemCount(count) {
    return `${count} ${pluralize(count, ITEM_FORMS)}`;
}
export function categoryLabel(category) {
    return CATEGORY_LABELS[category] ?? category;
}
export function buildDetailsUrl(id, baseUrl) {
    const url = new URL('details.html', baseUrl);
    url.searchParams.set('id', id);
    return url.href;
}
export function buildSrcset(image) {
    return [400, 800, 1200]
        .map((width) => `${image.replace('-800.', `-${width}.`)} ${width}w`)
        .join(', ');
}
//# sourceMappingURL=format.js.map