export type JsonIndent = 2 | 4 | 'tab';

export interface JsonStats {
  keys: number;
  depth: number;
  byteSize: number;
  rootType: string;
}

export interface JsonValidationError {
  message: string;
  line?: number;
  column?: number;
  position?: number;
  linePreview?: string;
}

export interface JsonProcessResult {
  valid: boolean;
  formatted: string;
  minified: string;
  stats?: JsonStats;
  error?: JsonValidationError;
}

export interface JsonProcessOptions {
  indent?: JsonIndent;
  sortKeys?: boolean;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function sortJsonKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortJsonKeys);
  }
  if (isPlainObject(value)) {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value).sort((a, b) => a.localeCompare(b))) {
      sorted[key] = sortJsonKeys(value[key]);
    }
    return sorted;
  }
  return value;
}

function measureStructure(value: unknown): { keys: number; depth: number } {
  if (Array.isArray(value)) {
    let totalKeys = 0;
    let maxChildDepth = 0;
    for (const item of value) {
      const child = measureStructure(item);
      totalKeys += child.keys;
      if (child.depth > maxChildDepth) {
        maxChildDepth = child.depth;
      }
    }
    return { keys: totalKeys, depth: 1 + maxChildDepth };
  }

  if (isPlainObject(value)) {
    const entries = Object.values(value);
    let totalKeys = entries.length;
    let maxChildDepth = 0;
    for (const childVal of entries) {
      const child = measureStructure(childVal);
      totalKeys += child.keys;
      if (child.depth > maxChildDepth) {
        maxChildDepth = child.depth;
      }
    }
    return { keys: totalKeys, depth: 1 + maxChildDepth };
  }

  return { keys: 0, depth: 0 };
}

function describeRootType(value: unknown): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return `array (${value.length})`;
  return typeof value;
}

function extractErrorLocation(raw: string, message: string): JsonValidationError {
  const posMatch = /position\s+(\d+)/i.exec(message);
  if (posMatch) {
    const position = Number.parseInt(posMatch[1], 10);
    const clamped = Math.min(Math.max(position, 0), raw.length);
    const prefix = raw.slice(0, clamped);
    const lines = prefix.split('\n');
    const line = lines.length;
    const column = lines[lines.length - 1].length + 1;
    const rawLines = raw.split('\n');
    return {
      message,
      position,
      line,
      column,
      linePreview: rawLines[line - 1],
    };
  }

  const lineColMatch = /line\s+(\d+)\s+column\s+(\d+)/i.exec(message);
  if (lineColMatch) {
    const line = Number.parseInt(lineColMatch[1], 10);
    const column = Number.parseInt(lineColMatch[2], 10);
    const rawLines = raw.split('\n');
    return {
      message,
      line,
      column,
      linePreview: rawLines[line - 1],
    };
  }

  return { message };
}

export function formatByteSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export function processJson(
  input: string,
  options: JsonProcessOptions = {},
): JsonProcessResult {
  const { indent = 2, sortKeys = false } = options;
  const trimmed = input.trim();

  if (!trimmed) {
    return {
      valid: false,
      formatted: '',
      minified: '',
    };
  }

  try {
    const parsed: unknown = JSON.parse(input);
    const normalized = sortKeys ? sortJsonKeys(parsed) : parsed;
    const indentArg = indent === 'tab' ? '\t' : indent;
    const formatted = JSON.stringify(normalized, null, indentArg);
    const minified = JSON.stringify(normalized);
    const structure = measureStructure(normalized);
    const byteSize = new TextEncoder().encode(minified).length;

    return {
      valid: true,
      formatted,
      minified,
      stats: {
        keys: structure.keys,
        depth: structure.depth,
        byteSize,
        rootType: describeRootType(normalized),
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid JSON payload.';
    return {
      valid: false,
      formatted: '',
      minified: '',
      error: extractErrorLocation(input, message),
    };
  }
}

export const JSON_SAMPLES: Array<{ label: string; value: string }> = [
  {
    label: 'API Response',
    value: `{
  "service": "devflow-api",
  "version": "2.4.0",
  "privacy": {
    "telemetry": false,
    "localOnly": true
  },
  "endpoints": [
    { "method": "GET", "path": "/health", "status": 200 },
    { "method": "POST", "path": "/transform", "status": 201 }
  ]
}`,
  },
  {
    label: 'Package Config',
    value:
      '{"name":"devflow","private":true,"scripts":{"lint":"eslint .","test":"vitest run","build":"vite build"},"engines":{"node":">=20"}}',
  },
];
