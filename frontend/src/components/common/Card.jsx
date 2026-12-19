export default function Card({
  children,
  title,
  subtitle,
  action,
  accent,
  className = '',
  noPad = false,
  ...props
}) {
  return (
    <div
      className={`bg-card border border-ink/10 rounded-2xl shadow-[0_6px_24px_-6px_rgba(24,24,27,0.07)] ${
        noPad ? '' : 'p-5 sm:p-6'
      } ${className}`}
      {...props}
    >
      {(title || action) && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 ${
            noPad ? 'px-5 pt-5 pb-3' : 'mb-4'
          } ${accent ? 'border-b border-ink/10 pb-3.5' : ''}`}
        >
          <div>
            {title && <h3 className="font-display text-lg font-extrabold leading-tight">{title}</h3>}
            {subtitle && <p className="text-xs sm:text-sm text-ink/55 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="flex items-center gap-2">{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
