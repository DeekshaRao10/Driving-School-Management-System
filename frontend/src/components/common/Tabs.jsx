export default function Tabs({ tabs = [], activeTab, onChange, className = '' }) {
  return (
    <div
      role="tablist"
      className={`flex flex-wrap gap-2 pb-2 ${className}`}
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
            className={`inline-flex items-center gap-2 min-h-[42px] px-4 py-2 text-sm font-semibold rounded-full border transition-all cursor-pointer ${
              isActive
                ? 'bg-primary border-primary text-white shadow-[0_6px_14px_-4px_rgba(15,118,110,0.28)]'
                : 'bg-white border-ink/12 text-ink/75 hover:text-ink hover:bg-muted/60'
            }`}
          >
            {Icon && <Icon className="h-4 w-4" />}
            <span>{tab.label}</span>
            {tab.count != null && tab.count > 0 && (
              <span
                className={`ml-1 inline-flex items-center justify-center rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  isActive ? 'bg-white text-primary' : 'bg-primary text-white'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
