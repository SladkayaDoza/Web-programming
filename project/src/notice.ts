export const NOTICES = {
  created: 'Позицію додано',
  deleted: 'Позицію видалено',
} as const;

export type Notice = keyof typeof NOTICES;

function isNotice(value: string): value is Notice {
  return Object.hasOwn(NOTICES, value);
}

export function readNotice(params: URLSearchParams): string {
  const value = params.get('notice') ?? '';
  return isNotice(value) ? NOTICES[value] : '';
}

export function showNotice(status: HTMLElement): void {
  const url = new URL(window.location.href);
  status.textContent = readNotice(url.searchParams);
  if (url.searchParams.has('notice')) {
    url.searchParams.delete('notice');
    window.history.replaceState(null, '', url);
  }
}
