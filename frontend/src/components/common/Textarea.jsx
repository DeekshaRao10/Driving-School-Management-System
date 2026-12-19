import { forwardRef, useId } from 'react';

const Textarea = forwardRef(function Textarea(
  { label, error, hint, id, rows = 3, className = '', wrapperClass = '', ...props },
  ref
) {
  const autoId = useId();
  const areaId = id || autoId;

  return (
    <div className={`flex flex-col gap-1.5 ${wrapperClass}`}>
      {label && (
        <label htmlFor={areaId} className="text-sm font-bold tracking-tight text-ink">
          {label}
          {props.required && <span className="text-danger ml-0.5">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={areaId}
        rows={rows}
        className={`nb-input ${error ? 'border-danger bg-danger/5' : ''} ${className}`}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error && <p className="text-xs font-bold text-danger">{error}</p>}
      {!error && hint && <p className="text-xs text-ink/60">{hint}</p>}
    </div>
  );
});

export default Textarea;
