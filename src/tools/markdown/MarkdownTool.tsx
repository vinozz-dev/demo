import { useMemo, useRef, useState } from 'react';
import {
  Bold,
  Code,
  Download,
  Eye,
  FileCode2,
  Heading2,
  Italic,
  List,
  Quote,
  Table,
  Trash2,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { CopyButton } from '../../components/ui/CopyButton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ToolHeader } from '../../components/ui/ToolHeader';
import {
  getMarkdownStats,
  MARKDOWN_EXAMPLES,
  renderSafeMarkdown,
} from '../../utils/markdown';

type ViewLayout = 'split' | 'write' | 'preview';

const SNIPPETS = [
  { label: 'Heading', icon: Heading2, snippet: '\n## Section Heading\n' },
  { label: 'Bold', icon: Bold, snippet: '**bold text**' },
  { label: 'Italic', icon: Italic, snippet: '*italic text*' },
  { label: 'Code Block', icon: Code, snippet: '\n```ts\nconst ready = true;\n```\n' },
  { label: 'Quote', icon: Quote, snippet: '\n> Callout note\n' },
  { label: 'List', icon: List, snippet: '\n- Item one\n- Item two\n' },
  {
    label: 'Table',
    icon: Table,
    snippet: '\n| Key | Value |\n| --- | --- |\n| env | local |\n',
  },
];

export function MarkdownTool() {
  const [markdown, setMarkdown] = useState(MARKDOWN_EXAMPLES[0].content);
  const [selectedExample, setSelectedExample] = useState(MARKDOWN_EXAMPLES[0].id);
  const [layout, setLayout] = useState<ViewLayout>('split');
  const editorRef = useRef<HTMLTextAreaElement | null>(null);

  const renderedHtml = useMemo(() => renderSafeMarkdown(markdown), [markdown]);
  const stats = useMemo(() => getMarkdownStats(markdown), [markdown]);
  const isEmpty = markdown.trim().length === 0;

  const insertSnippet = (snippet: string) => {
    const textarea = editorRef.current;
    if (!textarea) {
      setMarkdown((prev) => `${prev}${snippet}`);
      return;
    }

    const start = textarea.selectionStart ?? markdown.length;
    const end = textarea.selectionEnd ?? markdown.length;
    const nextValue =
      markdown.slice(0, start) + snippet + markdown.slice(end);
    setMarkdown(nextValue);

    window.requestAnimationFrame(() => {
      textarea.focus();
      const cursor = start + snippet.length;
      textarea.setSelectionRange(cursor, cursor);
    });
  };

  const handleDownload = () => {
    if (isEmpty) return;
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'devflow-document.md';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="tool-view" aria-label="Markdown Live Preview">
      <ToolHeader
        title="Markdown Live Preview"
        description="Author GitHub-Flavored Markdown with real-time XSS-sanitized HTML preview, templates, and export."
        badge="GFM + DOMPurify"
        actions={
          <>
            <CopyButton
              value={markdown}
              label="Copy Markdown"
              disabled={isEmpty}
            />
            <CopyButton
              value={renderedHtml}
              label="Copy HTML"
              disabled={isEmpty}
            />
            <Button size="sm" disabled={isEmpty} onClick={handleDownload}>
              <Download size={14} aria-hidden="true" />
              <span>Export .md</span>
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={isEmpty}
              onClick={() => setMarkdown('')}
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
            htmlFor="markdown-example-select"
            style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}
          >
            Example:
          </label>
          <select
            id="markdown-example-select"
            className="select-input"
            value={selectedExample}
            onChange={(event) => {
              const id = event.target.value;
              setSelectedExample(id);
              const found = MARKDOWN_EXAMPLES.find((ex) => ex.id === id);
              if (found) setMarkdown(found.content);
            }}
          >
            {MARKDOWN_EXAMPLES.map((example) => (
              <option key={example.id} value={example.id}>
                {example.label}
              </option>
            ))}
          </select>

          <div className="toolbar-group" role="group" aria-label="Formatting snippets">
            {SNIPPETS.map((item) => {
              const Icon = item.icon;
              return (
                <Button
                  key={item.label}
                  size="sm"
                  aria-label={`Insert ${item.label}`}
                  title={`Insert ${item.label}`}
                  onClick={() => insertSnippet(item.snippet)}
                >
                  <Icon size={14} aria-hidden="true" />
                </Button>
              );
            })}
          </div>
        </div>

        <div className="toolbar-group">
          <div className="segmented" role="group" aria-label="Editor layout">
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={layout === 'split'}
              onClick={() => setLayout('split')}
            >
              Split
            </button>
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={layout === 'write'}
              onClick={() => setLayout('write')}
            >
              Write
            </button>
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={layout === 'preview'}
              onClick={() => setLayout('preview')}
            >
              Preview
            </button>
          </div>
        </div>
      </div>

      <div className={layout === 'split' ? 'split-grid' : ''}>
        {layout !== 'preview' ? (
          <div className="panel">
            <div className="panel-header">
              <label htmlFor="markdown-editor" className="panel-title">
                <FileCode2 size={15} aria-hidden="true" />
                <span>Markdown Source</span>
              </label>
              <div className="toolbar-group">
                <Badge>{stats.lines} lines</Badge>
                <Badge>{stats.words} words</Badge>
                <Badge variant="accent">{stats.characters} chars</Badge>
              </div>
            </div>

            <textarea
              ref={editorRef}
              id="markdown-editor"
              className="code-textarea"
              style={{ minHeight: '420px' }}
              placeholder="Write Markdown here or pick a template from the toolbar..."
              value={markdown}
              onChange={(event) => setMarkdown(event.target.value)}
            />
          </div>
        ) : null}

        {layout !== 'write' ? (
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">
                <Eye size={15} aria-hidden="true" />
                <span>Live Preview</span>
              </span>
              <div className="toolbar-group">
                {stats.readingMinutes > 0 ? (
                  <Badge variant="success">~{stats.readingMinutes} min read</Badge>
                ) : (
                  <Badge>Empty</Badge>
                )}
              </div>
            </div>

            {isEmpty ? (
              <EmptyState
                icon={FileCode2}
                title="Nothing to preview yet"
                description="Type Markdown in the editor or choose an example template above to preview headings, code blocks, and tables."
                action={
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => setMarkdown(MARKDOWN_EXAMPLES[0].content)}
                  >
                    Load README Example
                  </Button>
                }
              />
            ) : (
              <div
                className="markdown-preview"
                aria-label="Rendered Markdown preview"
                dangerouslySetInnerHTML={{ __html: renderedHtml }}
              />
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}
