import { describe, expect, it } from 'vitest';
import { decodeBase64, encodeBase64 } from './base64';

describe('base64 utilities', () => {
  it('encodes and decodes ASCII and multi-byte UTF-8 text accurately', () => {
    const original = 'DevFlow 🚀 café 日本語';
    const encoded = encodeBase64(original);
    expect(encoded.ok).toBe(true);
    if (!encoded.ok) return;

    const decoded = decodeBase64(encoded.value);
    expect(decoded).toEqual({
      ok: true,
      value: original,
      byteLength: new TextEncoder().encode(original).length,
    });
  });

  it('supports URL-safe Base64 encoding and decoding without padding', () => {
    const raw = 'subjects?_d=1&x=255>>1';
    const encoded = encodeBase64(raw, { urlSafe: true, omitPadding: true });
    expect(encoded.ok).toBe(true);
    if (!encoded.ok) return;

    expect(encoded.value).not.toContain('+');
    expect(encoded.value).not.toContain('/');
    expect(encoded.value).not.toContain('=');

    const decoded = decodeBase64(encoded.value, { urlSafe: true });
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.value).toBe(raw);
    }
  });

  it('returns helpful errors on invalid Base64 characters or malformed length', () => {
    const badChars = decodeBase64('not!valid@base64');
    expect(badChars.ok).toBe(false);

    const badLength = decodeBase64('abcde');
    expect(badLength.ok).toBe(false);
  });
});
