export default function Tabs({ tabs = [], activeTab, onChange, className = '' }) {
  return (
    <div
      role="tablist"
      className={`flex flex-wrap gap-2 border-b-[3px] border-ink pb-3 ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = tab.key === activeTab;
        const Icon = tab.icon;
        return (
          <button
            key={tab.key}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(tab.key)}
            className={`inline-flex items-center gap-2 min-h-[42px] px-4 py-2 text-sm font-bold border-[3px] border-ink rounded-md transition-all cursor-pointer ${
              isActive
                ? 'bg-primary text-ink shadow-[3px_3px_0_0_#000]'
                : 'bg-white text-ink hover:bg-muted'
            }`}
          >
            {Icon && <Icon className="h-4 w-4" />}
            <span>{tab.label}</span>
            {tab.count != null && tab.count > 0 && (
              <span className="ml-1 inline-flex items-center justify-center rounded-full border-2 border-ink bg-danger px-2 py-0.5 text-[11px] font-extrabold text-white">
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
