export interface UuidFormatOptions {
  uppercase: boolean;
  hyphens: boolean;
  braces: boolean;
}

export const MIN_UUID_BATCH = 1;
export const MAX_UUID_BATCH = 100;

export function generateRawUuidV4(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }

  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    globalThis.crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;

    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  throw new Error('Secure Web Crypto API is unavailable in this environment.');
}

export function formatUuid(uuid: string, options: UuidFormatOptions): string {
  let result = options.hyphens ? uuid : uuid.replace(/-/g, '');
  result = options.uppercase ? result.toUpperCase() : result.toLowerCase();
  return options.braces ? `{${result}}` : result;
}

export function clampUuidCount(count: number): number {
  if (!Number.isFinite(count)) return MIN_UUID_BATCH;
  return Math.min(MAX_UUID_BATCH, Math.max(MIN_UUID_BATCH, Math.trunc(count)));
}

export function generateUuidBatch(count: number): string[] {
  const safeCount = clampUuidCount(count);
  return Array.from({ length: safeCount }, () => generateRawUuidV4());
}
