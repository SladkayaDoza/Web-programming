import { beforeEach, describe, expect, it } from 'vitest';
import { loadDetails } from '../src/details-loader.js';
import { renderDetails } from '../src/details.js';
import type { DetailsTemplates } from '../src/details.js';
import { items } from '../src/data.js';
import { requireElement } from '../src/dom.js';
import { NotFoundError, ServiceError } from '../src/errors.js';
import { createMockService, DEFAULT_MOCK_OPTIONS } from '../src/mock-service.js';
import type { ProductService } from '../src/product-service.js';
import { reviews } from '../src/reviews-data.js';
import { createProductJsonLd, showProductJsonLd, updatePageMeta } from '../src/seo.js';
import { captureError, getItem } from './helpers.js';
import { openPage } from './pages.js';

const service = createMockService(items, reviews, {
  ...DEFAULT_MOCK_OPTIONS,
  minDelayMs: 0,
  maxDelayMs: 0,
});
const item = getItem('item-1');

beforeEach(() => {
  openPage('details');
});

describe('loadDetails', () => {
  it('додає відгуки й схожі товари без поточного', async () => {
    const data = await loadDetails(service, 'item-1');
    expect(data.reviews).toHaveLength(3);
    expect(data.related.map(({ id }) => id)).not.toContain('item-1');
  });

  it('показує товар без недоступних відгуків', async () => {
    const noReviews: ProductService = {
      ...service,
      getReviews: () => Promise.reject(new ServiceError('Збій')),
    };
    expect((await loadDetails(noReviews, 'item-1')).reviews).toBeNull();
    expect(await captureError(loadDetails(service, 'x9'))).toBeInstanceOf(NotFoundError);
  });
});

describe('renderDetails', () => {
  const render = (data: Parameters<typeof renderDetails>[1]): HTMLElement => {
    const container = requireElement('#details-content', HTMLElement);
    const template = (id: string): HTMLTemplateElement => requireElement(id, HTMLTemplateElement);
    const templates: DetailsTemplates = {
      details: template('#details-template'),
      card: template('#card-template'),
      notFound: template('#not-found-template'),
      skeleton: template('#skeleton-template'),
    };
    renderDetails(container, data, templates);
    return container;
  };

  it('показує дані, відгуки й не більше трьох схожих', () => {
    const container = render({ item, reviews: reviews.slice(0, 2), related: items.slice(1, 6) });
    expect(container.querySelector('h1')?.textContent).toBe(item.title);
    expect(container.querySelectorAll('.review')).toHaveLength(2);
    expect(container.querySelectorAll('.card')).toHaveLength(3);
    expect(container.querySelectorAll('tbody tr')).toHaveLength(item.variants.length);
  });

  it('прибирає порожні розділи', () => {
    const container = render({ item: { ...item, variants: [] }, reviews: null, related: [] });
    expect(container.querySelector('#variants')).toBeNull();
    expect(container.querySelector('.reviews__status')?.textContent).toContain('недоступні');
    expect(requireElement('#related', HTMLElement, container).hidden).toBe(true);
  });
});

describe('метадані', () => {
  it('оновлює опис і канонічну адресу', () => {
    updatePageMeta(item);
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
      item.description,
    );
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toMatch(
      /details\.html\?id=item-1$/,
    );
  });

  it('описує товар у JSON-LD і не дублює його', () => {
    expect(createProductJsonLd(getItem('item-14'), 'https://example.com/')).toMatchObject({
      '@type': 'Product',
      offers: { price: '210', availability: 'https://schema.org/OutOfStock' },
    });
    showProductJsonLd(item);
    showProductJsonLd(item);
    expect(document.querySelectorAll('script[type="application/ld+json"]')).toHaveLength(1);
  });
});
