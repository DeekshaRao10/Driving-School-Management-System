export default function StatCard({ label, value, hint, icon: Icon, art, color = 'bg-card', onClick }) {
  const isDark = color.includes('text-white');

  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border border-ink/12 ${color} p-5 shadow-[0_4px_20px_-6px_rgba(28,25,23,0.06)] ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md transition-all duration-200' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-white/75' : 'text-ink/55'}`}>
          {label}
        </p>
        {art ? (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border p-1 ${
              isDark ? 'bg-paper border-white/20' : 'bg-paper border-ink/10'
            }`}
          >
            <img src={art} alt="" className="h-full w-full object-contain" />
          </div>
        ) : (
          Icon && (
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                isDark ? 'bg-white/15 text-white' : 'bg-blush text-primary'
              }`}
            >
              <Icon className="h-4 w-4" />
            </div>
          )
        )}
      </div>
      <p className={`mt-2.5 font-mono text-2xl sm:text-3xl font-extrabold leading-none ${isDark ? 'text-white' : 'text-ink'}`}>
        {value}
      </p>
      {hint && <p className={`mt-2 text-xs font-medium ${isDark ? 'text-white/70' : 'text-ink/55'}`}>{hint}</p>}
    </div>
  );
}
