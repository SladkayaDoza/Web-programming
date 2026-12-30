import { requireElement } from './dom.js';
import { categoryLabel } from './format.js';
import { toSafeUrl } from './safe-url.js';
import type { Product } from './types/product.js';

const JSON_LD_ID = 'product-json-ld';

export function updatePageMeta(item: Product): void {
  requireElement('meta[name="description"]', HTMLMetaElement).content = item.description;
  const canonical = requireElement('link[rel="canonical"]', HTMLLinkElement);
  const url = new URL(canonical.href);
  url.searchParams.set('id', item.id);
  canonical.href = url.href;
}

export function createProductJsonLd(item: Product, pageUrl: string): Record<string, unknown> {
  const image = item.image === null ? null : toSafeUrl(item.image, pageUrl);
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: item.title,
    sku: item.sku,
    category: categoryLabel(item.category),
    description: item.description,
    ...(image === null ? {} : { image }),
    offers: {
      '@type': 'Offer',
      url: pageUrl,
      price: String(item.price),
      priceCurrency: 'UAH',
      availability: `https://schema.org/${item.inStock ? 'InStock' : 'OutOfStock'}`,
    },
  };
}

export function showProductJsonLd(item: Product): void {
  const script = document.createElement('script');
  script.id = JSON_LD_ID;
  script.type = 'application/ld+json';
  const pageUrl = requireElement('link[rel="canonical"]', HTMLLinkElement).href;
  script.textContent = JSON.stringify(createProductJsonLd(item, pageUrl));
  document.getElementById(JSON_LD_ID)?.remove();
  document.head.append(script);
}
