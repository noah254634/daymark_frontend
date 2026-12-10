import { forwardRef } from 'react';

const Input = forwardRef(function Input(
  { label, id, error, helperText, className = '', ...props },
  ref
) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-[var(--color-ink)]"
        >
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        className={[
          'w-full rounded-sm border px-3 py-2 text-sm text-[var(--color-ink)]',
          'bg-white placeholder:text-gray-400',
          'focus:outline-hidden focus:ring-2 focus:ring-[var(--color-savanna)] focus:border-transparent',
          'transition-colors duration-150',
          error
            ? 'border-red-500 focus:ring-red-500'
            : 'border-gray-300',
          className,
        ].join(' ')}
        aria-invalid={!!error}
        aria-describedby={
          error ? `${inputId}-error` : helperText ? `${inputId}-hint` : undefined
        }
        {...props}
      />
      {error && (
        <p id={`${inputId}-error`} className="text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
      {!error && helperText && (
        <p id={`${inputId}-hint`} className="text-xs text-gray-500">
          {helperText}
        </p>
      )}
    </div>
  );
});

export default Input;
