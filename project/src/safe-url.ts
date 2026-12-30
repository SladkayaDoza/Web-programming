const ALLOWED_PROTOCOLS = ['https:', 'http:'] as const;

export function toSafeUrl(value: string, base: string): string | null {
  let url: URL;
  try {
    url = new URL(value, base);
  } catch {
    return null;
  }
  return ALLOWED_PROTOCOLS.some((protocol) => protocol === url.protocol) ? url.href : null;
}

export function setSafeHref(link: HTMLAnchorElement, value: string): void {
  const url = toSafeUrl(value, link.baseURI);
  if (url === null) {
    link.replaceWith(...link.childNodes);
  } else {
    link.href = url;
  }
}
