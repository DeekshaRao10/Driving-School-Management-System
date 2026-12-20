export default function KanbanBoard({
  columns = [],
  renderCard,
  emptyText = 'Empty',
  columnClassName = 'w-[280px]',
}) {
  return (
    <div className="flex items-stretch gap-4 overflow-x-auto pb-3">
      {columns.map((col) => (
        <div
          key={col.key}
          className={`flex flex-col shrink-0 ${columnClassName} rounded-2xl border border-ink/10 bg-muted/50 min-h-[340px]`}
        >
          <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3 bg-white/80 rounded-t-2xl">
            <h4 className="font-display text-xs font-extrabold uppercase tracking-wide text-ink/80 truncate">
              {col.label}
            </h4>
            <span className="rounded-full bg-primary/10 text-primary px-2.5 py-0.5 font-mono text-xs font-bold shrink-0">
              {col.items.length}
            </span>
          </div>
          <div className="p-3 space-y-3 flex-1">
            {col.items.length === 0 ? (
              <p className="text-xs font-medium text-ink/45 text-center py-8">{emptyText}</p>
            ) : (
              col.items.map((item) => renderCard(item))
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
