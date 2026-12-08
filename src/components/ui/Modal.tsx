import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  footer?: React.ReactNode;
}

const sizeMap = { sm: '400px', md: '540px', lg: '720px', xl: '960px' };

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, size = 'md', footer }) => {
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: 'rgb(46 26 51 / 0.4)' }}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className="relative flex flex-col animate-slide-up"
        style={{
          width: '100%',
          maxWidth: sizeMap[size],
          maxHeight: '90vh',
          backgroundColor: 'var(--surface)',
          borderRadius: '10px',
          border: '1px solid var(--line)',
          boxShadow: 'none',
        }}
      >
        {/* Header */}
        {title && (
          <div
            className="flex items-center justify-between flex-shrink-0 px-6 py-4"
            style={{ borderBottom: '1px solid var(--line)' }}
          >
            <h2 className="text-base font-semibold" style={{ color: 'var(--ink)' }}>{title}</h2>
            <button
              onClick={onClose}
              className="p-1.5 rounded-md transition-colors"
              style={{ color: 'var(--muted)' }}
              aria-label="Close"
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'var(--bg)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent'; }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        {!title && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-md transition-colors z-10"
            style={{ color: 'var(--muted)' }}
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {/* Footer */}
        {footer && (
          <div
            className="flex items-center justify-end gap-2.5 flex-shrink-0 px-6 py-4"
            style={{ borderTop: '1px solid var(--line)' }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
