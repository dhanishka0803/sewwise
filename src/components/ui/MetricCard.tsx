import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  iconBg?: string;
  trend?: { value: number; label?: string };
  className?: string;
  onClick?: () => void;
  accent?: boolean;  // highlight the value in accent colour
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  iconBg = 'var(--bg)',
  trend,
  className = '',
  onClick,
  accent = false,
}) => {
  return (
    <div
      className={`metric-card ${onClick ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
      style={onClick ? { cursor: 'pointer' } : undefined}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide" style={{ color: 'var(--muted)', letterSpacing: '0.06em' }}>
            {title}
          </p>
          <p
            className="text-2xl font-semibold mt-1 num"
            style={{ color: accent ? 'var(--brand)' : 'var(--ink)', letterSpacing: '-0.02em' }}
          >
            {value}
          </p>
          {subtitle && (
            <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{subtitle}</p>
          )}
        </div>
        {icon && (
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: iconBg }}
          >
            {icon}
          </div>
        )}
      </div>

      {trend !== undefined && (
        <div className="flex items-center gap-1 mt-2.5 pt-2.5" style={{ borderTop: '1px solid var(--line)' }}>
          {trend.value > 0 ? (
            <TrendingUp className="w-3.5 h-3.5" style={{ color: 'var(--ok)' }} />
          ) : trend.value < 0 ? (
            <TrendingDown className="w-3.5 h-3.5" style={{ color: 'var(--risk)' }} />
          ) : (
            <Minus className="w-3.5 h-3.5" style={{ color: 'var(--muted)' }} />
          )}
          <span className="text-xs font-medium" style={{ color: trend.value > 0 ? 'var(--ok)' : trend.value < 0 ? 'var(--risk)' : 'var(--muted)' }}>
            {Math.abs(trend.value)}%
          </span>
          {trend.label && <span className="text-xs" style={{ color: 'var(--muted)' }}>{trend.label}</span>}
        </div>
      )}
    </div>
  );
};

export default MetricCard;
