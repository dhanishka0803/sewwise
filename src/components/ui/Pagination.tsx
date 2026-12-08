import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../utils';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  total?: number;
  limit?: number;
  className?: string;
}

const Pagination: React.FC<PaginationProps> = ({
  page,
  totalPages,
  onPageChange,
  total,
  limit,
  className,
}) => {
  if (totalPages <= 1) return null;

  const start = limit ? (page - 1) * limit + 1 : undefined;
  const end = limit && total ? Math.min(page * limit, total) : undefined;

  const pages: (number | '...')[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push('...');
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
      pages.push(i);
    }
    if (page < totalPages - 2) pages.push('...');
    pages.push(totalPages);
  }

  return (
    <div className={cn('flex items-center justify-between gap-4', className)}>
      {total !== undefined && start !== undefined && end !== undefined && (
        <p className="text-xs text-ink-muted">
          Showing {start}–{end} of {total}
        </p>
      )}
      <div className="flex items-center gap-1 ml-auto">
        <button
          className={cn(
            'p-1.5 rounded-lg text-sm transition-colors',
            page === 1
              ? 'text-ink-subtle cursor-not-allowed'
              : 'text-ink-light hover:bg-surface-raised cursor-pointer'
          )}
          onClick={() => page > 1 && onPageChange(page - 1)}
          disabled={page === 1}
          aria-label="Previous page"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {pages.map((p, i) =>
          p === '...' ? (
            <span key={`ellipsis-${i}`} className="px-2 text-ink-subtle">
              …
            </span>
          ) : (
            <button
              key={p}
              className={cn(
                'w-8 h-8 rounded-lg text-sm font-medium transition-colors',
                page === p
                  ? 'bg-ink text-blush'
                  : 'text-ink-light hover:bg-surface-raised'
              )}
              onClick={() => onPageChange(p as number)}
            >
              {p}
            </button>
          )
        )}

        <button
          className={cn(
            'p-1.5 rounded-lg text-sm transition-colors',
            page === totalPages
              ? 'text-ink-subtle cursor-not-allowed'
              : 'text-ink-light hover:bg-surface-raised cursor-pointer'
          )}
          onClick={() => page < totalPages && onPageChange(page + 1)}
          disabled={page === totalPages}
          aria-label="Next page"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
