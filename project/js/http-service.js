import { normalize } from './collection.js';
import { HttpError, isAbortError, NetworkError, NotFoundError, ParseError } from './errors.js';
import { isProduct, isReview, parseList, parseOne } from './parse.js';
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
export async function requestText(fetchFn, url, signal) {
    let response;
    try {
        response = await fetchFn(url, { headers: { Accept: 'application/json' }, signal });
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
export function createHttpService(baseUrl, fetchFn = fetch) {
    async function getList(path, params, isItem, signal) {
        const text = await requestText(fetchFn, buildUrl(baseUrl, path, params), signal);
        return parseOrThrow(() => parseList(text, isItem));
    }
    return {
        getItems(signal) {
            return getList('items', {}, isProduct, signal);
        },
        async getItem(id, signal) {
            let text;
            try {
                text = await requestText(fetchFn, buildUrl(baseUrl, `items/${encodeURIComponent(id)}`), signal);
            }
            catch (error) {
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
//# sourceMappingURL=http-service.js.map