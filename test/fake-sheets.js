/** Google Sheets API จำลองเท่าที่ระบบใช้ เก็บค่าเป็นตารางต่อแท็บ */
export function fakeSheets() {
  const tabs = [{ sheetId: 0, title: 'ชีต1', columns: 26, rows: [] }];
  const byId = (id) => tabs.find((t) => t.sheetId === id);
  const raw = (c) => Object.values(c.userEnteredValue ?? {})[0] ?? '';
  const write = (t, r, c, rows) => rows.forEach((row, i) => row.values.forEach((v, j) => {
    if (c + j >= t.columns) throw Object.assign(new Error('exceeds grid limits'), { status: 400 });
    (t.rows[r + i] ??= [])[c + j] = raw(v);
  }));
  const col = (s) => s.charCodeAt(0) - 65;
  const handlers = {
    addSheet: ({ properties: p }) => {
      if (tabs.some((t) => t.title === p.title)) throw Object.assign(new Error('exists'), { status: 400 });
      tabs.push({ sheetId: p.sheetId, title: p.title, columns: p.gridProperties.columnCount, rows: [] });
    },
    appendDimension: ({ sheetId, length }) => { byId(sheetId).columns += length; },
    deleteSheet: ({ sheetId }) => tabs.splice(tabs.indexOf(byId(sheetId)), 1),
    updateCells: ({ start, rows }) => write(byId(start.sheetId), start.rowIndex, start.columnIndex, rows),
    appendCells: ({ sheetId, rows }) => write(byId(sheetId), byId(sheetId).rows.length, 0, rows)
  };
  async function api(path, data) {
    if (path === ':batchUpdate') {
      for (const r of data.requests) for (const [k, v] of Object.entries(r)) handlers[k]?.(v);
      return {};
    }
    if (path.startsWith('?')) return { sheets: tabs.map(({ sheetId, title, columns }) => ({ properties: { sheetId, title, gridProperties: { columnCount: columns } } })) };
    const q = new URLSearchParams(path.split('?')[1]);
    return { valueRanges: q.getAll('ranges').map((range) => {
      if (range.endsWith('!1:1')) {
        const first = tabs.find((t) => t.title === range.slice(1, -5)).rows[0];
        return first ? { values: [first] } : {};
      }
      const [, title, a, r1, b, r2] = range.match(/^'(.+?)'(?:!([A-Z])(\d+)(?::([A-Z])(\d+)?)?)?$/);
      let values = tabs.find((t) => t.title === title).rows;
      if (a) values = values.slice(r1 - 1, b ? r2 : r1).map((r) => r.slice(col(a), col(b ?? a) + 1));
      if (q.get('majorDimension') === 'COLUMNS' && values.length) values = [values.map((r) => r[0])];
      return values.length ? { values } : {};
    }) };
  }
  return { api, tabs, rows: (title) => tabs.find((t) => t.title === title).rows };
}
