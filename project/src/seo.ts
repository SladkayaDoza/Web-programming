import { requireElement } from './dom.js';
import type { Product } from './types/product.js';

export function updatePageMeta(item: Product): void {
  requireElement('meta[name="description"]', HTMLMetaElement).content = item.description;
  const canonical = requireElement('link[rel="canonical"]', HTMLLinkElement);
  const url = new URL(canonical.href);
  url.searchParams.set('id', item.id);
  canonical.href = url.href;
}
