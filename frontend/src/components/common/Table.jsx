import { useState, useMemo } from 'react';
import { ArrowUpDown } from 'lucide-react';
import Pagination from './Pagination';
import EmptyState from './EmptyState';

export default function Table({
  columns = [],
  data = [],
  keyField = 'id',
  pageSize = 10,
  onRowClick,
  emptyTitle = 'No records found',
  emptyDescription = 'Try changing your search or filters.',
  emptyAction,
}) {
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);

  const sortedData = useMemo(() => {
    if (!sortKey) return data;
    const col = columns.find((c) => c.key === sortKey);
    return [...data].sort((a, b) => {
      const av = col?.sortValue ? col.sortValue(a) : a[sortKey];
      const bv = col?.sortValue ? col.sortValue(b) : b[sortKey];
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av;
      }
      return sortDir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
  }, [data, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedData = sortedData.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  if (!data.length) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div>
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-ink/12 bg-card shadow-[0_4px_20px_-6px_rgba(28,25,23,0.06)]">
        <table className="w-full text-left border-collapse">
          <thead className="bg-paper/80 border-b border-ink/12">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-ink/55 ${
                    col.align === 'right' ? 'text-right' : ''
                  }`}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => handleSort(col.key)}
                      className="inline-flex items-center gap-1 hover:text-ink cursor-pointer"
                    >
                      {col.label}
                      <ArrowUpDown className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pagedData.map((row, idx) => (
              <tr
                key={row[keyField] ?? idx}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`border-b border-ink/8 last:border-b-0 transition-colors ${
                  onRowClick ? 'cursor-pointer hover:bg-blush/40' : ''
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-5 py-3.5 text-sm font-medium ${
                      col.align === 'right' ? 'text-right' : ''
                    } ${col.cellClass || ''}`}
                  >
                    {col.render ? col.render(row) : row[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Cards */}
      <div className="md:hidden space-y-3">
        {pagedData.map((row, idx) => (
          <div
            key={row[keyField] ?? idx}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={`nb-card p-4 space-y-2 ${onRowClick ? 'cursor-pointer hover:border-primary/40' : ''}`}
          >
            {columns.map((col) => (
              <div key={col.key} className="flex items-start justify-between gap-3 text-sm">
                <span className="text-xs font-bold uppercase text-ink/50 shrink-0">
                  {col.label}
                </span>
                <div className="text-right font-medium">
                  {col.render ? col.render(row) : row[col.key] ?? '—'}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      <Pagination
        page={safePage}
        pageSize={pageSize}
        total={sortedData.length}
        onPageChange={setPage}
      />
    </div>
  );
}
