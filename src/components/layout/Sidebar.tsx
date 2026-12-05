import { Command, ShieldCheck, X } from 'lucide-react';
import { TOOL_REGISTRY } from '../../tools/registry';
import type { ToolId } from '../../types/tools';
import { Button } from '../ui/Button';

interface SidebarProps {
  activeTool: ToolId;
  onSelectTool: (toolId: ToolId) => void;
  onOpenPalette: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeTool,
  onSelectTool,
  onOpenPalette,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const overviewTools = TOOL_REGISTRY.filter((t) => t.category === 'overview');
  const utilityTools = TOOL_REGISTRY.filter((t) => t.category !== 'overview');

  const handleSelect = (toolId: ToolId) => {
    onSelectTool(toolId);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen ? (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={onCloseMobile}
        />
      ) : null}

      <aside
        id="devflow-sidebar"
        className={`sidebar ${mobileOpen ? 'is-open' : ''}`.trim()}
        aria-label="Primary navigation"
      >
        <div className="brand-row">
          <button
            type="button"
            className="brand-link"
            onClick={() => handleSelect('dashboard')}
          >
            <span className="brand-mark" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M8 7L3 12L8 17"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M16 7L21 12L16 17"
                  stroke="#818cf8"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M13.5 5.5L10.5 18.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="brand-text">
              <span className="brand-name">DevFlow</span>
              <span className="brand-subtitle">Developer Toolkit</span>
            </span>
          </button>

          {mobileOpen ? (
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              aria-label="Close navigation"
              onClick={onCloseMobile}
            >
              <X size={16} aria-hidden="true" />
            </Button>
          ) : null}
        </div>

        <button
          type="button"
          className="quick-search-trigger"
          onClick={onOpenPalette}
          aria-label="Open quick tool switcher"
        >
          <span className="quick-search-left">
            <Command size={14} aria-hidden="true" />
            <span>Jump to tool...</span>
          </span>
          <kbd className="kbd-hint">Ctrl+K</kbd>
        </button>

        <nav aria-label="Workspace">
          <div className="nav-section">
            <div className="nav-section-label">Workspace</div>
            {overviewTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  className="nav-item"
                  aria-current={activeTool === tool.id ? 'page' : undefined}
                  onClick={() => handleSelect(tool.id)}
                >
                  <span className="nav-item-left">
                    <Icon size={16} className="nav-item-icon" aria-hidden="true" />
                    <span>{tool.shortName}</span>
                  </span>
                  <kbd className="kbd-hint">Alt+{tool.shortcut}</kbd>
                </button>
              );
            })}
          </div>

          <div className="nav-section" style={{ marginTop: '14px' }}>
            <div className="nav-section-label">Developer Tools</div>
            {utilityTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  className="nav-item"
                  aria-current={activeTool === tool.id ? 'page' : undefined}
                  onClick={() => handleSelect(tool.id)}
                >
                  <span className="nav-item-left">
                    <Icon size={16} className="nav-item-icon" aria-hidden="true" />
                    <span>{tool.shortName}</span>
                  </span>
                  <kbd className="kbd-hint">Alt+{tool.shortcut}</kbd>
                </button>
              );
            })}
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="privacy-footer-title">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>Privacy-First Engine</span>
          </div>
          <p className="privacy-footer-copy">
            All inputs are processed strictly inside browser memory. Nothing leaves your
            device.
          </p>
        </div>
      </aside>
    </>
  );
}
