export default function Timeline({ items = [], emptyText = 'No timeline events yet.' }) {
  if (!items.length) {
    return <p className="text-sm text-ink/60 py-4">{emptyText}</p>;
  }

  return (
    <ol className="relative border-l-[3px] border-ink ml-3 space-y-5">
      {items.map((item, idx) => (
        <li key={item.id ?? idx} className="ml-6 relative">
          <span
            className={`absolute -left-[34px] top-1 flex h-5 w-5 items-center justify-center rounded-full border-[2.5px] border-ink ${
              item.dotColor || 'bg-primary'
            }`}
          />
          <div className="rounded-md border-[2.5px] border-ink bg-white p-3.5 shadow-[3px_3px_0_0_#000]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold text-sm text-ink">{item.title}</p>
              {item.time && (
                <span className="font-mono text-xs font-bold text-ink/70">{item.time}</span>
              )}
            </div>
            {item.subtitle && <p className="text-xs font-medium text-ink/75 mt-1">{item.subtitle}</p>}
            {item.extra && <div className="mt-2">{item.extra}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
