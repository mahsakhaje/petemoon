import { forwardRef, InputHTMLAttributes } from 'react';
import { clsx } from 'clsx';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={clsx(
          'block w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm',
          'text-neutral-900 placeholder:text-neutral-400',
          'transition-colors focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:placeholder:text-neutral-500',
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = 'Input';
