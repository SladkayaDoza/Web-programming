import { normalize } from './collection.js';
import { HttpError, isAbortError, NetworkError, NotFoundError, ParseError } from './errors.js';
import { isProduct, isReview, parseList, parseOne } from './parse.js';
import type { ProductService } from './product-service.js';

export type FetchFn = typeof fetch;

export function buildUrl(baseUrl: string, path: string, params: Record<string, string> = {}): URL {
  const url = new URL(path, baseUrl);
  for (const [name, value] of Object.entries(params)) {
    url.searchParams.set(name, value);
  }
  return url;
}

export function buildSearchParams(query: string): Record<string, string> {
  const needle = normalize(query);
  if (needle === '') {
    return {};
  }
  const where = {
    or: [{ title: { contains: needle } }, { description: { contains: needle } }],
  };
  return { _where: JSON.stringify(where) };
}

export async function requestText(fetchFn: FetchFn, url: URL, signal?: AbortSignal): Promise<string> {
  let response: Response;
  try {
    response = await fetchFn(url, { headers: { Accept: 'application/json' }, signal });
  } catch (error) {
    if (isAbortError(error)) {
      throw error;
    }
    throw new NetworkError({ cause: error });
  }
  if (!response.ok) {
    throw new HttpError(response.status, url.pathname);
  }
  return response.text();
}

function parseOrThrow<T>(parse: () => T): T {
  try {
    return parse();
  } catch (error) {
    throw new ParseError({ cause: error });
  }
}

export function createHttpService(baseUrl: string, fetchFn: FetchFn = fetch): ProductService {
  async function getList<T>(
    path: string,
    params: Record<string, string>,
    isItem: (value: unknown) => value is T,
    signal?: AbortSignal,
  ): Promise<T[]> {
    const text = await requestText(fetchFn, buildUrl(baseUrl, path, params), signal);
    return parseOrThrow(() => parseList(text, isItem));
  }

  return {
    getItems(signal) {
      return getList('items', {}, isProduct, signal);
    },
    async getItem(id, signal) {
      let text: string;
      try {
        text = await requestText(fetchFn, buildUrl(baseUrl, `items/${encodeURIComponent(id)}`), signal);
      } catch (error) {
        if (error instanceof HttpError && error.status === 404) {
          throw new NotFoundError(id);
        }
        throw error;
      }
      const item = parseOrThrow(() => parseOne(text, isProduct));
      if (item === null) {
        throw new ParseError();
      }
      return item;
    },
    getItemsByCategory(category, signal) {
      return getList('items', { category }, isProduct, signal);
    },
    searchItems(query, signal) {
      return getList('items', buildSearchParams(query), isProduct, signal);
    },
    getReviews(itemId, signal) {
      return getList('reviews', { itemId }, isReview, signal);
    },
  };
}
