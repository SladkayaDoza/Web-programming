import { createHash } from 'node:crypto';
import type { Plugin } from 'vite';

const INLINE_SCRIPT = /<script>([\s\S]*?)<\/script>/g;

export function hashInlineScripts(html: string): string[] {
  return Array.from(html.matchAll(INLINE_SCRIPT), ([, content = '']) => {
    // Браузер рахує хеш після заміни CRLF на LF.
    const text = content.replaceAll('\r\n', '\n');
    return `'sha256-${createHash('sha256').update(text).digest('base64')}'`;
  });
}

export function buildPolicy(scriptHashes: readonly string[], apiOrigin: string): string {
  return [
    "default-src 'self'",
    ["script-src 'self'", ...scriptHashes].join(' '),
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self' ${apiOrigin}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}

export function contentSecurityPolicy(apiOrigin: string): Plugin {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: (html) => [
        {
          tag: 'meta',
          attrs: {
            'http-equiv': 'Content-Security-Policy',
            content: buildPolicy(hashInlineScripts(html), apiOrigin),
          },
          injectTo: 'head-prepend',
        },
      ],
    },
  };
}
