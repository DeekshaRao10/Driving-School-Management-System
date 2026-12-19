function escapeCell(val) {
  const s = val == null ? '' : String(val);
  if (s.includes('"') || s.includes(',') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportToCsv(filename, rows = [], columns = null) {
  if (!rows.length) return;
  const cols =
    columns ||
    Object.keys(rows[0]).map((key) => ({
      key,
      label: key,
    }));

  const header = cols.map((c) => escapeCell(c.label)).join(',');
  const lines = rows.map((row) =>
    cols
      .map((c) => {
        const raw = typeof c.accessor === 'function' ? c.accessor(row) : row[c.key];
        return escapeCell(raw);
      })
      .join(',')
  );

  const csvContent = [header, ...lines].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
