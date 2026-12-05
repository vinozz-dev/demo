import { Menu, Moon, ShieldCheck, Sun } from 'lucide-react';
import type { ThemeMode, ToolDefinition } from '../../types/tools';
import { Button } from '../ui/Button';

interface TopBarProps {
  activeTool: ToolDefinition;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenPrivacy: () => void;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
}

export function TopBar({
  activeTool,
  theme,
  onToggleTheme,
  onOpenPrivacy,
  mobileMenuOpen,
  onToggleMobileMenu,
}: TopBarProps) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          className="mobile-menu-btn"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
          aria-controls="devflow-sidebar"
          onClick={onToggleMobileMenu}
        >
          <Menu size={18} aria-hidden="true" />
        </Button>

        <div className="topbar-title-group">
          <h1 className="topbar-title">{activeTool.name}</h1>
        </div>
      </div>

      <div className="topbar-actions">
        <Button
          variant="ghost"
          size="sm"
          onClick={onOpenPrivacy}
          aria-label="Inspect local-only privacy model"
        >
          <ShieldCheck size={15} style={{ color: 'var(--success-text)' }} aria-hidden="true" />
          <span>Local Only</span>
        </Button>

        <Button
          variant="default"
          size="sm"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          aria-pressed={theme === 'light'}
        >
          {theme === 'dark' ? (
            <>
              <Sun size={15} aria-hidden="true" />
              <span>Light</span>
            </>
          ) : (
            <>
              <Moon size={15} aria-hidden="true" />
              <span>Dark</span>
            </>
          )}
        </Button>
      </div>
    </header>
  );
}
