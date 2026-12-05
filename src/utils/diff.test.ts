import { describe, expect, it } from 'vitest';
import { computeDiff, computeInlineTokens } from './diff';

describe('diff utilities', () => {
  it('computes additions, deletions, unchanged counts, and unified patch', () => {
    const a = 'alpha\nbeta\ngamma';
    const b = 'alpha\nbeta-two\ngamma\ndelta';
    const res = computeDiff(a, b);

    expect(res.stats).toEqual({
      added: 2,
      removed: 1,
      unchanged: 2,
      identical: false,
    });

    expect(res.unifiedPatch).toContain('- beta');
    expect(res.unifiedPatch).toContain('+ beta-two');
    expect(res.unifiedPatch).toContain('+ delta');
  });

  it('respects ignoreWhitespace and ignoreCase comparison options', () => {
    const res = computeDiff('  Hello   World  ', 'hello world', {
      ignoreWhitespace: true,
      ignoreCase: true,
    });
    expect(res.stats.identical).toBe(true);
    expect(res.stats.added).toBe(0);
    expect(res.stats.removed).toBe(0);
  });

  it('highlights changed intra-line tokens accurately', () => {
    const { leftTokens, rightTokens } = computeInlineTokens(
      '"port": 3000,',
      '"port": 4000,',
    );

    expect(leftTokens.some((t) => t.changed && t.text === '3000')).toBe(true);
    expect(rightTokens.some((t) => t.changed && t.text === '4000')).toBe(true);
  });
});
