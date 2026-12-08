import React from 'react';
import { cn } from '../../utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  required?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, icon, iconRight, className, required, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label htmlFor={inputId} className="form-label">
            {label}
            {required && <span style={{ color: 'var(--risk)', marginLeft: '2px' }}>*</span>}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" style={{ color: 'var(--muted)' }}>
              {icon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn('form-input', icon && 'pl-9', iconRight && 'pr-9', error && 'has-error', className)}
            aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
            aria-invalid={!!error}
            {...props}
          />
          {iconRight && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center" style={{ color: 'var(--muted)' }}>
              {iconRight}
            </div>
          )}
        </div>
        {error && <p id={`${inputId}-error`} className="form-error" role="alert">{error}</p>}
        {hint && !error && <p id={`${inputId}-hint`} className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{hint}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
