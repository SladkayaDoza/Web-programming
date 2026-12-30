import { buildCatalogUrl } from './catalog-query.js';
export function replaceQuery(query) {
    window.history.replaceState(null, '', buildCatalogUrl(query, window.location.href));
}
export function pushQuery(query) {
    const url = buildCatalogUrl(query, window.location.href);
    if (url !== window.location.href) {
        window.history.pushState(null, '', url);
    }
}
//# sourceMappingURL=catalog-history.js.map