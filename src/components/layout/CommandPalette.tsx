import { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { TOOL_REGISTRY } from '../../tools/registry';
import type { ToolId } from '../../types/tools';
import { Button } from '../ui/Button';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectTool: (toolId: ToolId) => void;
}

export function CommandPalette({
  open,
  onClose,
  onSelectTool,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const filteredTools = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return TOOL_REGISTRY;
    return TOOL_REGISTRY.filter(
      (tool) =>
        tool.name.toLowerCase().includes(trimmed) ||
        tool.description.toLowerCase().includes(trimmed) ||
        tool.highlights.some((tag) => tag.toLowerCase().includes(trimmed)),
    );
  }, [query]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="palette-title"
      >
        <div className="modal-header">
          <h2 id="palette-title" className="modal-title">
            <Search size={17} aria-hidden="true" />
            <span>Quick Tool Switcher</span>
          </h2>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            aria-label="Close tool switcher"
            onClick={onClose}
          >
            <X size={16} aria-hidden="true" />
          </Button>
        </div>

        <div className="modal-body">
          <label htmlFor="tool-palette-search" className="sr-only">
            Filter developer tools
          </label>
          <input
            id="tool-palette-search"
            type="search"
            className="text-input"
            placeholder="Search tools (e.g. json, uuid, base64, markdown, diff)..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            // eslint-disable-next-line jsx-a11y/no-autofocus
            autoFocus
          />

          <div className="palette-list">
            {filteredTools.length === 0 ? (
              <p className="info-tile-body" style={{ padding: '12px 4px' }}>
                No matching tools found for &ldquo;{query}&rdquo;.
              </p>
            ) : (
              filteredTools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    className="palette-item"
                    onClick={() => {
                      onSelectTool(tool.id);
                      onClose();
                    }}
                  >
                    <span className="nav-item-left">
                      <Icon size={16} className="nav-item-icon" aria-hidden="true" />
                      <span>
                        <strong style={{ display: 'block', fontSize: '0.88rem' }}>
                          {tool.name}
                        </strong>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          {tool.description}
                        </span>
                      </span>
                    </span>
                    <kbd className="kbd-hint">Alt+{tool.shortcut}</kbd>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
