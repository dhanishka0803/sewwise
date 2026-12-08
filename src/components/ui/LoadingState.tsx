import React from 'react';
interface LoadingStateProps {
  text?: string;
  className?: string;
}

const LoadingState: React.FC<LoadingStateProps> = ({ text = 'Loading…', className = '' }) => (
  <div className={`space-y-4 py-8 ${className}`} role="status" aria-label={text}>
    <span className="sr-only">{text}</span>
    <div className="skeleton h-7 w-48 max-w-full" />
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div className="skeleton h-24 rounded-xl" />
      <div className="skeleton h-24 rounded-xl" />
      <div className="skeleton h-24 rounded-xl" />
    </div>
    <div className="skeleton h-56 rounded-xl" />
  </div>
);

export const SkeletonCard: React.FC = () => (
  <div className="card p-5">
    <div className="flex items-start gap-3">
      <div className="skeleton w-9 h-9 rounded-lg" />
      <div className="flex-1">
        <div className="skeleton h-3 w-24 rounded mb-2" />
        <div className="skeleton h-6 w-16 rounded" />
      </div>
    </div>
  </div>
);

export const SkeletonRow: React.FC<{ cols?: number }> = ({ cols = 5 }) => (
  <tr>
    {Array.from({ length: cols }).map((_, i) => (
      <td key={i} className="px-4 py-3">
        <div className="skeleton h-4 w-full rounded" />
      </td>
    ))}
  </tr>
);

export const SkeletonTable: React.FC<{ rows?: number; cols?: number }> = ({ rows = 5, cols = 5 }) => (
  <div className="table-wrapper">
    <table className="data-table">
      <thead>
        <tr>
          {Array.from({ length: cols }).map((_, i) => (
            <th key={i} className="px-4 py-3">
              <div className="skeleton h-3 w-20 rounded" />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }).map((_, i) => <SkeletonRow key={i} cols={cols} />)}
      </tbody>
    </table>
  </div>
);

export default LoadingState;
