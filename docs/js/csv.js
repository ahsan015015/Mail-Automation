/* Dependency-free CSV parse / build with delimiter sniffing, quoted fields and CRLF support. */
(function () {
  const OT = (window.OT = window.OT || {});

  function sniffDelimiter(text) {
    const sample = String(text || '').slice(0, 4000);
    const candidates = [',', ';', '\t', '|'];
    let best = ',';
    let bestScore = -1;
    candidates.forEach((delimiter) => {
      const rows = parseWith(text, delimiter, 5);
      const counts = rows
        .filter((r) => r.length > 1)
        .map((r) => r.length)
        .sort((a, b) => a - b);
      if (!counts.length) return;
      const mid = counts[Math.floor(counts.length / 2)];
      const score = mid * 10 + counts.length;
      if (score > bestScore) {
        bestScore = score;
        best = delimiter;
      }
    });
    void sample;
    return best;
  }

  function parseWith(text, delimiter, limit) {
    const src = String(text || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;
    let i = 0;
    while (i < src.length) {
      const ch = src[i];
      if (inQuotes) {
        if (ch === '"') {
          if (src[i + 1] === '"') {
            field += '"';
            i += 2;
            continue;
          }
          inQuotes = false;
          i += 1;
          continue;
        }
        field += ch;
        i += 1;
        continue;
      }
      if (ch === '"') {
        inQuotes = true;
        i += 1;
        continue;
      }
      if (ch === delimiter) {
        row.push(field);
        field = '';
        i += 1;
        continue;
      }
      if (ch === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
        i += 1;
        if (limit && rows.length >= limit) return rows;
        continue;
      }
      field += ch;
      i += 1;
    }
    if (field.length || row.length) {
      row.push(field);
      rows.push(row);
    }
    return rows
      .map((r) => r.map((cell) => cell.trim()))
      .filter((r) => r.some((cell) => cell !== ''));
  }

  /** Parse CSV text into { headers, rows } where rows are objects keyed by header. */
  function parse(text) {
    const delimiter = sniffDelimiter(text);
    const table = parseWith(text, delimiter);
    if (!table.length) return { headers: [], rows: [], delimiter };
    const headers = table[0].map((h, index) => h || 'column_' + (index + 1));
    const rows = [];
    for (let r = 1; r < table.length; r += 1) {
      const raw = table[r];
      if (!raw.some((cell) => String(cell).trim() !== '')) continue;
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = raw[index] == null ? '' : String(raw[index]).trim();
      });
      rows.push(obj);
    }
    return { headers, rows, delimiter };
  }

  function quote(value) {
    const cell = value == null ? '' : String(value);
    if (/[",\n\r]/.test(cell) || /^\s|\s$/.test(cell)) {
      return '"' + cell.replace(/"/g, '""') + '"';
    }
    return cell;
  }

  /** columns: array of { key, label }. items: array of objects. */
  function build(columns, items) {
    const lines = [];
    lines.push(columns.map((c) => quote(c.label)).join(','));
    items.forEach((item) => {
      lines.push(columns.map((c) => quote(item[c.key])).join(','));
    });
    return lines.join('\r\n');
  }

  function normalizeHeader(header) {
    return String(header || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  OT.csv = { parse, build, sniffDelimiter, normalizeHeader };
})();
