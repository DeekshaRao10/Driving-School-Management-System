export default function PageHeader({ title, subtitle, badge, actions, illustration, className = '' }) {
  return (
    <div
      className={`rounded-3xl border border-ink/10 bg-white p-5 sm:p-6 shadow-[0_10px_30px_-10px_rgba(24,24,27,0.08)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6 ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        {illustration && (
          <img
            src={illustration}
            alt={title}
            className="h-20 w-24 sm:h-24 sm:w-28 object-contain shrink-0 fg-float"
          />
        )}
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
              {title}
            </h1>
            {badge}
          </div>
          {subtitle && <p className="text-sm font-medium text-ink/60 mt-1">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3 no-print">{actions}</div>}
    </div>
  );
}
