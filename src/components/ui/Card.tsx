import React from 'react';
import { cn } from '../../utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const Card: React.FC<CardProps> = ({ children, className, hover = false, onClick, padding = 'md' }) => {
  const p = { none: '', sm: 'p-5', md: 'p-6', lg: 'p-6' }[padding];
  return (
    <div
      className={cn(hover ? 'card-hover' : 'card', p, onClick && 'cursor-pointer', className)}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? e => e.key === 'Enter' && onClick() : undefined}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, action, className }) => (
  <div className={cn('flex items-start justify-between mb-4', className)}>
    <div>
      <h3 className="section-title" style={{ marginBottom: 0 }}>{title}</h3>
      {subtitle && <p className="text-sm mt-0.5" style={{ color: 'var(--muted)' }}>{subtitle}</p>}
    </div>
    {action && <div>{action}</div>}
  </div>
);

export default Card;
