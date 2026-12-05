import type { ToolDefinition } from '../../types/tools';
import { Badge } from './Badge';
import { EmptyState } from './EmptyState';
import { ToolHeader } from './ToolHeader';

interface MilestonePlaceholderProps {
  tool: ToolDefinition;
  milestoneLabel: string;
}

export function MilestonePlaceholder({ tool, milestoneLabel }: MilestonePlaceholderProps) {
  return (
    <section className="tool-view" aria-label={tool.name}>
      <ToolHeader
        title={tool.name}
        description={tool.description}
        badge={milestoneLabel}
        actions={<Badge variant="success">100% Client-Side</Badge>}
      />
      <div className="panel">
        <EmptyState
          icon={tool.icon}
          title={`${tool.name} scheduled in ${milestoneLabel}`}
          description={`This workspace module is scaffolded in the navigation shell and will be implemented in ${milestoneLabel}.`}
        />
      </div>
    </section>
  );
}
