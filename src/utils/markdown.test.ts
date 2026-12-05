import { describe, expect, it } from 'vitest';
import { getMarkdownStats, renderSafeMarkdown } from './markdown';

describe('markdown utilities', () => {
  it('renders GitHub-Flavored Markdown headings, code blocks, and tables', () => {
    const md = '# Title\n\n| Col | Val |\n| --- | --- |\n| a | 1 |\n\n```js\nconst x = 1;\n```';
    const html = renderSafeMarkdown(md);
    expect(html).toContain('<h1>Title</h1>');
    expect(html).toContain('<table>');
    expect(html).toContain('<code class="language-js">const x = 1;');
  });

  it('sanitizes XSS scripts and dangerous event attributes', () => {
    const unsafe =
      'Hello <script>alert("xss")</script><img src="x" onerror="alert(1)" /><a href="javascript:alert(2)">click</a>';
    const html = renderSafeMarkdown(unsafe);
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('onerror');
    expect(html).not.toContain('javascript:');
  });

  it('computes accurate word, character, line, and read-time stats', () => {
    expect(getMarkdownStats('')).toEqual({
      words: 0,
      characters: 0,
      lines: 0,
      readingMinutes: 0,
    });

    const stats = getMarkdownStats('Hello world\nSecond line here');
    expect(stats.words).toBe(5);
    expect(stats.lines).toBe(2);
    expect(stats.readingMinutes).toBe(1);
  });
});
