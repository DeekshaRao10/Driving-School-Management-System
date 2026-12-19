import { forwardRef, useId } from 'react';

const Select = forwardRef(function Select(
  { label, error, hint, id, options = [], placeholder, children, className = '', wrapperClass = '', ...props },
  ref
) {
  const autoId = useId();
  const selectId = id || autoId;

  return (
    <div className={`flex flex-col gap-1.5 ${wrapperClass}`}>
      {label && (
        <label htmlFor={selectId} className="text-sm font-bold tracking-tight text-ink">
          {label}
          {props.required && <span className="text-danger ml-0.5">*</span>}
        </label>
      )}
      <select
        ref={ref}
        id={selectId}
        className={`nb-input min-h-[44px] ${
          error ? 'border-danger bg-danger/5' : ''
        } ${className}`}
        aria-invalid={Boolean(error)}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value ?? opt.key} value={opt.value ?? opt.key}>
            {opt.label}
          </option>
        ))}
        {children}
      </select>
      {error && <p className="text-xs font-bold text-danger">{error}</p>}
      {!error && hint && <p className="text-xs text-ink/60">{hint}</p>}
    </div>
  );
});

export default Select;
