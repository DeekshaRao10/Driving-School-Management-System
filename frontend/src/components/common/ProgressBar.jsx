export default function ProgressBar({
  value = 0,
  max = 100,
  label,
  color = 'bg-primary',
  showCount = true,
  className = '',
}) {
  const safeMax = max > 0 ? max : 100;
  const pct = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));

  return (
    <div className={`w-full ${className}`}>
      {(label || showCount) && (
        <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
          <span className="text-ink/80">{label}</span>
          {showCount && (
            <span className="font-mono font-bold text-ink">
              {value}/{max} ({pct}%)
            </span>
          )}
        </div>
      )}
      <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-300`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
