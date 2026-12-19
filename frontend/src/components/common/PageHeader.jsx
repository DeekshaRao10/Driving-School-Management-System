export default function PageHeader({ title, subtitle, badge, actions, illustration, className = '' }) {
  return (
    <div
      className={`border-b border-ink/12 pb-5 mb-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 ${className}`}
    >
      <div className="flex items-center gap-4">
        {illustration && (
          <img
            src={illustration}
            alt={title}
            className="hidden sm:block h-16 w-20 object-contain shrink-0 fg-float"
          />
        )}
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
              {title}
            </h1>
            {badge}
          </div>
          {subtitle && <p className="text-sm font-medium text-ink/60 mt-1">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 no-print">{actions}</div>}
    </div>
  );
}
