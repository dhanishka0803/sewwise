import React from 'react';
import Button from './Button';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
  className?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action, className = '' }) => (
  <div className={`flex flex-col items-center justify-center py-14 text-center ${className}`}>
    {icon && (
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
        style={{ backgroundColor: 'var(--bg)', color: 'var(--muted)' }}
      >
        {icon}
      </div>
    )}
    <h3 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>{title}</h3>
    {description && (
      <p className="text-sm mt-1.5 max-w-xs" style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
        {description}
      </p>
    )}
    {action && (
      <Button onClick={action.onClick} size="sm" className="mt-5">
        {action.label}
      </Button>
    )}
  </div>
);

export default EmptyState;
