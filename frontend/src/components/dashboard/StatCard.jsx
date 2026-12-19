export default function StatCard({ label, value, hint, icon: Icon, color = 'bg-card', onClick }) {
  const isDark = color.includes('text-white');

  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border border-ink/10 ${color} p-4 sm:p-5 shadow-[0_6px_24px_-6px_rgba(24,24,27,0.08)] ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-md transition-all' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-white/80' : 'text-ink/55'}`}>
          {label}
        </p>
        {Icon && (
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              isDark ? 'bg-white/20 text-white' : 'bg-paper text-primary'
            }`}
          >
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
      <p className={`mt-2.5 font-mono text-2xl sm:text-3xl font-extrabold leading-none ${isDark ? 'text-white' : 'text-ink'}`}>
        {value}
      </p>
      {hint && <p className={`mt-2 text-xs font-semibold ${isDark ? 'text-white/75' : 'text-ink/55'}`}>{hint}</p>}
    </div>
  );
}
