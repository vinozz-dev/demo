import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  clampUuidCount,
  formatUuid,
  generateRawUuidV4,
  generateUuidBatch,
} from './uuid';

const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('uuid utilities', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('generates valid RFC 4122 v4 UUIDs', () => {
    const id = generateRawUuidV4();
    expect(id).toMatch(UUID_V4_REGEX);
  });

  it('falls back to crypto.getRandomValues when randomUUID is absent', () => {
    vi.stubGlobal('crypto', {
      getRandomValues: (arr: Uint8Array) => {
        for (let i = 0; i < arr.length; i += 1) {
          arr[i] = (i * 17 + 5) & 0xff;
        }
        return arr;
      },
    });

    const id = generateRawUuidV4();
    expect(id).toMatch(UUID_V4_REGEX);
  });

  it('generates batches of unique UUIDs and clamps batch size bounds', () => {
    expect(clampUuidCount(0)).toBe(1);
    expect(clampUuidCount(500)).toBe(100);
    expect(clampUuidCount(NaN)).toBe(1);

    const batch = generateUuidBatch(15);
    expect(batch).toHaveLength(15);
    expect(new Set(batch).size).toBe(15);
  });

  it('formats UUIDs with uppercase, hyphen removal, and braces', () => {
    const sample = '550e8400-e29b-41d4-a716-446655440000';
    expect(
      formatUuid(sample, { uppercase: true, hyphens: false, braces: true }),
    ).toBe('{550E8400E29B41D4A716446655440000}');
  });
});
