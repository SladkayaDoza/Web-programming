import { buildCatalogUrl } from './catalog-query.js';
import type { CatalogQuery } from './types/catalog-query.js';

export function replaceQuery(query: CatalogQuery): void {
  window.history.replaceState(null, '', buildCatalogUrl(query, window.location.href));
}

export function pushQuery(query: CatalogQuery): void {
  const url = buildCatalogUrl(query, window.location.href);
  if (url !== window.location.href) {
    window.history.pushState(null, '', url);
  }
}
