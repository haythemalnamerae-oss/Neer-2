import React from 'react';
import { cn } from '../../lib/utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  prefixIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, prefixIcon, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || (label ? `input-${generatedId}` : undefined);
    const errorId = inputId ? `${inputId}-error` : undefined;
    const hintId = inputId ? `${inputId}-hint` : undefined;

    return (
      <div className="w-full space-y-1.5 text-right">
        {label && inputId && (
          <label htmlFor={inputId} className="block text-xs font-semibold text-[#294638] sm:text-sm">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {prefixIcon && (
            <span aria-hidden="true" className="pointer-events-none absolute right-3.5 inline-flex items-center justify-center text-[#567361] [&>svg]:h-4.5 [&>svg]:w-4.5">
              {prefixIcon}
            </span>
          )}
          <input
            id={inputId}
            ref={ref}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : hint ? hintId : undefined}
            className={cn(
              'min-h-11 w-full rounded-xl border border-[#DCE5DE] bg-white px-3.5 py-2.5 text-sm font-medium text-[#20382A] outline-none transition placeholder:text-[#91A095] focus:border-[#73927D] focus:ring-4 focus:ring-[#73927D]/10',
              prefixIcon ? 'pr-11' : '',
              error && 'border-[#C66B64] focus:border-[#C66B64] focus:ring-[#C66B64]/10',
              className
            )}
            {...props}
          />
        </div>
        {hint && !error && <p id={hintId} className="text-xs leading-5 text-[#65796B]">{hint}</p>}
        {error && <p id={errorId} role="alert" className="text-xs font-semibold leading-5 text-[#A3423A]">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
