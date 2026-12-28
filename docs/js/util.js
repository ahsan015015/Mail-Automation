/* Tiny shared helpers. No dependencies, works from file:// too. */
(function () {
  const OT = (window.OT = window.OT || {});

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function uid(prefix) {
    return (
      (prefix || 'id') +
      '_' +
      Date.now().toString(36).slice(-5) +
      Math.random().toString(36).slice(2, 8)
    );
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function todayISO() {
    const d = new Date();
    return isoDate(d);
  }

  function isoDate(d) {
    const pad = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  /** Accepts YYYY-MM-DD (preferred) and a few common variants; returns YYYY-MM-DD or ''. */
  function normalizeDate(value) {
    const raw = String(value == null ? '' : value).trim();
    if (!raw) return '';
    let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(raw);
    if (m) return m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0');
    m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(raw);
    if (m) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
    const parsed = new Date(raw);
    if (!isNaN(parsed.getTime())) return isoDate(parsed);
    return '';
  }

  /** "12 Mar 2026" (or "—" when empty). */
  function fmtDate(value, fallback) {
    const iso = normalizeDate(value);
    if (!iso) return fallback == null ? '—' : fallback;
    const parts = iso.split('-');
    const day = Number(parts[2]);
    const month = MONTHS[Number(parts[1]) - 1] || '';
    return day + ' ' + month + ' ' + parts[0];
  }

  /** Short label like "in 3d", "today", "4d overdue". */
  function relativeDay(value) {
    const iso = normalizeDate(value);
    if (!iso) return '';
    const diff = daysFromToday(iso);
    if (diff === 0) return 'today';
    if (diff === 1) return 'tomorrow';
    if (diff === -1) return 'yesterday';
    if (diff > 0) return 'in ' + diff + 'd';
    return Math.abs(diff) + 'd overdue';
  }

  function daysFromToday(value) {
    const iso = normalizeDate(value);
    if (!iso) return NaN;
    const today = new Date(todayISO() + 'T00:00:00');
    const other = new Date(iso + 'T00:00:00');
    return Math.round((other - today) / 86400000);
  }

  function initials(text) {
    const words = String(text || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!words.length) return 'P';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  }

  function safeUrl(value) {
    const raw = String(value == null ? '' : value).trim();
    if (!raw) return '';
    if (/^(https?:)?\/\//i.test(raw)) return raw.startsWith('//') ? 'https:' + raw : raw;
    if (/^mailto:/i.test(raw)) return raw;
    if (/^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(raw)) return 'https://' + raw;
    return '';
  }

  function safeEmail(value) {
    const raw = String(value == null ? '' : value).trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw) ? raw : '';
  }

  function prettyHost(url) {
    const safe = safeUrl(url);
    if (!safe) return '';
    try {
      const u = new URL(safe, location.href);
      return u.host.replace(/^www\./, '') + (u.pathname !== '/' ? u.pathname : '');
    } catch (e) {
      return safe;
    }
  }

  function splitTags(value) {
    return String(value || '')
      .split(/[,;]/)
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 8);
  }

  function debounce(fn, wait) {
    let timer = null;
    return function () {
      const args = arguments;
      const self = this;
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(self, args), wait);
    };
  }

  function toast(kind, message) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const node = document.createElement('div');
    node.className = 'toast toast-' + (kind || 'info');
    node.innerHTML =
      '<span class="toast-dot"></span><span class="toast-text">' + esc(message) + '</span>';
    root.appendChild(node);
    setTimeout(() => {
      node.classList.add('toast-out');
      setTimeout(() => node.remove(), 260);
    }, 3200);
  }

  function download(filename, text, mime) {
    const blob = new Blob([text], { type: (mime || 'text/plain') + ';charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function fileStamp() {
    return todayISO().replace(/-/g, '');
  }

  function slug(text) {
    return (
      String(text || 'export')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40) || 'export'
    );
  }

  function plural(count, one, many) {
    return count === 1 ? one : many || one + 's';
  }

  function safeImage(value) {
    const raw = String(value == null ? '' : value).trim();
    if (!raw) return '';
    if (/^data:image\//i.test(raw)) return raw;
    return safeUrl(raw);
  }

  OT.util = {
    uid,
    esc,
    todayISO,
    isoDate,
    normalizeDate,
    fmtDate,
    relativeDay,
    daysFromToday,
    initials,
    safeUrl,
    safeEmail,
    prettyHost,
    splitTags,
    debounce,
    toast,
    download,
    fileStamp,
    slug,
    plural,
    safeImage,
    MONTHS,
  };
})();
