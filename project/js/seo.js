import { requireElement } from './dom.js';
export function updatePageMeta(item) {
    requireElement('meta[name="description"]', HTMLMetaElement).content = item.description;
    const canonical = requireElement('link[rel="canonical"]', HTMLLinkElement);
    const url = new URL(canonical.href);
    url.searchParams.set('id', item.id);
    canonical.href = url.href;
}
//# sourceMappingURL=seo.js.map