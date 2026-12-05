import type { ReactNode } from 'react';
import { Badge } from './Badge';

interface ToolHeaderProps {
  title: string;
  description: string;
  badge?: string;
  actions?: ReactNode;
}

export function ToolHeader({
  title,
  description,
  badge,
  actions,
}: ToolHeaderProps) {
  return (
    <div className="tool-header">
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <h2 className="tool-header-title">{title}</h2>
          {badge ? <Badge variant="accent">{badge}</Badge> : null}
        </div>
        <p className="tool-header-description">{description}</p>
      </div>
      {actions ? <div className="tool-header-actions">{actions}</div> : null}
    </div>
  );
}
