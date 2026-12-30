// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { buildPolicy, hashInlineScripts } from '../../csp-plugin.js';

const ALERT_HASH = "'sha256-bhHHL3z2vDgxUt0W3dWQOrprscmda2Y5pLsLg4GF+pI='";

describe('hashInlineScripts', () => {
  it('рахує хеш відомого рядка', () => {
    expect(hashInlineScripts('<script>alert(1)</script>')).toEqual([ALERT_HASH]);
  });

  it('пропускає файли скриптів і сторінки без вбудованих скриптів', () => {
    expect(hashInlineScripts('<script type="module" src="/a.js"></script>')).toEqual([]);
    expect(hashInlineScripts('<p>SPRT</p>')).toEqual([]);
  });

  it('змінює хеш після зміни одного символу', () => {
    expect(hashInlineScripts('<script>alert(1) </script>')).not.toEqual([ALERT_HASH]);
  });

  it('дає однаковий хеш для CRLF і LF', () => {
    expect(hashInlineScripts('<script>\r\na();\r\n</script>')).toEqual(
      hashInlineScripts('<script>\na();\n</script>'),
    );
  });
});

describe('buildPolicy', () => {
  const policy = buildPolicy([ALERT_HASH], 'http://localhost:3000').split('; ');

  it.each([
    "default-src 'self'",
    `script-src 'self' ${ALERT_HASH}`,
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self' http://localhost:3000",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ])('містить %s', (directive) => {
    expect(policy).toContain(directive);
  });

  it('не дозволяє довільних скриптів', () => {
    expect(buildPolicy([], 'http://localhost:3000')).toContain("script-src 'self';");
    expect(policy.join()).not.toContain('unsafe');
  });
});
