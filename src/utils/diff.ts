export type DiffLineType = 'unchanged' | 'added' | 'removed';

export interface DiffOptions {
  ignoreWhitespace?: boolean;
  ignoreCase?: boolean;
}

export interface DiffLine {
  type: DiffLineType;
  text: string;
  oldLineNumber: number | null;
  newLineNumber: number | null;
}

export interface InlineToken {
  text: string;
  changed: boolean;
}

export interface SplitDiffRow {
  left: {
    lineNumber: number | null;
    type: 'unchanged' | 'removed' | 'empty';
    tokens: InlineToken[];
  };
  right: {
    lineNumber: number | null;
    type: 'unchanged' | 'added' | 'empty';
    tokens: InlineToken[];
  };
}

export interface DiffStats {
  added: number;
  removed: number;
  unchanged: number;
  identical: boolean;
}

export interface DiffComputation {
  lines: DiffLine[];
  splitRows: SplitDiffRow[];
  stats: DiffStats;
  unifiedPatch: string;
}

function splitLines(text: string): string[] {
  if (!text) return [];
  return text.replace(/\r\n/g, '\n').split('\n');
}

function normalizeLine(line: string, options: DiffOptions): string {
  let result = line;
  if (options.ignoreWhitespace) {
    result = result.trim().replace(/\s+/g, ' ');
  }
  if (options.ignoreCase) {
    result = result.toLowerCase();
  }
  return result;
}

function computeLcsOps<T>(
  left: T[],
  right: T[],
  equals: (a: T, b: T) => boolean,
): Array<{ type: DiffLineType; leftIndex?: number; rightIndex?: number }> {
  const m = left.length;
  const n = right.length;

  let prefix = 0;
  while (prefix < m && prefix < n && equals(left[prefix], right[prefix])) {
    prefix += 1;
  }

  let suffix = 0;
  while (
    suffix < m - prefix &&
    suffix < n - prefix &&
    equals(left[m - 1 - suffix], right[n - 1 - suffix])
  ) {
    suffix += 1;
  }

  const ops: Array<{ type: DiffLineType; leftIndex?: number; rightIndex?: number }> = [];

  for (let i = 0; i < prefix; i += 1) {
    ops.push({ type: 'unchanged', leftIndex: i, rightIndex: i });
  }

  const midLeftCount = m - prefix - suffix;
  const midRightCount = n - prefix - suffix;

  if (midLeftCount === 0 && midRightCount > 0) {
    for (let j = 0; j < midRightCount; j += 1) {
      ops.push({ type: 'added', rightIndex: prefix + j });
    }
  } else if (midRightCount === 0 && midLeftCount > 0) {
    for (let i = 0; i < midLeftCount; i += 1) {
      ops.push({ type: 'removed', leftIndex: prefix + i });
    }
  } else if (midLeftCount > 0 && midRightCount > 0) {
    // Guard against quadratic memory explosion on huge pastes.
    if (midLeftCount * midRightCount > 250000) {
      for (let i = 0; i < midLeftCount; i += 1) {
        ops.push({ type: 'removed', leftIndex: prefix + i });
      }
      for (let j = 0; j < midRightCount; j += 1) {
        ops.push({ type: 'added', rightIndex: prefix + j });
      }
    } else {
      const cols = midRightCount + 1;
      const dp = new Uint32Array((midLeftCount + 1) * cols);

      for (let i = midLeftCount - 1; i >= 0; i -= 1) {
        for (let j = midRightCount - 1; j >= 0; j -= 1) {
          const idx = i * cols + j;
          if (equals(left[prefix + i], right[prefix + j])) {
            dp[idx] = 1 + dp[(i + 1) * cols + (j + 1)];
          } else {
            const down = dp[(i + 1) * cols + j];
            const rightVal = dp[i * cols + (j + 1)];
            dp[idx] = down >= rightVal ? down : rightVal;
          }
        }
      }

      let i = 0;
      let j = 0;
      while (i < midLeftCount && j < midRightCount) {
        if (equals(left[prefix + i], right[prefix + j])) {
          ops.push({
            type: 'unchanged',
            leftIndex: prefix + i,
            rightIndex: prefix + j,
          });
          i += 1;
          j += 1;
        } else if (dp[(i + 1) * cols + j] >= dp[i * cols + (j + 1)]) {
          ops.push({ type: 'removed', leftIndex: prefix + i });
          i += 1;
        } else {
          ops.push({ type: 'added', rightIndex: prefix + j });
          j += 1;
        }
      }
      while (i < midLeftCount) {
        ops.push({ type: 'removed', leftIndex: prefix + i });
        i += 1;
      }
      while (j < midRightCount) {
        ops.push({ type: 'added', rightIndex: prefix + j });
        j += 1;
      }
    }
  }

  for (let k = 0; k < suffix; k += 1) {
    ops.push({
      type: 'unchanged',
      leftIndex: m - suffix + k,
      rightIndex: n - suffix + k,
    });
  }

  return ops;
}

