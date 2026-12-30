import { buildCatalogParams } from './catalog-query.js';
import { normalize } from './collection.js';
import { HttpError, isAbortError, NetworkError, NotFoundError, ParseError } from './errors.js';
import { isProduct, isReview, parseList, parseOne, parsePageResponse } from './parse.js';
import { PER_PAGE } from './types/catalog-query.js';
export function buildUrl(baseUrl, path, params = {}) {
    const url = new URL(path, baseUrl);
    for (const [name, value] of Object.entries(params)) {
        url.searchParams.set(name, value);
    }
    return url;
}
export function buildSearchParams(query) {
    const needle = normalize(query);
    if (needle === '') {
        return {};
    }
    const where = {
        or: [{ title: { contains: needle } }, { description: { contains: needle } }],
    };
    return { _where: JSON.stringify(where) };
}
export function createRequestInit(method, body, signal) {
    const headers = { Accept: 'application/json' };
    if (body === undefined) {
        return { method, headers, signal };
    }
    headers['Content-Type'] = 'application/json';
    return { method, headers, body: JSON.stringify(body), signal };
}
export async function requestText(fetchFn, url, init) {
    let response;
    try {
        response = await fetchFn(url, init);
    }
    catch (error) {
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
function parseOrThrow(parse) {
    try {
        return parse();
    }
    catch (error) {
        throw new ParseError({ cause: error });
    }
}
function parseItem(text) {
    const item = parseOrThrow(() => parseOne(text, isProduct));
    if (item === null) {
        throw new ParseError();
    }
    return item;
}
export function createHttpService(baseUrl, fetchFn = fetch) {
    async function getList(path, params, isItem, signal) {
        const init = createRequestInit('GET', undefined, signal);
        const text = await requestText(fetchFn, buildUrl(baseUrl, path, params), init);
        return parseOrThrow(() => parseList(text, isItem));
    }
    async function requestItem(id, init) {
        try {
            return await requestText(fetchFn, buildUrl(baseUrl, `items/${encodeURIComponent(id)}`), init);
        }
        catch (error) {
            if (error instanceof HttpError && error.status === 404) {
                throw new NotFoundError(id);
            }
            throw error;
        }
    }
    return {
        getItems(signal) {
            return getList('items', {}, isProduct, signal);
        },
        async getItem(id, signal) {
            return parseItem(await requestItem(id, createRequestInit('GET', undefined, signal)));
        },
        getItemsByCategory(category, signal) {
            return getList('items', { category }, isProduct, signal);
        },
        searchItems(query, signal) {
            return getList('items', buildSearchParams(query), isProduct, signal);
        },
        async getPage(query, signal) {
            const url = buildUrl(baseUrl, 'items', buildCatalogParams(query, PER_PAGE));
            const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
            const page = parseOrThrow(() => parsePageResponse(text, isProduct));
            if (page === null) {
                throw new ParseError();
            }
            return page;
        },
        getReviews(itemId, signal) {
            return getList('reviews', { itemId }, isReview, signal);
        },
        async createItem(item, signal) {
            return parseItem(await requestText(fetchFn, buildUrl(baseUrl, 'items'), createRequestInit('POST', item, signal)));
        },
        async updateItem(id, patch, signal) {
            return parseItem(await requestItem(id, createRequestInit('PATCH', patch, signal)));
        },
        async deleteItem(id, signal) {
            await requestItem(id, createRequestInit('DELETE', undefined, signal));
        },
    };
}
//# sourceMappingURL=http-service.js.map