const VARIANTS = {
  primary: 'bg-ink text-white border-ink shadow-[0_6px_16px_-4px_rgba(24,24,27,0.25)]',
  coral: 'bg-coral text-white border-coral shadow-[0_6px_16px_-4px_rgba(229,72,58,0.32)]',
  accent: 'bg-accent text-white border-accent shadow-[0_6px_16px_-4px_rgba(24,169,121,0.28)]',
  info: 'bg-info text-white border-info',
  warn: 'bg-warn text-ink border-warn',
  danger: 'bg-danger text-white border-danger',
  lilac: 'bg-lilac text-white border-lilac',
  secondary: 'bg-white text-ink border-ink/15 hover:bg-paper',
  ghost: 'bg-transparent border-transparent shadow-none hover:bg-muted/70 hover:translate-y-0',
};

const SIZES = {
  sm: 'px-3.5 py-1.5 text-xs min-h-[36px]',
  md: 'px-5 py-2.5 text-sm min-h-[44px]',
  lg: 'px-6 py-3 text-base min-h-[48px]',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`nb-btn ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && (
        <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}
