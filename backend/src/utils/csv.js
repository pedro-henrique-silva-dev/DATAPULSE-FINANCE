function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  // Prevent CSV formula injection and properly quote commas/newlines/quotes
  const sanitized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(sanitized)) {
    return `"${sanitized.replace(/"/g, '""')}"`;
  }
  return sanitized;
}

export function toCsv(rows, columns) {
  const header = columns.map((col) => escapeCsvCell(col.label)).join(',');
  const lines = rows.map((row) =>
    columns.map((col) => escapeCsvCell(row[col.key])).join(',')
  );
  return [header, ...lines].join('\r\n');
}
