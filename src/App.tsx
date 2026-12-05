import { useCallback, useEffect, useState } from 'react';
import { CommandPalette } from './components/layout/CommandPalette';
import { PrivacyModal } from './components/layout/PrivacyModal';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { MilestonePlaceholder } from './components/ui/MilestonePlaceholder';
import { useTheme } from './hooks/useTheme';
import { DashboardView } from './tools/dashboard/DashboardView';
import { Base64Tool } from './tools/base64/Base64Tool';
import { JsonTool } from './tools/json/JsonTool';
import { MarkdownTool } from './tools/markdown/MarkdownTool';
import { UuidTool } from './tools/uuid/UuidTool';
import { getToolById, TOOL_REGISTRY } from './tools/registry';
import type { ToolId } from './types/tools';

export function App() {
  const [activeToolId, setActiveToolId] = useState<ToolId>('dashboard');
  const [recentTools, setRecentTools] = useState<ToolId[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const selectTool = useCallback((toolId: ToolId) => {
    setActiveToolId(toolId);
    if (toolId !== 'dashboard') {
      setRecentTools((prev) => [toolId, ...prev.filter((id) => id !== toolId)].slice(0, 3));
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }

      if (event.altKey && !event.ctrlKey && !event.metaKey) {
        const matchedTool = TOOL_REGISTRY.find((tool) => tool.shortcut === event.key);
        if (matchedTool) {
          event.preventDefault();
          selectTool(matchedTool.id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectTool]);

  const activeTool = getToolById(activeToolId);

  const renderActiveTool = () => {
    switch (activeToolId) {
      case 'dashboard':
        return <DashboardView onSelectTool={selectTool} recentTools={recentTools} />;
      case 'json':
        return <JsonTool />;
      case 'uuid':
        return <UuidTool />;
      case 'base64':
        return <Base64Tool />;
      case 'markdown':
        return <MarkdownTool />;
      case 'diff':
        return <MilestonePlaceholder tool={activeTool} milestoneLabel="Issue #5" />;
      default:
        return <DashboardView onSelectTool={selectTool} recentTools={recentTools} />;
    }
  };

  return (
    <div className="app-shell">
      <a href="#main-workspace" className="skip-link">
        Skip to main content
      </a>

      <Sidebar
        activeTool={activeToolId}
        onSelectTool={selectTool}
        onOpenPalette={() => setPaletteOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="main-column">
        <TopBar
          activeTool={activeTool}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenPrivacy={() => setPrivacyOpen(true)}
          mobileMenuOpen={mobileMenuOpen}
          onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        />

        <main id="main-workspace" className="main-content" tabIndex={-1}>
          {renderActiveTool()}
        </main>
      </div>

      {privacyOpen ? (
        <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
      ) : null}
      {paletteOpen ? (
        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          onSelectTool={selectTool}
        />
      ) : null}
    </div>
  );
}

export default App;
