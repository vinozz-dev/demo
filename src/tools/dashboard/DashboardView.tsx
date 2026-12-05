import { ArrowRight, Keyboard, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import type { ToolId } from '../../types/tools';
import { Badge } from '../../components/ui/Badge';
import { TOOL_REGISTRY } from '../registry';

interface DashboardViewProps {
  onSelectTool: (toolId: ToolId) => void;
  recentTools: ToolId[];
}

export function DashboardView({ onSelectTool, recentTools }: DashboardViewProps) {
  const utilityTools = TOOL_REGISTRY.filter((tool) => tool.id !== 'dashboard');

  return (
    <section className="tool-view" aria-label="DevFlow Dashboard">
      <div className="hero-card">
        <div>
          <div className="hero-eyebrow">
            <Sparkles size={14} aria-hidden="true" />
            <span>Local-First Developer Workspace</span>
          </div>
          <h2 className="hero-title">Everyday dev utilities, zero cloud leakage.</h2>
          <p className="hero-subtitle">
            Format JSON payloads, generate cryptographically secure UUIDs, encode Base64,
            author GitHub-Flavored Markdown, and compare text diffs—all inside browser memory.
          </p>
        </div>

        <div className="hero-metrics">
          <div className="metric-pill">
            <div className="metric-value">{utilityTools.length}</div>
            <div className="metric-label">Integrated Tools</div>
          </div>
          <div className="metric-pill">
            <div className="metric-value">0 KB</div>
            <div className="metric-label">Network Payload</div>
          </div>
          <div className="metric-pill">
            <div className="metric-value">100%</div>
            <div className="metric-label">Client-Side</div>
          </div>
        </div>
      </div>

      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '12px',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 650 }}>
            Developer Utilities
          </h3>
          {recentTools.length > 0 ? (
            <Badge variant="accent">
              Recent: {recentTools.map((id) => id.toUpperCase()).join(' · ')}
            </Badge>
          ) : null}
        </div>

        <div className="tool-cards-grid">
          {utilityTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                className="tool-card"
                onClick={() => onSelectTool(tool.id)}
              >
                <div className="tool-card-top">
                  <span className="tool-card-icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <kbd className="kbd-hint">Alt+{tool.shortcut}</kbd>
                    <ArrowRight size={15} style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
                  </span>
                </div>

                <div>
                  <h4 className="tool-card-title">{tool.name}</h4>
                  <p className="tool-card-desc">{tool.description}</p>
                </div>

                <div className="tool-card-tags">
                  {tool.highlights.map((tag) => (
                    <Badge key={tag}>{tag}</Badge>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="architecture-grid">
        <div className="info-tile">
          <h3 className="info-tile-title">
            <ShieldCheck size={16} style={{ color: 'var(--success-text)' }} aria-hidden="true" />
            <span>Strict Privacy Guarantee</span>
          </h3>
          <p className="info-tile-body">
            Safe for sensitive configuration files, API payloads, tokens, and internal specs.
            No telemetry, cookies, or third-party scripts ever run.
          </p>
        </div>

        <div className="info-tile">
          <h3 className="info-tile-title">
            <Zap size={16} style={{ color: 'var(--accent-cyan)' }} aria-hidden="true" />
            <span>Instant Client Execution</span>
          </h3>
          <p className="info-tile-body">
            Powered by native browser APIs including Web Crypto and UTF-8 TextEncoder for
            sub-millisecond feedback even offline.
          </p>
        </div>

        <div className="info-tile">
          <h3 className="info-tile-title">
            <Keyboard size={16} style={{ color: 'var(--accent-primary-hover)' }} aria-hidden="true" />
            <span>Keyboard Navigation</span>
          </h3>
          <p className="info-tile-body">
            Press <kbd className="kbd-hint">Ctrl+K</kbd> / <kbd className="kbd-hint">⌘K</kbd>{' '}
            for quick search, or <kbd className="kbd-hint">Alt+1</kbd> through{' '}
            <kbd className="kbd-hint">Alt+6</kbd> to switch tools directly.
          </p>
        </div>
      </div>
    </section>
  );
}
