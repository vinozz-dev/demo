import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Braces,
  CheckCircle2,
  Minimize2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { CopyButton } from '../../components/ui/CopyButton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ToolHeader } from '../../components/ui/ToolHeader';
import {
  formatByteSize,
  JSON_SAMPLES,
  processJson,
  type JsonIndent,
} from '../../utils/json';

type JsonViewMode = 'formatted' | 'minified';

export function JsonTool() {
  const [input, setInput] = useState(JSON_SAMPLES[0].value);
  const [indent, setIndent] = useState<JsonIndent>(2);
  const [sortKeys, setSortKeys] = useState(false);
  const [outputMode, setOutputMode] = useState<JsonViewMode>('formatted');

  const result = useMemo(
    () => processJson(input, { indent, sortKeys }),
    [input, indent, sortKeys],
  );

  const isEmpty = input.trim().length === 0;
  const activeOutput = outputMode === 'minified' ? result.minified : result.formatted;

  const inputBytes = useMemo(() => new TextEncoder().encode(input).length, [input]);
  const outputBytes = useMemo(
    () => new TextEncoder().encode(activeOutput).length,
    [activeOutput],
  );

  const savingsPct =
    result.valid && outputMode === 'minified' && inputBytes > 0
      ? Math.max(0, Math.round(((inputBytes - outputBytes) / inputBytes) * 100))
      : null;

  const handleFormatInPlace = () => {
    setOutputMode('formatted');
    if (result.valid) {
      setInput(result.formatted);
    }
  };

  const handleMinifyInPlace = () => {
    setOutputMode('minified');
    if (result.valid) {
      setInput(result.minified);
    }
  };

  return (
    <section className="tool-view" aria-label="JSON Studio">
      <ToolHeader
        title="JSON Studio"
        description="Validate, format, sort keys, and minify JSON payloads locally with instant line & column diagnostics."
        badge="Client-Side Parser"
        actions={
          <>
            {JSON_SAMPLES.map((sample) => (
              <Button
                key={sample.label}
                size="sm"
                onClick={() => {
                  setInput(sample.value);
                  setOutputMode('formatted');
                }}
              >
                Load {sample.label}
              </Button>
            ))}
            <Button
              size="sm"
              variant="ghost"
              disabled={isEmpty}
              onClick={() => setInput('')}
            >
              <Trash2 size={14} aria-hidden="true" />
              <span>Clear</span>
            </Button>
          </>
        }
      />

      <div className="toolbar">
        <div className="toolbar-group">
          <label htmlFor="json-indent-select" style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            Indent:
          </label>
          <select
            id="json-indent-select"
            className="select-input"
            value={String(indent)}
            onChange={(event) => {
              const raw = event.target.value;
              setIndent(raw === 'tab' ? 'tab' : (Number(raw) as 2 | 4));
            }}
          >
            <option value="2">2 spaces</option>
            <option value="4">4 spaces</option>
            <option value="tab">Tab</option>
          </select>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={sortKeys}
              onChange={(event) => setSortKeys(event.target.checked)}
            />
            <span>Sort keys A–Z</span>
          </label>
        </div>

        <div className="toolbar-group">
          <div className="segmented" role="group" aria-label="Output mode">
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={outputMode === 'formatted'}
              onClick={() => setOutputMode('formatted')}
            >
              Formatted View
            </button>
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={outputMode === 'minified'}
              onClick={() => setOutputMode('minified')}
            >
              Minified View
            </button>
          </div>

          <Button
            size="sm"
            variant="primary"
            disabled={!result.valid}
            onClick={handleFormatInPlace}
          >
            <Sparkles size={14} aria-hidden="true" />
            <span>Format Input</span>
          </Button>

          <Button
            size="sm"
            disabled={!result.valid}
            onClick={handleMinifyInPlace}
          >
            <Minimize2 size={14} aria-hidden="true" />
            <span>Minify Input</span>
          </Button>
        </div>
      </div>

      <div className="split-grid">
        <div className="panel">
          <div className="panel-header">
            <label htmlFor="json-input-editor" className="panel-title">
              <Braces size={15} aria-hidden="true" />
              <span>JSON Input</span>
            </label>
            <div className="toolbar-group">
              <Badge>{formatByteSize(inputBytes)}</Badge>
              {isEmpty ? (
                <Badge>Waiting for input</Badge>
              ) : result.valid ? (
                <Badge variant="success">
                  <CheckCircle2 size={12} aria-hidden="true" />
                  <span>Valid JSON</span>
                </Badge>
              ) : (
                <Badge variant="error">
                  <AlertCircle size={12} aria-hidden="true" />
                  <span>Invalid JSON</span>
                </Badge>
              )}
            </div>
          </div>

          <textarea
            id="json-input-editor"
            className="code-textarea"
            spellCheck={false}
            placeholder='Paste raw JSON here, e.g. {"hello": "world"}'
            value={input}
            onChange={(event) => setInput(event.target.value)}
          />
        </div>

        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">
              <span>{outputMode === 'minified' ? 'Minified Output' : 'Formatted Output'}</span>
            </span>

            <div className="toolbar-group">
              {result.stats ? (
                <>
                  <Badge>{result.stats.rootType}</Badge>
                  <Badge>{result.stats.keys} keys</Badge>
                  <Badge>depth {result.stats.depth}</Badge>
                  <Badge variant="accent">{formatByteSize(outputBytes)}</Badge>
                  {savingsPct !== null && savingsPct > 0 ? (
                    <Badge variant="success">-{savingsPct}% size</Badge>
                  ) : null}
                </>
              ) : null}

              <CopyButton
                value={activeOutput}
                disabled={!result.valid}
                label="Copy Output"
              />
            </div>
          </div>

          {isEmpty ? (
            <EmptyState
              icon={Braces}
              title="No JSON input yet"
              description="Paste JSON into the left editor or load a sample payload to validate syntax, inspect keys, format, or minify."
              action={
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => setInput(JSON_SAMPLES[0].value)}
                >
                  Load Sample JSON
                </Button>
              }
            />
          ) : result.error ? (
            <div className="panel-body" role="alert" aria-live="polite">
              <div className="alert alert-error">
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>
                  <strong>
                    Syntax error
                    {result.error.line !== undefined
                      ? ` at Line ${result.error.line}, Column ${result.error.column ?? 1}`
                      : ''}
                  </strong>
                  <span>{result.error.message}</span>
                  {result.error.linePreview !== undefined ? (
                    <pre
                      style={{
                        margin: '4px 0 0',
                        padding: '10px',
                        borderRadius: 'var(--radius-xs)',
                        background: 'var(--bg-input)',
                        color: 'var(--text-primary)',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.8rem',
                        overflowX: 'auto',
                      }}
                    >
                      {result.error.linePreview}
                    </pre>
                  ) : null}
                </div>
              </div>
            </div>
          ) : (
            <pre className="code-output" aria-label="Processed JSON output">
              {activeOutput}
            </pre>
          )}
        </div>
      </div>
    </section>
  );
}
