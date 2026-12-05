import { useMemo, useState } from 'react';
import { Fingerprint, RefreshCw, Trash2 } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { CopyButton } from '../../components/ui/CopyButton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ToolHeader } from '../../components/ui/ToolHeader';
import {
  clampUuidCount,
  formatUuid,
  generateUuidBatch,
  MAX_UUID_BATCH,
  MIN_UUID_BATCH,
} from '../../utils/uuid';

const COUNT_PRESETS = [1, 5, 10, 25];

export function UuidTool() {
  const [countInput, setCountInput] = useState('5');
  const [uppercase, setUppercase] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [braces, setBraces] = useState(false);
  const [exportFormat, setExportFormat] = useState<'lines' | 'json'>('lines');
  const [rawUuids, setRawUuids] = useState<string[]>(() => generateUuidBatch(5));

  const parsedCount = Number(countInput);
  const countValid =
    Number.isInteger(parsedCount) &&
    parsedCount >= MIN_UUID_BATCH &&
    parsedCount <= MAX_UUID_BATCH;

  const formattedUuids = useMemo(
    () => rawUuids.map((id) => formatUuid(id, { uppercase, hyphens, braces })),
    [rawUuids, uppercase, hyphens, braces],
  );

  const bulkOutput = useMemo(() => {
    if (formattedUuids.length === 0) return '';
    return exportFormat === 'json'
      ? JSON.stringify(formattedUuids, null, 2)
      : formattedUuids.join('\n');
  }, [formattedUuids, exportFormat]);

  const handleGenerate = (targetCount?: number) => {
    const count = targetCount !== undefined ? targetCount : clampUuidCount(parsedCount);
    setCountInput(String(count));
    setRawUuids(generateUuidBatch(count));
  };

  return (
    <section className="tool-view" aria-label="UUID Generator">
      <ToolHeader
        title="UUID Generator"
        description="Generate cryptographically strong RFC 4122 v4 UUIDs locally using Web Crypto."
        badge="RFC 4122 v4"
        actions={
          <>
            <Button
              size="sm"
              variant="primary"
              disabled={!countValid}
              onClick={() => handleGenerate()}
            >
              <RefreshCw size={14} aria-hidden="true" />
              <span>Generate</span>
            </Button>

            <CopyButton
              value={bulkOutput}
              label={`Copy All (${formattedUuids.length})`}
              copiedLabel="Copied All"
              disabled={formattedUuids.length === 0}
            />

            <Button
              size="sm"
              variant="ghost"
              disabled={formattedUuids.length === 0}
              onClick={() => setRawUuids([])}
            >
              <Trash2 size={14} aria-hidden="true" />
              <span>Clear</span>
            </Button>
          </>
        }
      />

      <div className="toolbar">
        <div className="toolbar-group">
          <label
            htmlFor="uuid-count-input"
            style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}
          >
            Quantity:
          </label>
          <input
            id="uuid-count-input"
            type="number"
            min={MIN_UUID_BATCH}
            max={MAX_UUID_BATCH}
            className="text-input"
            style={{ width: '82px' }}
            value={countInput}
            onChange={(event) => setCountInput(event.target.value)}
            aria-invalid={!countValid}
          />

          <div className="toolbar-group" role="group" aria-label="Quick batch sizes">
            {COUNT_PRESETS.map((preset) => (
              <Button
                key={preset}
                size="sm"
                variant={parsedCount === preset ? 'primary' : 'default'}
                onClick={() => handleGenerate(preset)}
              >
                {preset}
              </Button>
            ))}
          </div>
        </div>

        <div className="toolbar-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={uppercase}
              onChange={(event) => setUppercase(event.target.checked)}
            />
            <span>Uppercase</span>
          </label>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={hyphens}
              onChange={(event) => setHyphens(event.target.checked)}
            />
            <span>Hyphens</span>
          </label>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={braces}
              onChange={(event) => setBraces(event.target.checked)}
            />
            <span>Braces</span>
          </label>

          <div className="segmented" role="group" aria-label="Bulk copy format">
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={exportFormat === 'lines'}
              onClick={() => setExportFormat('lines')}
            >
              Plain
            </button>
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={exportFormat === 'json'}
              onClick={() => setExportFormat('json')}
            >
              JSON
            </button>
          </div>
        </div>
      </div>

      {!countValid ? (
        <div className="alert alert-error" role="alert">
          Please enter a whole number between {MIN_UUID_BATCH} and {MAX_UUID_BATCH}.
        </div>
      ) : null}

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">
            <Fingerprint size={15} aria-hidden="true" />
            <span>Generated Identifiers</span>
          </span>
          <Badge variant="accent">{formattedUuids.length} generated</Badge>
        </div>

        {formattedUuids.length === 0 ? (
          <EmptyState
            icon={Fingerprint}
            title="No UUIDs generated"
            description="Choose a batch size above and click Generate to create fresh RFC 4122 v4 identifiers."
            action={
              <Button size="sm" variant="primary" onClick={() => handleGenerate(5)}>
                Generate 5 UUIDs
              </Button>
            }
          />
        ) : (
          <ul
            aria-label="Generated UUID list"
            style={{
              listStyle: 'none',
              margin: 0,
              padding: 0,
            }}
          >
            {formattedUuids.map((uuid, index) => (
              <li
                key={`${uuid}-${index}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  padding: '10px 16px',
                  borderBottom:
                    index === formattedUuids.length - 1
                      ? 'none'
                      : '1px solid var(--border-subtle)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.75rem',
                      color: 'var(--text-muted)',
                      minWidth: '28px',
                    }}
                  >
                    #{String(index + 1).padStart(2, '0')}
                  </span>
                  <code
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.9rem',
                      wordBreak: 'break-all',
                    }}
                  >
                    {uuid}
                  </code>
                </div>

                <CopyButton
                  value={uuid}
                  label="Copy"
                  ariaLabel={`Copy UUID ${index + 1}`}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
