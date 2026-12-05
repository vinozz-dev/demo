import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  GitCompareArrows,
  Trash2,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { CopyButton } from '../../components/ui/CopyButton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ToolHeader } from '../../components/ui/ToolHeader';
import { computeDiff, DIFF_SAMPLE } from '../../utils/diff';

type DiffViewMode = 'split' | 'unified';

export function DiffTool() {
  const [original, setOriginal] = useState(DIFF_SAMPLE.original);
  const [modified, setModified] = useState(DIFF_SAMPLE.modified);
  const [viewMode, setViewMode] = useState<DiffViewMode>('split');
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [changesOnly, setChangesOnly] = useState(false);

  const isEmpty = original.length === 0 && modified.length === 0;

  const diff = useMemo(
    () => computeDiff(original, modified, { ignoreWhitespace, ignoreCase }),
    [original, modified, ignoreWhitespace, ignoreCase],
  );

  const visibleUnifiedLines = useMemo(
    () =>
      changesOnly
        ? diff.lines.filter((line) => line.type !== 'unchanged')
        : diff.lines,
    [diff.lines, changesOnly],
  );

  const visibleSplitRows = useMemo(
    () =>
      changesOnly
        ? diff.splitRows.filter(
            (row) => row.left.type !== 'unchanged' || row.right.type !== 'unchanged',
          )
        : diff.splitRows,
    [diff.splitRows, changesOnly],
  );

  const handleSwap = () => {
    setOriginal(modified);
    setModified(original);
  };

  return (
    <section className="tool-view" aria-label="Text Diff Checker">
      <ToolHeader
        title="Text Diff Checker"
        description="Compare two text snippets locally with line-by-line and intra-line token highlights."
        badge="LCS Diff Engine"
        actions={
          <>
            <Button
              size="sm"
              onClick={() => {
                setOriginal(DIFF_SAMPLE.original);
                setModified(DIFF_SAMPLE.modified);
              }}
            >
              Load Sample
            </Button>
            <Button size="sm" disabled={isEmpty} onClick={handleSwap}>
              <ArrowLeftRight size={14} aria-hidden="true" />
              <span>Swap</span>
            </Button>
            <CopyButton
              value={diff.unifiedPatch}
              label="Copy Patch"
              disabled={isEmpty}
            />
            <Button
              size="sm"
              variant="ghost"
              disabled={isEmpty}
              onClick={() => {
                setOriginal('');
                setModified('');
              }}
            >
              <Trash2 size={14} aria-hidden="true" />
              <span>Clear All</span>
            </Button>
          </>
        }
      />

      <div className="toolbar">
        <div className="toolbar-group">
          <div className="segmented" role="group" aria-label="Diff view mode">
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={viewMode === 'split'}
              onClick={() => setViewMode('split')}
            >
              Split View
            </button>
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={viewMode === 'unified'}
              onClick={() => setViewMode('unified')}
            >
              Unified View
            </button>
          </div>
        </div>

        <div className="toolbar-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={ignoreWhitespace}
              onChange={(event) => setIgnoreWhitespace(event.target.checked)}
            />
            <span>Ignore whitespace</span>
          </label>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={ignoreCase}
              onChange={(event) => setIgnoreCase(event.target.checked)}
            />
            <span>Ignore case</span>
          </label>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={changesOnly}
              onChange={(event) => setChangesOnly(event.target.checked)}
            />
            <span>Changes only</span>
          </label>
        </div>
      </div>

      <div className="split-grid">
        <div className="panel">
          <div className="panel-header">
            <label htmlFor="diff-original-input" className="panel-title">
              <span>Original Text</span>
            </label>
            <Badge>{original ? original.split(/\r?\n/).length : 0} lines</Badge>
          </div>
          <textarea
            id="diff-original-input"
            className="code-textarea"
            style={{ minHeight: '210px' }}
            spellCheck={false}
            placeholder="Paste original text here..."
            value={original}
            onChange={(event) => setOriginal(event.target.value)}
          />
        </div>

        <div className="panel">
          <div className="panel-header">
            <label htmlFor="diff-modified-input" className="panel-title">
              <span>Modified Text</span>
            </label>
            <Badge>{modified ? modified.split(/\r?\n/).length : 0} lines</Badge>
          </div>
          <textarea
            id="diff-modified-input"
            className="code-textarea"
            style={{ minHeight: '210px' }}
            spellCheck={false}
            placeholder="Paste modified text here..."
            value={modified}
            onChange={(event) => setModified(event.target.value)}
          />
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">
            <GitCompareArrows size={15} aria-hidden="true" />
            <span>Comparison Result</span>
          </span>

          <div className="toolbar-group" aria-live="polite">
            {isEmpty ? (
              <Badge>Waiting for inputs</Badge>
            ) : diff.stats.identical ? (
              <Badge variant="success">
                <CheckCircle2 size={12} aria-hidden="true" />
                <span>Identical — no differences</span>
              </Badge>
            ) : (
              <>
                <Badge variant="success">+{diff.stats.added} additions</Badge>
                <Badge variant="error">-{diff.stats.removed} deletions</Badge>
                <Badge>{diff.stats.unchanged} unchanged</Badge>
              </>
            )}
          </div>
        </div>

        {isEmpty ? (
          <EmptyState
            icon={GitCompareArrows}
            title="Nothing to compare yet"
            description="Paste text into both editors above or load a sample diff to inspect highlighted additions and removals."
            action={
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  setOriginal(DIFF_SAMPLE.original);
                  setModified(DIFF_SAMPLE.modified);
                }}
              >
                Load Sample Diff
              </Button>
            }
          />
        ) : diff.stats.identical && changesOnly ? (
          <div className="panel-body">
            <div className="alert alert-success">
              <CheckCircle2 size={18} aria-hidden="true" />
              <span>Both inputs match under your current comparison options.</span>
            </div>
          </div>
        ) : viewMode === 'unified' ? (
          <div className="diff-container" aria-label="Unified diff output">
            {visibleUnifiedLines.map((line, index) => {
              const rowClass =
                line.type === 'added'
                  ? 'diff-is-added'
                  : line.type === 'removed'
                    ? 'diff-is-removed'
                    : '';
              const marker =
                line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' ';

              return (
                <div key={index} className={`diff-unified-row ${rowClass}`.trim()}>
                  <span className="diff-gutter">{line.oldLineNumber ?? ''}</span>
                  <span className="diff-gutter">{line.newLineNumber ?? ''}</span>
                  <span className="diff-marker">{marker}</span>
                  <span className="diff-cell">{line.text || ' '}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="diff-container" aria-label="Split diff output">
            {visibleSplitRows.map((row, index) => (
              <div key={index} className="diff-split-row">
                <div
                  className={`diff-split-pane ${
                    row.left.type === 'removed'
                      ? 'diff-is-removed'
                      : row.left.type === 'empty'
                        ? 'diff-is-empty'
                        : ''
                  }`.trim()}
                >
                  <span className="diff-gutter">{row.left.lineNumber ?? ''}</span>
                  <span className="diff-cell">
                    {row.left.tokens.length === 0
                      ? ' '
                      : row.left.tokens.map((tok, tIdx) =>
                          tok.changed ? (
                            <mark key={tIdx} className="diff-inline-del">
                              {tok.text}
                            </mark>
                          ) : (
                            <span key={tIdx}>{tok.text}</span>
                          ),
                        )}
                  </span>
                </div>

                <div
                  className={`diff-split-pane ${
                    row.right.type === 'added'
                      ? 'diff-is-added'
                      : row.right.type === 'empty'
                        ? 'diff-is-empty'
                        : ''
                  }`.trim()}
                >
                  <span className="diff-gutter">{row.right.lineNumber ?? ''}</span>
                  <span className="diff-cell">
                    {row.right.tokens.length === 0
                      ? ' '
                      : row.right.tokens.map((tok, tIdx) =>
                          tok.changed ? (
                            <mark key={tIdx} className="diff-inline-add">
                              {tok.text}
                            </mark>
                          ) : (
                            <span key={tIdx}>{tok.text}</span>
                          ),
                        )}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
