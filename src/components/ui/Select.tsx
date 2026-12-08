import React from 'react';
import { cn } from '../../utils';

interface SelectOption { value: string; label: string; }

interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  label?: string;
  error?: string;
  hint?: string;
  options: SelectOption[];
  placeholder?: string;
  required?: boolean;
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, hint, options, placeholder, className, required, id, ...props }, ref) => {
    const selectId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label htmlFor={selectId} className="form-label">
            {label}
            {required && <span style={{ color: 'var(--risk)', marginLeft: '2px' }}>*</span>}
          </label>
        )}
        <select ref={ref} id={selectId} className={cn('form-select', error && 'has-error', className)} aria-invalid={!!error} {...props}>
          {placeholder && <option value="">{placeholder}</option>}
          {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        {error && <p className="form-error">{error}</p>}
        {hint && !error && <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{hint}</p>}
      </div>
    );
  }
);

Select.displayName = 'Select';

export default Select;
