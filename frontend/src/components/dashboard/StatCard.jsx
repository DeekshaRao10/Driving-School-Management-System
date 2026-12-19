export default function StatCard({ label, value, hint, icon: Icon, color = 'bg-card', onClick }) {
  return (
    <div
      onClick={onClick}
      className={`rounded-md border-[3px] border-ink ${color} p-4 sm:p-5 shadow-[4px_4px_0_0_#000] ${
        onClick ? 'cursor-pointer hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_#000] transition-all' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-extrabold uppercase tracking-wider text-ink/75">{label}</p>
        {Icon && (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded border-2 border-ink bg-white">
            <Icon className="h-4 w-4 text-ink" />
          </div>
        )}
      </div>
      <p className="mt-2 font-mono text-2xl sm:text-3xl font-extrabold text-ink leading-none">
        {value}
      </p>
      {hint && <p className="mt-2 text-xs font-bold text-ink/70">{hint}</p>}
    </div>
  );
}
