import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export const EmptyState = ({ icon, title, description, action, className }: EmptyStateProps) => (
  <div className={cn('empty-state', className)}>
    {icon && <div className="empty-icon">{icon}</div>}
    <h3>{title}</h3>
    <p>{description}</p>
    {action}
  </div>
);
