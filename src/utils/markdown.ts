import DOMPurify from 'dompurify';
import { marked } from 'marked';

marked.setOptions({
  gfm: true,
  breaks: true,
});

export interface MarkdownStats {
  words: number;
  characters: number;
  lines: number;
  readingMinutes: number;
}

export interface MarkdownExample {
  id: string;
  label: string;
  content: string;
}

export function renderSafeMarkdown(markdown: string): string {
  if (!markdown.trim()) {
    return '';
  }

  const parsed = marked.parse(markdown, { async: false });
  const rawHtml = typeof parsed === 'string' ? parsed : '';

  return DOMPurify.sanitize(rawHtml, {
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input'],
    FORBID_ATTR: ['style'],
    ALLOWED_URI_REGEXP:
      /^(?:(?:https?|mailto|tel):|[^a-z]|[a-z+.-]+(?:[^a-z+.:-]|$))/i,
  });
}

export function getMarkdownStats(markdown: string): MarkdownStats {
  const trimmed = markdown.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const characters = markdown.length;
  const lines = markdown ? markdown.split(/\r?\n/).length : 0;
  const readingMinutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / 200));

  return { words, characters, lines, readingMinutes };
}

export const MARKDOWN_EXAMPLES: MarkdownExample[] = [
  {
    id: 'readme',
    label: 'Project README',
    content: `# DevFlow Toolkit

A **privacy-first** developer workspace running strictly in browser memory.

## Key Capabilities

- Format and validate JSON payloads with line diagnostics
- Generate RFC 4122 v4 UUID batches via Web Crypto
- Encode/decode UTF-8 and URL-safe Base64 strings
- Author GitHub-Flavored Markdown with live sanitized preview

## Quick Start

\`\`\`bash
npm install
npm run dev
\`\`\`

| Command | Purpose |
| --- | --- |
| \`npm run lint\` | Check ESLint & accessibility rules |
| \`npm test\` | Execute Vitest suite |
| \`npm run build\` | Compile TypeScript & bundle |

> **Privacy Note:** Zero user inputs leave your browser.`,
  },
  {
    id: 'api',
    label: 'API Endpoint Doc',
    content: `## \`POST /v1/deployments\`

Creates a new deployment preview from a branch reference.

### Request Payload

\`\`\`json
{
  "repository": "vinozz-dev/demo",
  "branch": "main",
  "environment": "production"
}
\`\`\`

### Response Codes

| Status | Meaning |
| --- | --- |
| \`201 Created\` | Deployment queued |
| \`400 Bad Request\` | Validation failed |
| \`401 Unauthorized\` | Missing bearer token |`,
  },
  {
    id: 'changelog',
    label: 'Release Changelog',
    content: `## v1.4.0 — Release Notes

### Added
- Added real-time Markdown preview with XSS sanitization
- Added keyboard quick switcher (\`Ctrl+K\`)

### Changed
- Improved JSON syntax error line and column reporting

### Fixed
- Handled multi-byte UTF-8 characters in Base64 codec`,
  },
  {
    id: 'adr',
    label: 'Architecture Note',
    content: `## ADR-001: Client-Only Execution Model

**Status:** Accepted

### Context
Developers frequently paste internal configs, tokens, and payloads into web utilities.

### Decision
Process every transformation strictly client-side with zero backend API calls or telemetry.

### Consequences
- Complete offline reliability
- Zero server infrastructure or data-retention risk`,
  },
];
