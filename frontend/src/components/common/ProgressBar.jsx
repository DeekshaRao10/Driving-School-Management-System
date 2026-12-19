export default function ProgressBar({
  value = 0,
  max = 100,
  label,
  color = 'bg-accent',
  showCount = true,
  className = '',
}) {
  const safeMax = max > 0 ? max : 100;
  const pct = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));

  return (
    <div className={`w-full ${className}`}>
      {(label || showCount) && (
        <div className="flex items-center justify-between text-xs font-bold mb-1">
          <span>{label}</span>
          {showCount && (
            <span className="font-mono">
              {value}/{max} ({pct}%)
            </span>
          )}
        </div>
      )}
      <div className="h-4 w-full rounded-sm border-[2.5px] border-ink bg-muted overflow-hidden">
        <div
          className={`h-full ${color} border-r-2 border-ink transition-all duration-300`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
