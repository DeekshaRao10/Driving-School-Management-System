import { useEffect } from 'react';
import { X } from 'lucide-react';

const SIZES = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
  xl: 'max-w-5xl',
};

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = 'md',
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Dialog'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className={`w-full ${SIZES[size] || SIZES.md} bg-card border-[3px] border-ink rounded-md shadow-[6px_6px_0_0_#000] my-auto max-h-[90vh] flex flex-col`}
      >
        <div className="flex items-start justify-between gap-4 border-b-[3px] border-ink bg-primary px-5 py-4 rounded-t-sm">
          <div>
            {title && <h2 className="font-display text-xl font-extrabold text-ink">{title}</h2>}
            {subtitle && <p className="text-sm font-medium text-ink/80 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border-[2.5px] border-ink bg-white text-ink shadow-[2px_2px_0_0_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">{children}</div>
        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-3 border-t-[3px] border-ink bg-muted px-5 py-4 rounded-b-sm">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
