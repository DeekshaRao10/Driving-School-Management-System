export default function KanbanBoard({ columns = [], renderCard, emptyText = 'Empty' }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 overflow-x-auto pb-2">
      {columns.map((col) => (
        <div
          key={col.key}
          className="flex flex-col rounded-md border-[3px] border-ink bg-muted/70 min-h-[260px]"
        >
          <div
            className={`flex items-center justify-between border-b-[3px] border-ink px-3.5 py-2.5 ${
              col.headerColor || 'bg-primary'
            }`}
          >
            <h4 className="font-display text-sm font-extrabold uppercase tracking-wide">
              {col.label}
            </h4>
            <span className="rounded-full border-2 border-ink bg-white px-2 py-0.5 font-mono text-xs font-bold">
              {col.items.length}
            </span>
          </div>
          <div className="p-3 space-y-3 flex-1">
            {col.items.length === 0 ? (
              <p className="text-xs font-medium text-ink/50 text-center py-6">{emptyText}</p>
            ) : (
              col.items.map((item) => renderCard(item))
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
