export default function Timeline({ items = [], emptyText = 'No timeline events yet.' }) {
  if (!items.length) {
    return <p className="text-sm text-ink/55 py-4">{emptyText}</p>;
  }

  return (
    <ol className="relative border-l-2 border-ink/15 ml-3 space-y-4">
      {items.map((item, idx) => (
        <li key={item.id ?? idx} className="ml-6 relative">
          <span
            className={`absolute -left-[31px] top-2 flex h-3.5 w-3.5 items-center justify-center rounded-full ring-4 ring-white ${
              item.dotColor || 'bg-primary'
            }`}
          />
          <div className="rounded-xl border border-ink/10 bg-paper p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold text-sm text-ink">{item.title}</p>
              {item.time && (
                <span className="font-mono text-xs font-semibold text-ink/55">{item.time}</span>
              )}
            </div>
            {item.subtitle && <p className="text-xs font-medium text-ink/70 mt-1">{item.subtitle}</p>}
            {item.extra && <div className="mt-2">{item.extra}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
