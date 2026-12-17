import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  children?: ReactNode;
}

export const Card = ({ interactive, className, children, ...props }: CardProps) => (
  <div className={cn('card', interactive && 'card-interactive', className)} {...props}>
    {children}
  </div>
);
