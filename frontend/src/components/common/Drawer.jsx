import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Drawer({ open, onClose, title, children, side = 'right', widthClass = 'max-w-lg' }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const sideClass = side === 'left' ? 'mr-auto border-r-[3px]' : 'ml-auto border-l-[3px]';

  return (
    <div
      className="fixed inset-0 z-50 flex bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Drawer'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className={`w-full ${widthClass} ${sideClass} border-ink bg-paper h-full flex flex-col shadow-[6px_6px_0_0_#000]`}>
        <div className="flex items-center justify-between border-b-[3px] border-ink bg-primary px-5 py-4">
          <h2 className="font-display text-lg font-extrabold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border-2 border-ink bg-white shadow-[2px_2px_0_0_#000] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}
