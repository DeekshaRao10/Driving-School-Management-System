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
      className={`bg-card border-[3px] border-ink rounded-md shadow-[4px_4px_0_0_#000] ${
        noPad ? '' : 'p-5 sm:p-6'
      } ${className}`}
      {...props}
    >
      {(title || action) && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 ${
            noPad ? 'px-5 pt-5 pb-3' : 'mb-4'
          } ${accent ? `border-b-[3px] border-ink pb-3` : ''}`}
        >
          <div>
            {title && <h3 className="font-display text-lg font-extrabold leading-tight">{title}</h3>}
            {subtitle && <p className="text-sm text-ink/70 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="flex items-center gap-2">{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
