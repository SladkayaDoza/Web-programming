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
const ITEM_FORMS = { one: 'товар', few: 'товари', many: 'товарів', other: 'товару' };
const SYMBOL_FORMS = { one: 'символ', few: 'символи', many: 'символів', other: 'символу' };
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
    const rule = pluralRules.select(count);
    switch (rule) {
        case 'one':
        case 'few':
        case 'many':
            return forms[rule];
        default:
            return forms.other;
    }
}
export function formatItemCount(count) {
    return `${count} ${pluralize(count, ITEM_FORMS)}`;
}
export function formatSymbolCount(count) {
    return `${count} ${pluralize(count, SYMBOL_FORMS)}`;
}
export function minLengthMessage(minLength) {
    return `Введіть щонайменше ${formatSymbolCount(minLength)}, крім пробілів на краях`;
}
export function categoryLabel(category) {
    switch (category) {
        case 'balls':
            return "М'ячі";
        case 'fitness':
            return 'Фітнес';
        case 'running':
            return 'Біг';
        case 'swimming':
            return 'Плавання';
        default: {
            const unreachable = category;
            throw new Error(`Невідома категорія ${String(unreachable)}`);
        }
    }
}
const DEBUG_PARAMS = ['source', 'delay', 'failureRate'];
export function buildPageUrl(path, params, baseUrl) {
    const url = new URL(path, baseUrl);
    for (const [name, value] of new URL(baseUrl).searchParams) {
        if (DEBUG_PARAMS.includes(name)) {
            url.searchParams.set(name, value);
        }
    }
    for (const [name, value] of Object.entries(params)) {
        url.searchParams.set(name, value);
    }
    return url.href;
}
export function buildDetailsUrl(id, baseUrl) {
    return buildPageUrl('details.html', { id }, baseUrl);
}
export function buildSrcset(image) {
    return [400, 800, 1200]
        .map((width) => `${image.replace('-800.', `-${width}.`)} ${width}w`)
        .join(', ');
}
//# sourceMappingURL=format.js.map