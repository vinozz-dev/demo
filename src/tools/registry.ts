import {
  Binary,
  Braces,
  FileCode2,
  Fingerprint,
  GitCompareArrows,
  LayoutDashboard,
} from 'lucide-react';
import type { ToolDefinition, ToolId } from '../types/tools';

export const TOOL_REGISTRY: ToolDefinition[] = [
  {
    id: 'dashboard',
    name: 'Workspace Overview',
    shortName: 'Overview',
    description:
      'Launch everyday developer utilities in a fast, distraction-free, 100% client-side toolkit.',
    category: 'overview',
    shortcut: '1',
    icon: LayoutDashboard,
    highlights: ['Zero Network', 'Keyboard-First', 'Dark & Light'],
  },
  {
    id: 'json',
    name: 'JSON Studio',
    shortName: 'JSON Formatter',
    description:
      'Format, validate with line & column diagnostics, sort keys, and minify JSON payloads.',
    category: 'data',
    shortcut: '2',
    badge: 'Format & Validate',
    icon: Braces,
    highlights: ['Prettify', 'Minify', 'Diagnostics'],
  },
  {
    id: 'uuid',
    name: 'UUID Generator',
    shortName: 'UUID Generator',
    description:
      'Generate cryptographically random RFC 4122 v4 identifiers singly or in batches.',
    category: 'security',
    shortcut: '3',
    badge: 'CSPRNG v4',
    icon: Fingerprint,
    highlights: ['Batch up to 100', 'Plain / JSON', 'One-click Copy'],
  },
  {
    id: 'base64',
    name: 'Base64 Codec',
    shortName: 'Base64 Codec',
    description:
      'Encode and decode UTF-8 text and URL-safe Base64 strings with clear input validation.',
    category: 'security',
    shortcut: '4',
    badge: 'UTF-8 Safe',
    icon: Binary,
    highlights: ['Standard & URL-Safe', 'Swap Modes', 'Error Safe'],
  },
  {
    id: 'markdown',
    name: 'Markdown Live Preview',
    shortName: 'Markdown Preview',
    description:
      'Write GitHub-Flavored Markdown with real-time sanitized preview, templates, and export.',
    category: 'writing',
    shortcut: '5',
    badge: 'GFM + Sanitized',
    icon: FileCode2,
    highlights: ['Split View', 'XSS Safe', 'Templates'],
  },
  {
    id: 'diff',
    name: 'Text Diff Checker',
    shortName: 'Text Diff',
    description:
      'Compare two text snippets side-by-side or inline with line and intra-line change highlights.',
    category: 'writing',
    shortcut: '6',
    badge: 'Split & Unified',
    icon: GitCompareArrows,
    highlights: ['Token Highlight', 'Ignore Case/Space', 'Patch Copy'],
  },
];

export function getToolById(id: ToolId): ToolDefinition {
  return TOOL_REGISTRY.find((tool) => tool.id === id) ?? TOOL_REGISTRY[0];
}
