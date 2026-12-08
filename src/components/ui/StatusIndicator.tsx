import React from 'react';
import { cn } from '../../utils';

interface StatusIndicatorProps {
  status: 'online' | 'offline' | 'warning' | 'error';
  label?: string;
  size?: 'sm' | 'md';
}

const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status, label, size = 'sm' }) => {
  const colors = {
    online: 'bg-success',
    offline: 'bg-muted',
    warning: 'bg-warning',
    error: 'bg-risk',
  };
  const dotSize = size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5';

  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn('rounded-full flex-shrink-0', dotSize, colors[status])} />
      {label && <span className="text-xs text-ink-light">{label}</span>}
    </span>
  );
};

export default StatusIndicator;
