import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface BadgeProps {
  children: ReactNode;
  tone?: 'green' | 'leaf' | 'sky' | 'harvest' | 'clay' | 'neutral' | 'purple';
  icon?: ReactNode;
  className?: string;
}

export const Badge = ({ children, tone = 'neutral', icon, className }: BadgeProps) => (
  <span className={cn('badge', `badge-${tone}`, className)}>
    {icon}
    {children}
  </span>
);
