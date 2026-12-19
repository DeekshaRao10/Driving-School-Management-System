import { forwardRef, useId } from 'react';

const Input = forwardRef(function Input(
  { label, error, hint, id, rightSlot, className = '', wrapperClass = '', ...props },
  ref
) {
  const autoId = useId();
  const inputId = id || autoId;

  return (
    <div className={`flex flex-col gap-1.5 ${wrapperClass}`}>
      {label && (
        <label htmlFor={inputId} className="text-sm font-bold tracking-tight text-ink">
          {label}
          {props.required && <span className="text-danger ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          className={`nb-input min-h-[44px] ${rightSlot ? 'pr-11' : ''} ${
            error ? 'border-danger bg-danger/5' : ''
          } ${className}`}
          aria-invalid={Boolean(error)}
          {...props}
        />
        {rightSlot && (
          <div className="absolute inset-y-0 right-2 flex items-center">{rightSlot}</div>
        )}
      </div>
      {error && <p className="text-xs font-bold text-danger">{error}</p>}
      {!error && hint && <p className="text-xs text-ink/60">{hint}</p>}
    </div>
  );
});

export default Input;
