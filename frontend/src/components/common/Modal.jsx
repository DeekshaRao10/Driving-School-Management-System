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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Dialog'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className={`w-full ${SIZES[size] || SIZES.md} bg-card border border-ink/10 rounded-3xl shadow-[0_24px_60px_-15px_rgba(0,0,0,0.25)] my-auto max-h-[90vh] flex flex-col overflow-hidden fg-pop`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink/10 bg-paper px-6 py-4">
          <div>
            {title && <h2 className="font-display text-xl font-extrabold text-ink">{title}</h2>}
            {subtitle && <p className="text-sm font-medium text-ink/60 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/15 bg-white text-ink shadow-xs hover:bg-muted cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">{children}</div>
        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-ink/10 bg-paper px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
