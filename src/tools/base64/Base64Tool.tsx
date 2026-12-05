import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Binary,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { CopyButton } from '../../components/ui/CopyButton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ToolHeader } from '../../components/ui/ToolHeader';
import {
  BASE64_SAMPLES,
  decodeBase64,
  encodeBase64,
} from '../../utils/base64';

type CodecMode = 'encode' | 'decode';

export function Base64Tool() {
  const [mode, setMode] = useState<CodecMode>('encode');
  const [input, setInput] = useState(BASE64_SAMPLES.plain);
  const [urlSafe, setUrlSafe] = useState(false);
  const [omitPadding, setOmitPadding] = useState(false);

  const isEmpty = input.length === 0;

  const result = useMemo(() => {
    if (isEmpty) {
      return { ok: true as const, value: '', byteLength: 0 };
    }
    return mode === 'encode'
      ? encodeBase64(input, { urlSafe, omitPadding })
      : decodeBase64(input, { urlSafe });
  }, [input, isEmpty, mode, urlSafe, omitPadding]);

  const handleModeChange = (nextMode: CodecMode) => {
    setMode(nextMode);
  };

  const handleSwap = () => {
    if (!result.ok || isEmpty) return;
    const nextInput = result.value;
    setMode((prev) => (prev === 'encode' ? 'decode' : 'encode'));
    setInput(nextInput);
  };

  return (
    <section className="tool-view" aria-label="Base64 Codec">
      <ToolHeader
        title="Base64 Codec"
        description="Encode UTF-8 text to Base64 or decode Base64 strings back to readable text locally."
        badge="UTF-8 Safe"
        actions={
          <>
            <Button
              size="sm"
              onClick={() => {
                setInput(mode === 'encode' ? BASE64_SAMPLES.plain : BASE64_SAMPLES.encoded);
              }}
            >
              Load Sample
            </Button>
            <Button
              size="sm"
              disabled={!result.ok || isEmpty}
              onClick={handleSwap}
            >
              <ArrowLeftRight size={14} aria-hidden="true" />
              <span>Swap</span>
            </Button>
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
          <div className="segmented" role="group" aria-label="Conversion mode">
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={mode === 'encode'}
              onClick={() => handleModeChange('encode')}
            >
              Encode (Text → Base64)
            </button>
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={mode === 'decode'}
              onClick={() => handleModeChange('decode')}
            >
              Decode (Base64 → Text)
            </button>
          </div>
        </div>

        <div className="toolbar-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={urlSafe}
              onChange={(event) => setUrlSafe(event.target.checked)}
            />
            <span>URL-safe (- and _)</span>
          </label>

          {mode === 'encode' ? (
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={omitPadding}
                disabled={!urlSafe}
                onChange={(event) => setOmitPadding(event.target.checked)}
              />
              <span>Omit padding (=)</span>
            </label>
          ) : null}
        </div>
      </div>

      <div className="split-grid">
        <div className="panel">
          <div className="panel-header">
            <label htmlFor="base64-input" className="panel-title">
              <Binary size={15} aria-hidden="true" />
              <span>{mode === 'encode' ? 'Plain Text Input' : 'Base64 Input'}</span>
            </label>
            <div className="toolbar-group">
              <Badge>{input.length} chars</Badge>
              {!isEmpty ? (
                result.ok ? (
                  <Badge variant="success">
                    <CheckCircle2 size={12} aria-hidden="true" />
                    <span>Valid</span>
                  </Badge>
                ) : (
                  <Badge variant="error">
                    <AlertCircle size={12} aria-hidden="true" />
                    <span>Invalid</span>
                  </Badge>
                )
              ) : null}
            </div>
          </div>

          <textarea
            id="base64-input"
            className="code-textarea"
            spellCheck={false}
            placeholder={
              mode === 'encode'
                ? 'Type or paste UTF-8 text to encode...'
                : 'Paste a Base64 string to decode...'
            }
            value={input}
            onChange={(event) => setInput(event.target.value)}
          />
        </div>

        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">
              <span>{mode === 'encode' ? 'Base64 Output' : 'Decoded Text Output'}</span>
            </span>
            <div className="toolbar-group">
              {result.ok && !isEmpty ? (
                <>
                  <Badge>{result.byteLength} bytes</Badge>
                  <Badge variant="accent">{result.value.length} chars</Badge>
                </>
              ) : null}
              <CopyButton
                value={result.ok ? result.value : ''}
                disabled={!result.ok || isEmpty}
                label="Copy Output"
              />
            </div>
          </div>

          {isEmpty ? (
            <EmptyState
              icon={Binary}
              title="Ready to convert"
              description={
                mode === 'encode'
                  ? 'Enter plain text or UTF-8 content on the left to compute its Base64 representation.'
                  : 'Paste a standard or URL-safe Base64 string on the left to decode it back to text.'
              }
            />
          ) : !result.ok ? (
            <div className="panel-body" role="alert" aria-live="polite">
              <div className="alert alert-error">
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                <div>
                  <strong>Could not decode input</strong>
                  <p style={{ margin: '4px 0 0' }}>{result.error}</p>
                </div>
              </div>
            </div>
          ) : (
            <pre className="code-output" aria-label="Base64 conversion output">
              {result.value}
            </pre>
          )}
        </div>
      </div>
    </section>
  );
}