function tokenizeLine(line: string): string[] {
  if (!line) return [];
  return line.split(/(\s+|[(){}[\].,;:'"`=<>+\-/*&|!?])/).filter((t) => t.length > 0);
}

export function computeInlineTokens(
  leftLine: string,
  rightLine: string,
): { leftTokens: InlineToken[]; rightTokens: InlineToken[] } {
  const leftParts = tokenizeLine(leftLine);
  const rightParts = tokenizeLine(rightLine);
  const ops = computeLcsOps(leftParts, rightParts, (a, b) => a === b);

  const leftTokens: InlineToken[] = [];
  const rightTokens: InlineToken[] = [];

  for (const op of ops) {
    if (op.type === 'unchanged' && op.leftIndex !== undefined && op.rightIndex !== undefined) {
      leftTokens.push({ text: leftParts[op.leftIndex], changed: false });
      rightTokens.push({ text: rightParts[op.rightIndex], changed: false });
    } else if (op.type === 'removed' && op.leftIndex !== undefined) {
      leftTokens.push({ text: leftParts[op.leftIndex], changed: true });
    } else if (op.type === 'added' && op.rightIndex !== undefined) {
      rightTokens.push({ text: rightParts[op.rightIndex], changed: true });
    }
  }

  return { leftTokens, rightTokens };
}

export function computeDiff(
  original: string,
  modified: string,
  options: DiffOptions = {},
): DiffComputation {
  const rawLeft = splitLines(original);
  const rawRight = splitLines(modified);

  const normLeft = rawLeft.map((line) => normalizeLine(line, options));
  const normRight = rawRight.map((line) => normalizeLine(line, options));

  const ops = computeLcsOps(normLeft, normRight, (a, b) => a === b);

  const lines: DiffLine[] = ops.map((op) => {
    if (op.type === 'unchanged') {
      const leftIdx = op.leftIndex!;
      const rightIdx = op.rightIndex!;
      return {
        type: 'unchanged',
        text: rawRight[rightIdx],
        oldLineNumber: leftIdx + 1,
        newLineNumber: rightIdx + 1,
      };
    }
    if (op.type === 'removed') {
      const leftIdx = op.leftIndex!;
      return {
        type: 'removed',
        text: rawLeft[leftIdx],
        oldLineNumber: leftIdx + 1,
        newLineNumber: null,
      };
    }
    const rightIdx = op.rightIndex!;
    return {
      type: 'added',
      text: rawRight[rightIdx],
      oldLineNumber: null,
      newLineNumber: rightIdx + 1,
    };
  });

  const splitRows: SplitDiffRow[] = [];
  let cursor = 0;
  while (cursor < lines.length) {
    const current = lines[cursor];
    if (current.type === 'unchanged') {
      splitRows.push({
        left: {
          lineNumber: current.oldLineNumber,
          type: 'unchanged',
          tokens: [{ text: current.text, changed: false }],
        },
        right: {
          lineNumber: current.newLineNumber,
          type: 'unchanged',
          tokens: [{ text: current.text, changed: false }],
        },
      });
      cursor += 1;
      continue;
    }

    const removedBlock: DiffLine[] = [];
    const addedBlock: DiffLine[] = [];

    while (cursor < lines.length && lines[cursor].type === 'removed') {
      removedBlock.push(lines[cursor]);
      cursor += 1;
    }
    while (cursor < lines.length && lines[cursor].type === 'added') {
      addedBlock.push(lines[cursor]);
      cursor += 1;
    }

    const pairCount = Math.max(removedBlock.length, addedBlock.length);
    for (let i = 0; i < pairCount; i += 1) {
      const leftItem = removedBlock[i];
      const rightItem = addedBlock[i];

      if (leftItem && rightItem) {
        const inline = computeInlineTokens(leftItem.text, rightItem.text);
        splitRows.push({
          left: {
            lineNumber: leftItem.oldLineNumber,
            type: 'removed',
            tokens: inline.leftTokens,
          },
          right: {
            lineNumber: rightItem.newLineNumber,
            type: 'added',
            tokens: inline.rightTokens,
          },
        });
      } else if (leftItem) {
        splitRows.push({
          left: {
            lineNumber: leftItem.oldLineNumber,
            type: 'removed',
            tokens: [{ text: leftItem.text, changed: false }],
          },
          right: {
            lineNumber: null,
            type: 'empty',
            tokens: [],
          },
        });
      } else if (rightItem) {
        splitRows.push({
          left: {
            lineNumber: null,
            type: 'empty',
            tokens: [],
          },
          right: {
            lineNumber: rightItem.newLineNumber,
            type: 'added',
            tokens: [{ text: rightItem.text, changed: false }],
          },
        });
      }
    }
  }

  let added = 0;
  let removed = 0;
  let unchanged = 0;
  for (const line of lines) {
    if (line.type === 'added') added += 1;
    else if (line.type === 'removed') removed += 1;
    else unchanged += 1;
  }

  const unifiedPatch = [
    '--- original',
    '+++ modified',
    ...lines.map((line) => {
      if (line.type === 'added') return `+ ${line.text}`;
      if (line.type === 'removed') return `- ${line.text}`;
      return `  ${line.text}`;
    }),
  ].join('\n');

  return {
    lines,
    splitRows,
    stats: {
      added,
      removed,
      unchanged,
      identical: added === 0 && removed === 0,
    },
    unifiedPatch,
  };
}

export const DIFF_SAMPLE = {
  original: `{
  "service": "devflow",
  "port": 3000,
  "cache": "memory",
  "features": ["json", "uuid", "base64"]
}`,
  modified: `{
  "service": "devflow-pro",
  "port": 4000,
  "telemetry": false,
  "cache": "memory",
  "features": ["json", "uuid", "base64", "diff"]
}`,
};
