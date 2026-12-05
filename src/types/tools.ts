import type { LucideIcon } from 'lucide-react';

export type ToolId =
  | 'dashboard'
  | 'json'
  | 'uuid'
  | 'base64'
  | 'markdown'
  | 'diff';

export type ThemeMode = 'dark' | 'light';

export interface ToolDefinition {
  id: ToolId;
  name: string;
  shortName: string;
  description: string;
  category: 'overview' | 'data' | 'security' | 'writing';
  shortcut: string;
  badge?: string;
  icon: LucideIcon;
  highlights: string[];
}
