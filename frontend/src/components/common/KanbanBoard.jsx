export default function KanbanBoard({ columns = [], renderCard, emptyText = 'Empty' }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 overflow-x-auto pb-2">
      {columns.map((col) => (
        <div
          key={col.key}
          className="flex flex-col rounded-2xl border border-ink/10 bg-muted/50 min-h-[260px]"
        >
          <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3 bg-white/80 rounded-t-2xl">
            <h4 className="font-display text-xs font-extrabold uppercase tracking-wide text-ink/80">
              {col.label}
            </h4>
            <span className="rounded-full bg-primary/10 text-primary px-2.5 py-0.5 font-mono text-xs font-bold">
              {col.items.length}
            </span>
          </div>
          <div className="p-3 space-y-3 flex-1">
            {col.items.length === 0 ? (
              <p className="text-xs font-medium text-ink/45 text-center py-6">{emptyText}</p>
            ) : (
              col.items.map((item) => renderCard(item))
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
