export interface Base64EncodeOptions {
  urlSafe?: boolean;
  omitPadding?: boolean;
}

export interface Base64DecodeOptions {
  urlSafe?: boolean;
}

export type Base64Result =
  | { ok: true; value: string; byteLength: number }
  | { ok: false; error: string };

const CHUNK_SIZE = 0x8000;

function bytesToBinaryString(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
    const chunk = bytes.subarray(i, i + CHUNK_SIZE);
    binary += String.fromCharCode(...chunk);
  }
  return binary;
}

export function encodeBase64(
  input: string,
  options: Base64EncodeOptions = {},
): Base64Result {
  const { urlSafe = false, omitPadding = false } = options;

  try {
    const bytes = new TextEncoder().encode(input);
    const binary = bytesToBinaryString(bytes);
    let encoded = btoa(binary);

    if (urlSafe) {
      encoded = encoded.replace(/\+/g, '-').replace(/\//g, '_');
      if (omitPadding) {
        encoded = encoded.replace(/=+$/, '');
      }
    }

    return { ok: true, value: encoded, byteLength: bytes.length };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to encode input to Base64.',
    };
  }
}

export function decodeBase64(
  input: string,
  options: Base64DecodeOptions = {},
): Base64Result {
  const { urlSafe = false } = options;
  const compact = input.replace(/\s+/g, '');

  if (!compact) {
    return { ok: true, value: '', byteLength: 0 };
  }

  let normalized = compact;
  if (urlSafe) {
    normalized = normalized.replace(/-/g, '+').replace(/_/g, '/');
  }

  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(normalized)) {
    return {
      ok: false,
      error: urlSafe
        ? 'Invalid Base64 input: contains characters outside A-Z, a-z, 0-9, -, _, or =.'
        : 'Invalid Base64 input: contains characters outside A-Z, a-z, 0-9, +, /, or =.',
    };
  }

  if (normalized.length % 4 === 1) {
    return {
      ok: false,
      error: 'Invalid Base64 length: input cannot have a remainder of 1 character.',
    };
  }

  const remainder = normalized.length % 4;
  if (remainder > 0) {
    normalized += '='.repeat(4 - remainder);
  }

  try {
    const binary = atob(normalized);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }

    const decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return { ok: true, value: decoded, byteLength: bytes.length };
  } catch {
    return {
      ok: false,
      error: 'Decoded bytes do not form valid UTF-8 text or padding is malformed.',
    };
  }
}

export const BASE64_SAMPLES = {
  plain: '{\n  "app": "DevFlow",\n  "privacy": "100% local 🚀"\n}',
  encoded: 'eyJhcHAiOiJEZXZGbG93IiwibG9jYWwiOnRydWV9',
};
