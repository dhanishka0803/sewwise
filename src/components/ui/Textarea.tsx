import React from 'react';
import { cn } from '../../utils';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
}

const Textarea: React.FC<TextareaProps> = ({
  label,
  error,
  hint,
  className,
  required,
  id,
  rows = 3,
  ...props
}) => {
  const textareaId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={textareaId} className="form-label">
          {label}
          {required && <span className="text-risk ml-0.5">*</span>}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        className={cn(
          'form-textarea',
          error && 'border-risk focus:border-risk',
          className
        )}
        aria-invalid={!!error}
        {...props}
      />
      {error && <p className="form-error" role="alert">{error}</p>}
      {hint && !error && <p className="text-xs text-ink-muted mt-0.5">{hint}</p>}
    </div>
  );
};

export default Textarea;
