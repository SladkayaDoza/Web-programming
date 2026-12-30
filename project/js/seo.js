import { requireElement } from './dom.js';
import { categoryLabel } from './format.js';
const JSON_LD_ID = 'product-json-ld';
export function updatePageMeta(item) {
    requireElement('meta[name="description"]', HTMLMetaElement).content = item.description;
    const canonical = requireElement('link[rel="canonical"]', HTMLLinkElement);
    const url = new URL(canonical.href);
    url.searchParams.set('id', item.id);
    canonical.href = url.href;
}
export function createProductJsonLd(item, pageUrl) {
    return {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: item.title,
        sku: item.sku,
        category: categoryLabel(item.category),
        description: item.description,
        ...(item.image === null ? {} : { image: new URL(item.image, pageUrl).href }),
        offers: {
            '@type': 'Offer',
            url: pageUrl,
            price: String(item.price),
            priceCurrency: 'UAH',
            availability: `https://schema.org/${item.inStock ? 'InStock' : 'OutOfStock'}`,
        },
    };
}
export function showProductJsonLd(item) {
    const script = document.createElement('script');
    script.id = JSON_LD_ID;
    script.type = 'application/ld+json';
    const pageUrl = requireElement('link[rel="canonical"]', HTMLLinkElement).href;
    script.textContent = JSON.stringify(createProductJsonLd(item, pageUrl));
    document.getElementById(JSON_LD_ID)?.remove();
    document.head.append(script);
}
//# sourceMappingURL=seo.js.map