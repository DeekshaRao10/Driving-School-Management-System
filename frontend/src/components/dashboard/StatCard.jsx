export default function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  art,
  tone = 'paper',
  onClick,
}) {
  const toneStyles = {
    paper: 'bg-card border-ink/12 text-ink',
    blush: 'bg-blush/55 border-primary/20 text-ink',
    auburn: 'bg-primary border-primary text-white shadow-[0_10px_28px_-8px_rgba(165,42,42,0.38)]',
  };

  const isAuburn = tone === 'auburn';

  return (
    <div
      onClick={onClick}
      className={`fg-pop group relative overflow-hidden rounded-2xl border p-5 shadow-[0_4px_20px_-6px_rgba(28,25,23,0.06)] transition-all duration-200 ${
        toneStyles[tone] || toneStyles.paper
      } ${onClick ? 'cursor-pointer hover:-translate-y-1 hover:border-primary/40 hover:shadow-md' : ''}`}
    >
      {/* Subtle editorial corner hairline mark */}
      <span
        aria-hidden="true"
        className={`absolute top-0 left-5 right-5 h-[2px] rounded-b-full ${
          isAuburn ? 'bg-white/35' : 'bg-primary/25'
        }`}
      />

      <div className="flex items-start justify-between gap-3 pt-1">
        <div className="min-w-0">
          <p
            className={`text-[11px] font-bold uppercase tracking-wider ${
              isAuburn ? 'text-white/80' : 'text-ink/55'
            }`}
          >
            {label}
          </p>
          <p
            className={`mt-2.5 font-mono text-2xl sm:text-3xl font-extrabold leading-none ${
              isAuburn ? 'text-white' : 'text-ink'
            }`}
          >
            {value}
          </p>
        </div>

        {art ? (
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border p-1.5 transition-transform duration-200 group-hover:scale-105 ${
              isAuburn
                ? 'bg-paper border-white/25'
                : 'bg-paper border-ink/12'
            }`}
          >
            <img src={art} alt="" className="h-full w-full object-contain" />
          </div>
        ) : (
          Icon && (
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                isAuburn ? 'bg-white/15 text-white' : 'bg-blush text-primary'
              }`}
            >
              <Icon className="h-4 w-4" />
            </div>
          )
        )}
      </div>

      {hint && (
        <p className={`mt-3 text-xs font-medium ${isAuburn ? 'text-white/80' : 'text-ink/60'}`}>
          {hint}
        </p>
      )}
    </div>
  );
}
