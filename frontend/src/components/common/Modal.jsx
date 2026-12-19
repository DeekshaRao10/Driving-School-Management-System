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
  variant = 'light',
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

  const isDark = variant === 'dark';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto ${
        isDark ? 'bg-black/70 backdrop-blur-md' : 'bg-black/45 backdrop-blur-xs'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Dialog'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className={`w-full ${SIZES[size] || SIZES.md} my-auto max-h-[90vh] flex flex-col overflow-hidden fg-pop ${
          isDark
            ? 'rounded-3xl bg-coal/95 border border-[var(--color-line)] text-text shadow-[0_24px_80px_rgba(0,0,0,0.75)]'
            : 'bg-card border border-ink/10 rounded-3xl shadow-[0_24px_60px_-15px_rgba(0,0,0,0.25)]'
        }`}
      >
        <div
          className={`flex items-start justify-between gap-4 px-6 py-4 ${
            isDark ? 'border-b border-[var(--color-line)] bg-void/50' : 'border-b border-ink/10 bg-paper'
          }`}
        >
          <div>
            {title && (
              <h2 className={`font-display text-xl font-extrabold ${isDark ? 'text-text italic' : 'text-ink'}`}>
                {title}
              </h2>
            )}
            {subtitle && (
              <p className={`text-sm font-medium mt-0.5 ${isDark ? 'text-subtle' : 'text-ink/60'}`}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full cursor-pointer transition ${
              isDark
                ? 'border border-[var(--color-line)] bg-graphite text-subtle hover:text-text hover:border-white/25'
                : 'border border-ink/15 bg-white text-ink shadow-xs hover:bg-muted'
            }`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">{children}</div>
        {footer && (
          <div
            className={`flex flex-wrap items-center justify-end gap-3 px-6 py-4 ${
              isDark ? 'border-t border-[var(--color-line)] bg-void/40' : 'border-t border-ink/10 bg-paper'
            }`}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
