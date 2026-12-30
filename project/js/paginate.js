export function paginate(items, requestedPage, perPage) {
    const pages = Math.max(1, Math.ceil(items.length / perPage));
    const page = Math.min(Math.max(1, requestedPage), pages);
    const start = (page - 1) * perPage;
    return { data: items.slice(start, start + perPage), page, pages, total: items.length };
}
//# sourceMappingURL=paginate.js.map