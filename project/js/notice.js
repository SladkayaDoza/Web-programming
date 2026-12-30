export const NOTICES = {
    created: 'Позицію додано',
    deleted: 'Позицію видалено',
};
function isNotice(value) {
    return Object.hasOwn(NOTICES, value);
}
export function readNotice(params) {
    const value = params.get('notice') ?? '';
    return isNotice(value) ? NOTICES[value] : '';
}
export function showNotice(status) {
    const url = new URL(window.location.href);
    status.textContent = readNotice(url.searchParams);
    if (url.searchParams.has('notice')) {
        url.searchParams.delete('notice');
        window.history.replaceState(null, '', url);
    }
}
//# sourceMappingURL=notice.js.map