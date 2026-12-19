export default function Skeleton({ rows = 4, variant = 'table', className = '' }) {
  if (variant === 'cards') {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 ${className}`}>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="nb-card animate-pulse space-y-3">
            <div className="h-5 w-1/2 rounded bg-muted border-2 border-ink/20" />
            <div className="h-4 w-3/4 rounded bg-muted" />
            <div className="h-8 w-full rounded bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`nb-card animate-pulse space-y-3 ${className}`}>
      <div className="h-6 w-1/3 rounded bg-muted" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-10 w-full rounded bg-muted border border-ink/10" />
      ))}
    </div>
  );
}
