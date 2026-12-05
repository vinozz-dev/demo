import { describe, expect, it } from 'vitest';
import { formatByteSize, processJson, sortJsonKeys } from './json';

describe('json utilities', () => {
  it('returns empty inactive state for blank input', () => {
    const res = processJson('   \n  ');
    expect(res.valid).toBe(false);
    expect(res.formatted).toBe('');
    expect(res.error).toBeUndefined();
  });

  it('formats and minifies valid JSON with requested indentation', () => {
    const raw = '{"b":2,"a":{"z":true,"y":[1,2]}}';
    const twoSpaces = processJson(raw, { indent: 2 });
    expect(twoSpaces.valid).toBe(true);
    expect(twoSpaces.formatted).toContain('\n  "b": 2,');
    expect(twoSpaces.minified).toBe(raw);
    expect(twoSpaces.stats).toMatchObject({
      keys: 4,
      depth: 3,
      rootType: 'object',
    });

    const fourSpaces = processJson(raw, { indent: 4 });
    expect(fourSpaces.formatted).toContain('\n    "b": 2,');

    const tabs = processJson(raw, { indent: 'tab' });
    expect(tabs.formatted).toContain('\n\t"b": 2,');
  });

  it('sorts object keys recursively while keeping array element order intact', () => {
    const input = { z: 1, a: [{ c: 3, b: 2 }, { y: 9, x: 8 }] };
    expect(JSON.stringify(sortJsonKeys(input))).toBe(
      '{"a":[{"b":2,"c":3},{"x":8,"y":9}],"z":1}',
    );
  });

  it('extracts helpful error information on malformed JSON', () => {
    const malformed = '{\n  "name": "DevFlow",\n  "broken": \n}';
    const res = processJson(malformed);
    expect(res.valid).toBe(false);
    expect(res.error).toBeDefined();
    expect(res.error?.message.length).toBeGreaterThan(0);
  });

  it('formats byte sizes cleanly', () => {
    expect(formatByteSize(512)).toBe('512 B');
    expect(formatByteSize(2048)).toBe('2.0 KB');
  });
});
