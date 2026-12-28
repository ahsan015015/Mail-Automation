/* Outreach Tracker — views, routing, forms, CSV import/export. */
(function () {
  const OT = window.OT;
  const U = OT.util;
  const store = OT.store;
  const csv = OT.csv;
  const view = document.getElementById('view');
  const ENTRY_STATUSES = store.ENTRY_STATUSES;
  const PROJECT_STATUSES = store.PROJECT_STATUSES;

  const ui = {
    search: '',
    projects: { q: '', list: 'all', status: 'all', sort: 'recent' },
    outreach: { q: '', project: 'all', list: 'all', status: 'all', sort: 'newest' },
    detail: { status: 'all', q: '', sort: 'newest' },
    selected: new Set(),
  };

  /* ------------------------------------------------------------------ icons */

  const ICONS = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m16.2 16.2 4.3 4.3"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    pencil: '<path d="M4 20h4l10-10a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    trash: '<path d="M4 7h16M9 7V5h6v2M6.5 7l.8 12a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4L17.5 7"/>',
    send: '<path d="m21.5 3.5-8.8 17.2-2.4-6.6-6.6-2.4z"/><path d="M21.5 3.5 10.3 14.1"/>',
    external: '<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v4.5A2.5 2.5 0 0 1 15.5 21h-9A2.5 2.5 0 0 1 4 18.5v-9A2.5 2.5 0 0 1 6.5 7H11"/>',
    upload: '<path d="M12 16V4"/><path d="m7.5 8.5 4.5-4.5 4.5 4.5"/><path d="M4 15v3.5A2.5 2.5 0 0 0 6.5 21h11A2.5 2.5 0 0 0 20 18.5V15"/>',
    download: '<path d="M12 4v12"/><path d="m7.5 11.5 4.5 4.5 4.5-4.5"/><path d="M4 15v3.5A2.5 2.5 0 0 0 6.5 21h11A2.5 2.5 0 0 0 20 18.5V15"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
    mail: '<rect x="2.6" y="5" width="18.8" height="14" rx="2.6"/><path d="m3.6 7.2 8.4 6 8.4-6"/>',
    reply: '<path d="M9 7 4 12l5 5"/><path d="M4 12h9a7 7 0 0 1 7 7v1"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    alert: '<path d="M12 3.5 22 20H2z"/><path d="M12 9.5v4.5M12 17.2v.3"/>',
    folder: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h3.2c.6 0 1.2.25 1.6.7l1 1.1h7.2A2.5 2.5 0 0 1 21 9.3v7.2A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5z"/>',
    note: '<path d="M5 4.5h9.5L19 9v10.5A1.5 1.5 0 0 1 17.5 21h-12A1.5 1.5 0 0 1 4 19.5V5.5A1 1 0 0 1 5 4.5z"/><path d="M9 12h6M9 16h4"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2.2"/><path d="M15 6.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h.5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    arrowLeft: '<path d="M10 6 4 12l6 6"/><path d="M4 12h16"/>',
    arrowRight: '<path d="M14 6l6 6-6 6"/><path d="M20 12H4"/>',
    filter: '<path d="M3.5 5.5h17l-6.6 7.8v5.2l-3.8 2v-7.2z"/>',
    database: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.66 3.58 3 8 3s8-1.34 8-3v-13"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/>',
    shield: '<path d="M12 3 4.5 6v6c0 4.4 3.1 8.2 7.5 9.4 4.4-1.2 7.5-5 7.5-9.4V6z"/>',
    sparkles: '<path d="M12 3.5 13.8 9l5.5 1.8-5.5 1.8L12 18.2l-1.8-5.6L4.7 10.8 10.2 9z"/><path d="M18.5 16.5 19.3 19l2.2.8-2.2.7-.8 2.5-.7-2.5-2.3-.7 2.3-.8z"/>',
    link: '<path d="M10 13.5a4 4 0 0 0 5.7 0l2.8-2.8a4 4 0 0 0-5.7-5.7l-1.3 1.3"/><path d="M14 10.5a4 4 0 0 0-5.7 0l-2.8 2.8a4 4 0 0 0 5.7 5.7l1.3-1.3"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m4.5 17 4.6-4.2 3.3 3 2.6-2.3 4.5 3.8"/>',
    layers: '<path d="m12 3 8.5 4.5L12 12 3.5 7.5z"/><path d="m3.5 12.5 8.5 4.5 8.5-4.5"/>',
  };

  function icon(name, size, cls) {
    return (
      '<svg class="' + (cls || '') + '" width="' + (size || 16) + '" height="' + (size || 16) +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONS[name] || '') +
      '</svg>'
    );
  }

  /* ------------------------------------------------------------ small pieces */

  const COVERS = [
    'linear-gradient(135deg,#4f46e5,#7c3aed 55%,#0ea5e9)',
    'linear-gradient(135deg,#0f766e,#0ea5e9 55%,#6366f1)',
    'linear-gradient(135deg,#b45309,#f59e0b 50%,#ef4444)',
    'linear-gradient(135deg,#be185d,#8b5cf6 55%,#6366f1)',
    'linear-gradient(135deg,#1e3a8a,#2563eb 55%,#06b6d4)',
    'linear-gradient(135deg,#166534,#10b981 55%,#0ea5e9)',
  ];

  function hashOf(text) {
    let h = 0;
    const s = String(text || '');
    for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) % 100000;
    return h;
  }

  function coverHtml(project, withBadges) {
    const image = U.safeImage(project.image);
    const gradient = COVERS[hashOf(project.title) % COVERS.length];
    const badges = withBadges
      ? '<span class="cover-badge">' + projectPill(project.status) + '</span>' +
        (project.list ? '<span class="cover-list">' + U.esc(project.list) + '</span>' : '')
      : '';
    return (
      '<div class="cover" style="background:' + gradient + ';">' +
      (image ? '<img src="' + U.esc(image) + '" alt="" loading="lazy" onerror="this.remove()" />' : '<span class="cover-initials">' + U.esc(U.initials(project.title)) + '</span>') +
      badges +
      '</div>'
    );
  }

  function statusMeta(id) {
    return store.entryStatusMap[id] || store.entryStatusMap.pending;
  }

  function entryPill(status) {
    const meta = statusMeta(status);
    return '<span class="pill tone-' + meta.tone + '"><span class="pill-dot"></span>' + meta.label + '</span>';
  }

  function projectPill(status) {
    const meta = store.projectStatusMap[status] || store.projectStatusMap.active;
    return '<span class="pill tone-' + meta.tone + '"><span class="pill-dot"></span>' + meta.label + '</span>';
  }

  function statusSelectHtml(entry, projectId, actionName, extra) {
    const meta = statusMeta(entry.status);
    const options = ENTRY_STATUSES.map(
      (s) =>
        '<option value="' + s.id + '"' + (s.id === entry.status ? ' selected' : '') + '>' + s.label + '</option>',
    ).join('');
    return (
      '<select class="status-select tone-' + meta.tone + '" data-action="' + actionName + '" data-project="' +
      projectId + '" data-entry="' + entry.id + '" aria-label="Status for ' + U.esc(entry.org || 'entry') + '"' +
      (extra || '') + '>' + options + '</select>'
    );
  }

  function progressHtml(stats) {
    const done = stats.replied + stats.closed + stats.bounced;
    const total = Math.max(stats.sent, 1);
    const repliedPct = Math.round((stats.replied / total) * 100);
    const awaitPct = Math.max(0, Math.round(((stats.sent - done) / total) * 100));
    return (
      '<div class="progress progress-narrow" title="' + stats.replied + ' replied · ' + stats.awaiting +
      ' waiting of ' + stats.sent + ' sent">' +
      '<span class="bar-replied" style="width:' + repliedPct + '%"></span>' +
      '<span class="bar-await" style="width:' + awaitPct + '%"></span>' +
      '</div>'
    );
  }

  function emptyBox(iconName, title, text, actions) {
    return (
      '<div class="empty">' +
      '<div class="empty-icon">' + icon(iconName, 20) + '</div>' +
      '<h3>' + U.esc(title) + '</h3>' +
      '<p>' + U.esc(text) + '</p>' +
      (actions || '') +
      '</div>'
    );
  }

  function projectAvatar(project, size) {
    const image = U.safeImage(project.image);
    const px = size || 30;
    if (image) {
      return '<span class="avatar" style="width:' + px + 'px;height:' + px + 'px"><img src="' + U.esc(image) + '" alt="" onerror="this.remove()" /></span>';
    }
    return (
      '<span class="avatar" style="width:' + px + 'px;height:' + px + 'px;background:' +
      COVERS[hashOf(project.title) % COVERS.length] + ';color:#fff">' + U.esc(U.initials(project.title)) + '</span>'
    );
  }

  function emailLink(email) {
    const clean = U.safeEmail(email);
    if (!email) return '<span class="muted">—</span>';
    if (!clean) return '<span class="muted">' + U.esc(email) + '</span>';
    return '<a href="mailto:' + U.esc(clean) + '" title="' + U.esc(clean) + '">' + U.esc(clean) + '</a>';
  }

  function matches(haystack, needle) {
    if (!needle) return true;
    return String(haystack || '').toLowerCase().includes(String(needle).toLowerCase());
  }

  function projectSearchText(project) {
    return [
      project.title,
      project.list,
      project.notes,
      (project.tags || []).join(' '),
      project.link,
      project.entries.map((e) => [e.org, e.contact, e.email, e.subject, e.note].join(' ')).join(' '),
    ].join(' ');
  }

  function entrySearchText(project, entry) {
    return [project.title, project.list, entry.org, entry.contact, entry.email, entry.subject, entry.note].join(' ');
  }

  function sortProjects(projects, mode) {
    const list = projects.slice();
    if (mode === 'name') list.sort((a, b) => a.title.localeCompare(b.title));
    else if (mode === 'pending') {
      list.sort((a, b) => store.projectStats(b).pending - store.projectStats(a).pending);
    } else if (mode === 'mails') {
      list.sort((a, b) => b.entries.length - a.entries.length);
    } else {
      list.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
    }
    return list;
  }

  function sortEntries(rows, mode) {
    const list = rows.slice();
    const dateOf = (row) => row.entry.sentOn || row.entry.createdAt.slice(0, 10);
    if (mode === 'oldest') list.sort((a, b) => String(dateOf(a)).localeCompare(String(dateOf(b))));
    else if (mode === 'followup') {
      list.sort((a, b) => {
        const av = a.entry.followUpOn || '9999-12-31';
        const bv = b.entry.followUpOn || '9999-12-31';
        return String(av).localeCompare(String(bv));
      });
    } else if (mode === 'name') {
      list.sort((a, b) => String(a.entry.org || '').localeCompare(String(b.entry.org || '')));
    } else {
      list.sort((a, b) => String(dateOf(b)).localeCompare(String(dateOf(a))));
    }
    return list;
  }

  /* ------------------------------------------------------------------ chrome */

  let pendingFocus = null;

  function routeInfo() {
    const raw = (location.hash || '').replace(/^#\/?/, '');
    const parts = raw.split('/').filter(Boolean);
    return { name: parts[0] || 'overview', param: parts[1] ? decodeURIComponent(parts[1]) : '' };
  }

  function renderSidebar(route) {
    const data = store.get();
    const stats = store.globalStats();
    document.getElementById('nav-projects').textContent = String(data.projects.length);
    document.getElementById('nav-entries').textContent = String(stats.total);

    const listsEl = document.getElementById('sidebar-lists');
    if (!data.lists.length) {
      listsEl.innerHTML = '<span class="side-empty">No lists yet</span>';
    } else {
      listsEl.innerHTML = data.lists
        .map((name) => {
          const count = data.projects.filter((p) => p.list === name).length;
          return (
            '<a class="side-project" href="#/projects" data-nav-list="' + U.esc(name) + '">' +
            '<span class="dot" style="background:' + COVERS[hashOf(name) % COVERS.length].match(/#[0-9a-f]{6}/i)[0] + '"></span>' +
            '<span class="name">' + U.esc(name) + '</span>' +
            '<span class="nav-count">' + count + '</span></a>'
          );
        })
        .join('');
    }

    const projectsEl = document.getElementById('sidebar-projects');
    const recent = data.projects.slice(0, 6);
    projectsEl.innerHTML = recent.length
      ? recent
          .map((p) => {
            const pendingCount = store.projectStats(p).pending;
            const dot = pendingCount ? '<span class="nav-count alert">' + pendingCount + '</span>' : '';
            const color = COVERS[hashOf(p.title) % COVERS.length].match(/#[0-9a-f]{6}/i)[0];
            return (
              '<a class="side-project' + (route.name === 'project' && route.param === p.id ? ' active' : '') +
              '" href="#/project/' + p.id + '">' +
              '<span class="dot" style="background:' + color + '"></span>' +
              '<span class="name">' + U.esc(p.title) + '</span>' + dot + '</a>'
            );
          })
          .join('')
      : '<span class="side-empty">No projects yet</span>';

    document.querySelectorAll('.nav-link').forEach((link) => {
      link.classList.toggle('active', link.dataset.route === route.name ||
        (route.name === 'project' && link.dataset.route === 'projects'));
    });

    const note = document.getElementById('storage-note');
    if (note && !store.isStorageOk()) {
      note.innerHTML = '<span><strong>Storage blocked.</strong> Changes stay in this tab only — export a backup.</span>';
    }
  }

  const PAGE_META = {
    overview: ['Overview', 'Everything you mailed, in one place'],
    projects: ['Projects', 'One card per project — open one to log mails'],
    outreach: ['All mails', 'Every mail across every project'],
    data: ['Data & backup', 'Export, import and clean up'],
  };

  function setPageChrome(route, project) {
    const meta = PAGE_META[route.name] || PAGE_META.overview;
    let title = meta[0];
    let sub = meta[1];
    if (route.name === 'project') {
      title = project ? project.title : 'Project';
      sub = project ? project.entries.length + ' ' + U.plural(project.entries.length, 'mail') + ' logged' : 'Not found';
    }
    if (route.name === 'outreach' && ui.search) sub = 'Search: “' + ui.search + '”';
    document.getElementById('page-title').textContent = title;
    document.getElementById('page-sub').textContent = sub;
    document.title = title + ' · Outreach Tracker';
    const input = document.getElementById('global-search');
    if (input && input.value !== ui.search && document.activeElement !== input) input.value = ui.search;
  }

  function render() {
    const route = routeInfo();
    const active = document.activeElement;
    if (active && active.dataset && active.dataset.focusKey) {
      pendingFocus = { key: active.dataset.focusKey, caret: active.selectionStart };
    }
    let html = '';
    let project = null;
    if (route.name === 'projects') html = viewProjects();
    else if (route.name === 'outreach') html = viewOutreach();
    else if (route.name === 'data') html = viewData();
    else if (route.name === 'project') {
      project = store.findProject(route.param);
      html = project ? viewProject(project) : viewMissingProject();
    } else html = viewOverview();

    view.innerHTML = html;
    renderSidebar(route);
    setPageChrome(route, project);
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('scrim').classList.remove('show');

    if (pendingFocus) {
      const selector = '[data-focus-key="' + pendingFocus.key.replace(/"/g, '\\"') + '"]';
      const el = view.querySelector(selector);
      if (el) {
        el.focus();
        if (pendingFocus.caret != null && typeof el.setSelectionRange === 'function') {
          try {
            el.setSelectionRange(pendingFocus.caret, pendingFocus.caret);
          } catch (e) {
            /* not a text input */
          }
        }
      }
      pendingFocus = null;
    }
  }

  /* --------------------------------------------------------------- overview */

  function viewOverview() {
    const data = store.get();
    const stats = store.globalStats();
    const projects = sortProjects(data.projects, 'recent');

    const statCards = [
      ['Projects', stats.projects, 'with a mail log', 'tone-indigo', icon('folder', 15)],
      ['Mails sent', stats.sent, stats.total + ' logged in total', 'tone-indigo', icon('send', 15)],
      ['Still to send', stats.pending, 'waiting in draft', 'tone-amber', icon('clock', 15)],
      ['Replied', stats.replied, stats.replyRate + '% reply rate', 'tone-emerald', icon('reply', 15)],
      ['Follow-ups due', stats.due, stats.overdue + ' overdue', 'tone-violet', icon('calendar', 15)],
    ]
      .map(
        (c) =>
          '<div class="stat tone-' + c[3].replace('tone-', '') + '">' +
          '<div class="stat-label">' + c[0] + '</div>' +
          '<div class="stat-value">' + c[1] + '</div>' +
          '<div class="stat-foot">' + c[4] + '<span>' + U.esc(c[2]) + '</span></div>' +
          '</div>',
      )
      .join('');

    const attention = attentionRows();
    const attentionHtml = attention.length
      ? '<div class="attention-list">' +
        attention.slice(0, 7).map(attentionRowHtml).join('') +
        '</div>' +
        (attention.length > 7
          ? '<div class="card-pad small muted" style="border-top:1px solid var(--border)">+' + (attention.length - 7) + ' more in <a href="#/outreach">All mails</a></div>'
          : '')
      : emptyBox('check', 'Nothing pending', 'Every logged mail has been sent and no follow-up is due. Add a new mail when you are ready.', '');

    const glanceHtml = projects.length
      ? projects
          .slice(0, 6)
          .map((p) => {
            const s = store.projectStats(p);
            return (
              '<a class="glance-row" href="#/project/' + p.id + '">' +
              projectAvatar(p, 30) +
              '<div class="glance-main"><div class="name">' + U.esc(p.title) + '</div>' +
              '<div class="meta">' + s.sent + ' sent · ' + s.replied + ' replied · ' + s.pending + ' to send</div></div>' +
              progressHtml(s) +
              '</a>'
            );
          })
          .join('')
      : emptyBox('folder', 'No projects yet', 'Create your first project to start logging mails.',
          '<div class="row"><button class="btn btn-primary btn-sm" data-action="new-project">' + icon('plus', 14) + ' New project</button></div>');

    const recent = [];
    data.projects.forEach((p) => p.entries.forEach((e) => recent.push({ project: p, entry: e })));
    recent.sort((a, b) => String(b.entry.createdAt).localeCompare(String(a.entry.createdAt)));
    const recentHtml = recent.length
      ? '<div class="table-wrap"><table class="data"><thead><tr>' +
        '<th>Project</th><th>Where</th><th>What was sent</th><th>Sent</th><th>Status</th>' +
        '</tr></thead><tbody>' +
        recent
          .slice(0, 8)
          .map(
            (row) =>
              '<tr>' +
              '<td class="nowrap"><a href="#/project/' + row.project.id + '">' + U.esc(row.project.title) + '</a></td>' +
              '<td><div class="cell-org">' + U.esc(row.entry.org || '—') + '</div>' +
              (row.entry.contact ? '<div class="cell-sub">' + U.esc(row.entry.contact) + '</div>' : '') + '</td>' +
              '<td class="cell-subject">' + U.esc(row.entry.subject || '—') + '</td>' +
              '<td class="nowrap">' + U.fmtDate(row.entry.sentOn) + '</td>' +
              '<td>' + entryPill(row.entry.status) + '</td>' +
              '</tr>',
          )
          .join('') +
        '</tbody></table></div>'
      : emptyBox('mail', 'No mails logged', 'Add your first mail inside a project — or import a CSV file.',
          '<div class="row"><button class="btn btn-secondary btn-sm" data-action="import-csv">' + icon('upload', 14) + ' Import CSV</button></div>');

    return (
      '<div class="stack">' +
      '<div class="stat-grid">' + statCards + '</div>' +
      '<div class="split">' +
      '<section class="card"><div class="card-head"><div><h2>Needs attention</h2><p class="sub">Drafts to send and follow-ups that are due</p></div>' +
      '<div class="spacer"></div><a class="btn btn-sm" href="#/outreach">Open all mails ' + icon('arrowRight', 13) + '</a></div>' +
      attentionHtml + '</section>' +
      '<section class="card"><div class="card-head"><div><h2>Where you stand</h2><p class="sub">Per project progress</p></div></div>' +
      glanceHtml + '</section>' +
      '</div>' +
      '<section class="card"><div class="card-head"><div><h2>Recent activity</h2><p class="sub">Last mails you logged</p></div>' +
      '<div class="spacer"></div><button class="btn btn-sm" data-action="new-project">' + icon('plus', 13) + ' Project</button></div>' +
      recentHtml + '</section>' +
      '</div>'
    );
  }

  function attentionRows() {
    const rows = [];
    store.get().projects.forEach((project) => {
      project.entries.forEach((entry) => {
        if (entry.status === 'pending') rows.push({ project, entry, kind: 'pending' });
        else if ((entry.status === 'sent' || entry.status === 'followup') && entry.followUpOn) {
          if (U.daysFromToday(entry.followUpOn) <= 0) rows.push({ project, entry, kind: 'due' });
        }
      });
    });
    const rank = (row) => {
      if (row.kind === 'due') return U.daysFromToday(row.entry.followUpOn);
      return 999;
    };
    rows.sort((a, b) => rank(a) - rank(b) || String(b.entry.createdAt).localeCompare(String(a.entry.createdAt)));
    return rows;
  }

  function attentionRowHtml(row) {
    const { project, entry, kind } = row;
    const dueIn = entry.followUpOn ? U.relativeDay(entry.followUpOn) : '';
    const meta =
      kind === 'due'
        ? '<span class="pill tone-' + (U.daysFromToday(entry.followUpOn) < 0 ? 'rose' : 'amber') + '">' +
          (U.daysFromToday(entry.followUpOn) < 0 ? 'Overdue' : 'Due today') + '</span>'
        : entryPill('pending');
    const main = kind === 'due'
      ? 'Follow up · ' + (dueIn || '')
      : 'Draft to send' + (entry.sentOn ? '' : '');
    return (
      '<div class="attention-row">' +
      '<div class="attention-main">' +
      '<div class="who">' + U.esc(entry.org || entry.email || 'Untitled') +
      (entry.contact ? '<span class="muted small" style="font-weight:400">· ' + U.esc(entry.contact) + '</span>' : '') +
      '</div>' +
      '<div class="what">' + U.esc(entry.subject || main) + ' — <a href="#/project/' + project.id + '">' + U.esc(project.title) + '</a></div>' +
      '</div>' +
      '<div class="attention-meta">' + meta +
      (kind === 'pending'
        ? '<button class="btn btn-sm" data-action="quick-status" data-project="' + project.id + '" data-entry="' + entry.id + '" data-status="sent" title="Mark as sent">' + icon('send', 13) + ' Sent</button>'
        : '<button class="btn btn-sm" data-action="quick-status" data-project="' + project.id + '" data-entry="' + entry.id + '" data-status="followup" title="Mark follow-up needed">' + icon('reply', 13) + ' Follow-up</button>') +
      '<button class="icon-btn" data-action="open-entry" data-project="' + project.id + '" data-entry="' + entry.id + '" title="Edit mail">' + icon('pencil', 14) + '</button>' +
      '</div></div>'
    );
  }

  /* --------------------------------------------------------------- projects */

  function viewProjects() {
    const data = store.get();
    const q = ui.search || ui.projects.q;
    let projects = data.projects.filter((p) => {
      if (ui.projects.list !== 'all' && p.list !== ui.projects.list) return false;
      if (ui.projects.status !== 'all' && p.status !== ui.projects.status) return false;
      return matches(projectSearchText(p), q);
    });
    projects = sortProjects(projects, ui.projects.sort);

    const listOptions = ['<option value="all">All lists</option>']
      .concat(data.lists.map((l) => '<option value="' + U.esc(l) + '"' + (ui.projects.list === l ? ' selected' : '') + '>' + U.esc(l) + '</option>'))
      .join('');
    const statusOptions = ['<option value="all">Any status</option>']
      .concat(PROJECT_STATUSES.map((s) => '<option value="' + s.id + '"' + (ui.projects.status === s.id ? ' selected' : '') + '>' + s.label + '</option>'))
      .join('');
    const sortOptions = [
      ['recent', 'Recently updated'],
      ['pending', 'Most to send'],
      ['mails', 'Most mails'],
      ['name', 'Name A–Z'],
    ]
      .map((o) => '<option value="' + o[0] + '"' + (ui.projects.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>')
      .join('');

    const grid = projects.length
      ? '<div class="project-grid">' + projects.map(projectCard).join('') + '</div>'
      : data.projects.length
        ? emptyBox('search', 'No project matches', 'Try a different search or clear the filters.',
            '<div class="row"><button class="btn btn-sm" data-action="clear-project-filters">Clear filters</button></div>')
        : emptyBox('folder', 'Start your first project', 'A project holds the project title, cover image, link, personal notes and every mail you sent for it.',
            '<div class="row"><button class="btn btn-primary btn-sm" data-action="new-project">' + icon('plus', 14) + ' New project</button>' +
            '<button class="btn btn-sm" data-action="import-csv">' + icon('upload', 14) + ' Import CSV</button></div>');

    return (
      '<div class="toolbar">' +
      '<label class="search-box">' + icon('search', 14) +
      '<input type="search" placeholder="Search projects & mails…" value="' + U.esc(q) + '" data-action="projects-search" data-focus-key="projects-search" /></label>' +
      '<select class="select" data-action="projects-list">' + listOptions + '</select>' +
      '<select class="select" data-action="projects-status">' + statusOptions + '</select>' +
      '<select class="select" data-action="projects-sort">' + sortOptions + '</select>' +
      '<span class="spacer"></span>' +
      '<span class="small muted nowrap">' + projects.length + ' of ' + data.projects.length + ' ' + U.plural(data.projects.length, 'project') + '</span>' +
      '</div>' + grid
    );
  }

  function projectCard(project) {
    const stats = store.projectStats(project);
    const host = U.prettyHost(project.link);
    const notes = project.notes.trim();
    return (
      '<a class="project-card" href="#/project/' + project.id + '">' +
      coverHtml(project, true) +
      '<div class="project-card-body">' +
      '<div class="project-card-title">' + U.esc(project.title) + '</div>' +
      (host ? '<div class="project-card-sub">' + icon('link', 12) + '<span class="truncate">' + U.esc(host) + '</span></div>' : '') +
      '<div class="project-card-notes">' + (notes ? U.esc(notes.replace(/\s+/g, ' ').slice(0, 140)) : '<span class="muted">No personal notes yet</span>') + '</div>' +
      '<div class="project-card-foot">' +
      '<span class="mini-stat"><strong>' + stats.sent + '</strong> sent</span>' +
      '<span class="mini-stat"><strong>' + stats.pending + '</strong> to send</span>' +
      '<span class="mini-stat"><strong>' + stats.replied + '</strong> replied</span>' +
      '<span class="spacer"></span>' +
      progressHtml(stats) +
      '</div></div></a>'
    );
  }

  /* ---------------------------------------------------------- project detail */

  function viewMissingProject() {
    return (
      emptyBox('alert', 'Project not found', 'It may have been deleted. Open the project list to pick another one.',
        '<div class="row"><a class="btn btn-primary btn-sm" href="#/projects">All projects</a></div>')
    );
  }

  function viewProject(project) {
    const stats = store.projectStats(project);
    const host = U.prettyHost(project.link);
    const listOptions = store.get().lists
      .map((l) => '<option value="' + U.esc(l) + '"' + (project.list === l ? ' selected' : '') + '>' + U.esc(l) + '</option>')
      .join('');

    let rows = project.entries.map((entry) => ({ project, entry }));
    if (ui.detail.status !== 'all') rows = rows.filter((r) => r.entry.status === ui.detail.status);
    if (ui.detail.q) rows = rows.filter((r) => matches(entrySearchText(project, r.entry), ui.detail.q));
    rows = sortEntries(rows, ui.detail.sort);

    const filterCounts = {};
    project.entries.forEach((e) => (filterCounts[e.status] = (filterCounts[e.status] || 0) + 1));
    const segmented =
      '<div class="segmented">' +
      '<button class="' + (ui.detail.status === 'all' ? 'active' : '') + '" data-action="detail-status" data-status="all">All ' + project.entries.length + '</button>' +
      ENTRY_STATUSES.map((s) => {
        const count = filterCounts[s.id] || 0;
        return '<button class="' + (ui.detail.status === s.id ? 'active' : '') + '" data-action="detail-status" data-status="' + s.id + '">' + s.label + ' ' + count + '</button>';
      }).join('') +
      '</div>';

    const tableBody = rows.length
      ? '<div class="table-wrap"><table class="data"><thead><tr>' +
        '<th>Where</th><th>Email</th><th>What you sent</th><th>Sent date</th><th>Status</th><th>Follow-up</th><th></th>' +
        '</tr></thead><tbody>' + rows.map(entryRowHtml).join('') + '</tbody></table></div>'
      : emptyBox(
          project.entries.length ? 'filter' : 'mail',
          project.entries.length ? 'No mail with this filter' : 'No mail logged yet',
          project.entries.length
            ? 'Clear the status filter to see every mail in this project.'
            : 'Log each mail you send: who you mailed, what you sent, and whether a reply is still pending.',
          '<div class="row"><button class="btn btn-primary btn-sm" data-action="new-entry" data-project="' + project.id + '">' + icon('plus', 14) + ' Add mail</button>' +
          '<button class="btn btn-sm" data-action="import-csv" data-project="' + project.id + '">' + icon('upload', 14) + ' Import CSV</button></div>',
        );

    const quickStats = [
      ['Total mails', stats.total],
      ['To send', stats.pending],
      ['Sent', stats.sent],
      ['Replied', stats.replied],
      ['Reply rate', stats.replyRate + '%'],
      ['Follow-ups due', stats.due],
    ]
      .map((s) => '<div class="kv"><span class="k">' + s[0] + '</span><span class="v">' + s[1] + '</span></div>')
      .join('');

    return (
      '<div class="crumbs"><a href="#/projects">Projects</a>' + icon('arrowRight', 12) + '<span>' + U.esc(project.title) + '</span></div>' +
      '<div class="stack">' +
      '<section class="hero">' +
      '<div class="hero-banner">' + (U.safeImage(project.image) ? '<img src="' + U.esc(U.safeImage(project.image)) + '" alt="" onerror="this.remove()" />' : '') + '</div>' +
      '<div class="hero-body">' +
      '<div class="hero-head">' +
      '<div class="hero-avatar" style="background:' + COVERS[hashOf(project.title) % COVERS.length] + '">' +
      (U.safeImage(project.image) ? '<img src="' + U.esc(U.safeImage(project.image)) + '" alt="" onerror="this.remove()" />' : U.esc(U.initials(project.title))) +
      '</div>' +
      '<div class="hero-titles"><h1>' + U.esc(project.title) + '</h1>' +
      '<div class="hero-meta">' +
      '<select class="status-select tone-' + (store.projectStatusMap[project.status] || store.projectStatusMap.active).tone + '" data-action="project-status" data-project="' + project.id + '" aria-label="Project status">' +
      PROJECT_STATUSES.map((s) => '<option value="' + s.id + '"' + (s.id === project.status ? ' selected' : '') + '>' + s.label + '</option>').join('') +
      '</select>' +
      '<select class="status-select" data-action="project-list" data-project="' + project.id + '" aria-label="List" style="border-color:var(--border);background-color:var(--surface-2);color:var(--text-soft)">' +
      '<option value="">No list</option>' + listOptions + '</select>' +
      (host ? '<a class="link-out" href="' + U.esc(U.safeUrl(project.link)) + '" target="_blank" rel="noopener noreferrer">' + icon('link', 12) + U.esc(host) + '</a>' : '') +
      '<span>' + stats.total + ' ' + U.plural(stats.total, 'mail') + '</span>' +
      '<span>· updated ' + U.fmtDate(String(project.updatedAt).slice(0, 10)) + '</span>' +
      '</div></div>' +
      '<div class="hero-actions">' +
      '<button class="btn btn-sm" data-action="new-entry" data-project="' + project.id + '">' + icon('plus', 13) + ' Add mail</button>' +
      '<button class="btn btn-sm" data-action="edit-project" data-project="' + project.id + '">' + icon('pencil', 13) + ' Edit</button>' +
      '<button class="icon-btn" data-action="duplicate-project" data-project="' + project.id + '" title="Duplicate project">' + icon('copy', 15) + '</button>' +
      '<button class="icon-btn danger" data-action="delete-project" data-project="' + project.id + '" title="Delete project">' + icon('trash', 15) + '</button>' +
      '</div></div>' +
      ((project.tags || []).length
        ? '<div class="hero-tags">' + project.tags.map((t) => '<span class="chip">' + U.esc(t) + '</span>').join('') + '</div>'
        : '') +
      '</div></section>' +

      '<div class="split">' +
      '<section class="card">' +
      '<div class="card-head" style="flex-wrap:wrap">' +
      '<div><h2>Mail log</h2><p class="sub">' + stats.pending + ' to send · ' + stats.awaiting + ' waiting for reply</p></div>' +
      '<div class="spacer"></div>' +
      '<button class="btn btn-sm" data-action="import-csv" data-project="' + project.id + '">' + icon('upload', 13) + ' Import</button>' +
      '<button class="btn btn-sm" data-action="export-csv" data-project="' + project.id + '">' + icon('download', 13) + ' Export</button>' +
      '</div>' +
      '<div class="toolbar" style="padding:12px 18px 0;margin-bottom:10px">' + segmented +
      '<span class="spacer"></span>' +
      '<label class="search-box">' + icon('search', 14) +
      '<input type="search" placeholder="Search this project…" value="' + U.esc(ui.detail.q) + '" data-action="detail-search" data-focus-key="detail-search" style="width:180px" /></label>' +
      '<select class="select" data-action="detail-sort">' +
      [['newest', 'Newest first'], ['oldest', 'Oldest first'], ['followup', 'Follow-up date'], ['name', 'Name A–Z']]
        .map((o) => '<option value="' + o[0] + '"' + (ui.detail.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') +
      '</select>' +
      '</div>' +
      tableBody +
      '</section>' +

      '<div class="stack">' +
      '<section class="card notes-card">' +
      '<div class="card-head"><div><h2>Personal notes</h2><p class="sub">Only you see this — saved automatically</p></div></div>' +
      '<textarea data-action="notes-input" data-project="' + project.id + '" placeholder="Plan, pitch angle, pricing, who to follow up first…">' + U.esc(project.notes) + '</textarea>' +
      '<div class="notes-foot"><span id="notes-status">' + icon('check', 12) + ' Saved in this browser</span><span class="spacer"></span><span>' + project.notes.length + ' chars</span></div>' +
      '</section>' +
      '<section class="card"><div class="card-head"><div><h2>Quick stats</h2></div></div>' +
      '<div class="card-pad" style="display:grid;grid-template-columns:1fr 1fr;gap:14px">' + quickStats + '</div></section>' +
      '</div>' +
      '</div></div>'
    );
  }

  function entryRowHtml(row) {
    const { project, entry } = row;
    const due = entry.followUpOn ? U.daysFromToday(entry.followUpOn) : NaN;
    const overdue = (entry.status === 'sent' || entry.status === 'followup') && !isNaN(due) && due < 0;
    return (
      '<tr class="' + (overdue ? 'is-overdue' : '') + '">' +
      '<td><div class="cell-org">' + U.esc(entry.org || '—') + '</div>' +
      (entry.contact ? '<div class="cell-sub">' + U.esc(entry.contact) + '</div>' : '') + '</td>' +
      '<td class="nowrap">' + emailLink(entry.email) + '</td>' +
      '<td class="cell-subject">' + U.esc(entry.subject || '—') +
      (entry.note ? '<div class="cell-sub" title="' + U.esc(entry.note) + '">' + U.esc(entry.note.length > 90 ? entry.note.slice(0, 90) + '…' : entry.note) + '</div>' : '') + '</td>' +
      '<td class="nowrap">' + U.fmtDate(entry.sentOn) + '</td>' +
      '<td>' + statusSelectHtml(entry, project.id, 'entry-status') + '</td>' +
      '<td class="nowrap">' + (entry.followUpOn
        ? U.fmtDate(entry.followUpOn) + ' <span class="cell-sub">' + U.relativeDay(entry.followUpOn) + '</span>'
        : '<span class="muted">—</span>') + '</td>' +
      '<td class="actions">' +
      '<button class="icon-btn" data-action="open-entry" data-project="' + project.id + '" data-entry="' + entry.id + '" title="Edit">' + icon('pencil', 14) + '</button>' +
      '<button class="icon-btn danger" data-action="delete-entry" data-project="' + project.id + '" data-entry="' + entry.id + '" title="Delete">' + icon('trash', 14) + '</button>' +
      '</td></tr>'
    );
  }

  /* ------------------------------------------------------------ all mails */

  function viewOutreach() {
    const data = store.get();
    const q = ui.search || ui.outreach.q;
    const all = [];
    data.projects.forEach((project) => project.entries.forEach((entry) => all.push({ project, entry })));

    let rows = all.filter((row) => {
      if (ui.outreach.project !== 'all' && row.project.id !== ui.outreach.project) return false;
      if (ui.outreach.list !== 'all' && row.project.list !== ui.outreach.list) return false;
      if (ui.outreach.status === 'due') {
        const open = row.entry.status === 'sent' || row.entry.status === 'followup';
        if (!(open && row.entry.followUpOn && U.daysFromToday(row.entry.followUpOn) <= 0)) return false;
      } else if (ui.outreach.status !== 'all' && row.entry.status !== ui.outreach.status) return false;
      return matches(entrySearchText(row.project, row.entry), q);
    });
    rows = sortEntries(rows, ui.outreach.sort);

    const projectOptions = ['<option value="all">All projects</option>']
      .concat(data.projects.map((p) => '<option value="' + p.id + '"' + (ui.outreach.project === p.id ? ' selected' : '') + '>' + U.esc(p.title) + '</option>'))
      .join('');
    const listOptions = ['<option value="all">All lists</option>']
      .concat(data.lists.map((l) => '<option value="' + U.esc(l) + '"' + (ui.outreach.list === l ? ' selected' : '') + '>' + U.esc(l) + '</option>'))
      .join('');
    const statusOptions = ['<option value="all">Any status</option>', '<option value="due"' + (ui.outreach.status === 'due' ? ' selected' : '') + '>Follow-up due</option>']
      .concat(ENTRY_STATUSES.map((s) => '<option value="' + s.id + '"' + (ui.outreach.status === s.id ? ' selected' : '') + '>' + s.label + '</option>'))
      .join('');
    const sortOptions = [['newest', 'Newest first'], ['oldest', 'Oldest first'], ['followup', 'Follow-up date'], ['name', 'Organization A–Z']]
      .map((o) => '<option value="' + o[0] + '"' + (ui.outreach.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>')
      .join('');

    const visibleKeys = new Set(rows.map((r) => r.project.id + ':' + r.entry.id));
    const selectedCount = Array.from(ui.selected).filter((k) => visibleKeys.has(k)).length;
    const bulk = selectedCount
      ? '<div class="bulk-bar"><strong>' + selectedCount + ' selected</strong><span>Change status:</span>' +
        ENTRY_STATUSES.map((s) => '<button class="btn btn-sm" data-action="bulk-status" data-status="' + s.id + '">' + s.label + '</button>').join('') +
        '<span class="spacer"></span><button class="btn btn-sm" data-action="bulk-clear">Clear</button></div>'
      : '';

    const table = rows.length
      ? '<div class="table-wrap"><table class="data"><thead><tr>' +
        '<th class="col-check"><input type="checkbox" data-action="bulk-all" ' + (selectedCount && selectedCount === rows.length ? 'checked' : '') + ' aria-label="Select all" /></th>' +
        '<th>Project</th><th>Where</th><th>Email</th><th>What was sent</th><th>Sent</th><th>Status</th><th>Follow-up</th><th></th>' +
        '</tr></thead><tbody>' +
        rows
          .map((row) => {
            const key = row.project.id + ':' + row.entry.id;
            const due = row.entry.followUpOn ? U.daysFromToday(row.entry.followUpOn) : NaN;
            const overdue = (row.entry.status === 'sent' || row.entry.status === 'followup') && !isNaN(due) && due < 0;
            return (
              '<tr class="' + (overdue ? 'is-overdue' : '') + '">' +
              '<td class="col-check"><input type="checkbox" data-action="select-row" data-key="' + key + '"' + (ui.selected.has(key) ? ' checked' : '') + ' aria-label="Select row" /></td>' +
              '<td class="nowrap"><a href="#/project/' + row.project.id + '">' + U.esc(row.project.title) + '</a></td>' +
              '<td><div class="cell-org">' + U.esc(row.entry.org || '—') + '</div>' +
              (row.entry.contact ? '<div class="cell-sub">' + U.esc(row.entry.contact) + '</div>' : '') + '</td>' +
              '<td class="nowrap">' + emailLink(row.entry.email) + '</td>' +
              '<td class="cell-subject">' + U.esc(row.entry.subject || '—') +
              (row.entry.note ? '<div class="cell-sub">' + U.esc(row.entry.note.length > 80 ? row.entry.note.slice(0, 80) + '…' : row.entry.note) + '</div>' : '') + '</td>' +
              '<td class="nowrap">' + U.fmtDate(row.entry.sentOn) + '</td>' +
              '<td>' + statusSelectHtml(row.entry, row.project.id, 'entry-status') + '</td>' +
              '<td class="nowrap">' + (row.entry.followUpOn ? U.fmtDate(row.entry.followUpOn) + ' <span class="cell-sub">' + U.relativeDay(row.entry.followUpOn) + '</span>' : '<span class="muted">—</span>') + '</td>' +
              '<td class="actions">' +
              '<button class="icon-btn" data-action="open-entry" data-project="' + row.project.id + '" data-entry="' + row.entry.id + '" title="Edit">' + icon('pencil', 14) + '</button>' +
              '<button class="icon-btn danger" data-action="delete-entry" data-project="' + row.project.id + '" data-entry="' + row.entry.id + '" title="Delete">' + icon('trash', 14) + '</button>' +
              '</td></tr>'
            );
          })
          .join('') +
        '</tbody></table></div>'
      : emptyBox(all.length ? 'search' : 'mail', all.length ? 'No mail matches' : 'No mail logged yet',
          all.length ? 'Try another search term or clear the filters.' : 'Log a mail inside a project, or import a CSV file with your history.',
          '<div class="row"><button class="btn btn-primary btn-sm" data-action="import-csv">' + icon('upload', 14) + ' Import CSV</button>' +
          '<button class="btn btn-sm" data-action="new-project">' + icon('plus', 14) + ' New project</button></div>');

    return (
      '<div class="toolbar">' +
      '<label class="search-box">' + icon('search', 14) +
      '<input type="search" placeholder="Search mails, companies, emails…" value="' + U.esc(q) + '" data-action="outreach-search" data-focus-key="outreach-search" /></label>' +
      '<select class="select" data-action="outreach-project">' + projectOptions + '</select>' +
      '<select class="select" data-action="outreach-list">' + listOptions + '</select>' +
      '<select class="select" data-action="outreach-status">' + statusOptions + '</select>' +
      '<select class="select" data-action="outreach-sort">' + sortOptions + '</select>' +
      '<span class="spacer"></span>' +
      '<button class="btn btn-sm" data-action="import-csv">' + icon('upload', 13) + ' Import</button>' +
      '<button class="btn btn-sm" data-action="export-csv">' + icon('download', 13) + ' Export</button>' +
      '</div>' +
      '<div class="small muted" style="margin:-6px 0 12px">' + rows.length + ' ' + U.plural(rows.length, 'mail') + ' shown · ' + all.length + ' logged in total</div>' +
      bulk + table
    );
  }

  /* -------------------------------------------------------------- data page */

  function viewData() {
    const data = store.get();
    let bytes = 0;
    try {
      bytes = new Blob([JSON.stringify(data)]).size;
    } catch (e) {
      bytes = JSON.stringify(data).length;
    }
    const size = bytes > 1024 * 1024 ? (bytes / (1024 * 1024)).toFixed(2) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';

    const lists = data.lists.length
      ? data.lists.map((l) => '<span class="chip">' + U.esc(l) + '<button data-action="remove-list" data-list="' + U.esc(l) + '" title="Remove list">' + icon('x', 11) + '</button></span>').join('')
      : '<span class="muted small">No lists yet — add one below.</span>';

    return (
      '<div class="split">' +
      '<div class="stack">' +
      '<section class="card"><div class="card-head"><div><h2>Backup &amp; restore</h2><p class="sub">Your data lives in this browser only — keep a copy</p></div></div>' +
      '<div class="card-pad stack" style="gap:12px">' +
      '<div class="row"><button class="btn" data-action="export-json">' + icon('download', 14) + ' Download JSON backup</button>' +
      '<button class="btn" data-action="export-all-csv">' + icon('download', 14) + ' Export every mail as CSV</button></div>' +
      '<div class="divider"></div>' +
      '<div class="row"><label class="btn" style="cursor:pointer">' + icon('upload', 14) + ' Restore JSON backup' +
      '<input type="file" accept="application/json,.json" data-action="import-json" style="display:none" /></label>' +
      '<span class="small muted">Restoring replaces everything currently stored.</span></div>' +
      '</div></section>' +

      '<section class="card"><div class="card-head"><div><h2>CSV format</h2><p class="sub">What the importer understands</p></div></div>' +
      '<div class="table-wrap"><table class="data"><thead><tr><th>Column</th><th>Accepted names</th></tr></thead><tbody>' +
      [
        ['Project', 'project, project title'],
        ['Organization', 'organization, company, org, institute, where'],
        ['Contact', 'contact, person, name'],
        ['Email', 'email, e-mail, mail, address'],
        ['Subject', 'subject, what, what sent, purpose, title'],
        ['Sent on', 'sent on, sent, date, mailed'],
        ['Status', 'status, state (To send / Sent / Replied / Follow-up / No reply / Bounced)'],
        ['Follow-up', 'follow up, follow-up, followup, next'],
        ['Notes', 'notes, note, comment, remark'],
      ]
        .map((r) => '<tr><td class="cell-org">' + r[0] + '</td><td class="cell-sub">' + U.esc(r[1]) + '</td></tr>')
        .join('') +
      '</tbody></table></div>' +
      '<div class="card-pad"><button class="btn btn-sm" data-action="download-template">' + icon('download', 13) + ' Download CSV template</button></div>' +
      '</section>' +
      '</div>' +

      '<div class="stack">' +
      '<section class="card"><div class="card-head"><div><h2>Lists</h2><p class="sub">Group projects (freelance, agency, personal…)</p></div></div>' +
      '<div class="card-pad stack" style="gap:10px">' +
      '<div class="list-editor">' + lists + '</div>' +
      '<div class="row"><input class="input" id="new-list-name" placeholder="New list name" maxlength="40" data-focus-key="new-list" />' +
      '<button class="btn btn-sm" data-action="add-list">' + icon('plus', 13) + ' Add</button></div>' +
      '</div></section>' +

      '<section class="card"><div class="card-head"><div><h2>Storage</h2></div></div>' +
      '<div class="card-pad stack" style="gap:8px">' +
      '<div class="kv"><span class="k">Browser storage used</span><span class="v">' + size + '</span></div>' +
      '<div class="kv"><span class="k">Projects</span><span class="v">' + data.projects.length + '</span></div>' +
      '<div class="kv"><span class="k">Mail entries</span><span class="v">' + store.globalStats().total + '</span></div>' +
      '<div class="small muted" style="display:flex;gap:7px;align-items:flex-start">' + icon('shield', 14) +
      '<span>Nothing leaves this device. Clearing browser data or using private mode will wipe it — export a backup first.</span></div>' +
      '</div></section>' +

      '<section class="card"><div class="card-head"><div><h2>Demo &amp; reset</h2><p class="sub">Careful — these replace data</p></div></div>' +
      '<div class="card-pad row">' +
      '<button class="btn btn-sm" data-action="load-demo">' + icon('sparkles', 13) + ' Load demo data</button>' +
      '<button class="btn btn-sm btn-danger" data-action="clear-all">' + icon('trash', 13) + ' Delete everything</button>' +
      '</div></section>' +
      '</div></div>'
    );
  }

  /* ----------------------------------------------------------------- modals */

  let modalCloser = null;

  function openModal(opts) {
    closeModal();
    const root = document.getElementById('modal-root');
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML =
      '<div class="modal ' + (opts.wide ? 'modal-wide' : '') + '" role="dialog" aria-modal="true" aria-label="' + U.esc(opts.title || 'Dialog') + '">' +
      '<div class="modal-head"><div><h2>' + U.esc(opts.title || '') + '</h2>' +
      (opts.sub ? '<p>' + U.esc(opts.sub) + '</p>' : '') + '</div>' +
      '<button class="icon-btn" data-close="1" aria-label="Close">' + icon('x', 16) + '</button></div>' +
      (opts.body || '') +
      (opts.foot || '') +
      '</div>';
    root.appendChild(backdrop);

    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      backdrop.remove();
      modalCloser = null;
      document.removeEventListener('keydown', onKey);
      if (opts.onClose) opts.onClose();
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    };
    modalCloser = close;
    document.addEventListener('keydown', onKey);
    backdrop.addEventListener('mousedown', (e) => {
      if (e.target === backdrop) close();
    });
    backdrop.querySelectorAll('[data-close]').forEach((btn) => btn.addEventListener('click', close));

    if (opts.onMount) opts.onMount(backdrop);
    const focusTarget =
      backdrop.querySelector('input:not([type="hidden"]):not([type="file"]), textarea, select') ||
      backdrop.querySelector('[data-autofocus]');
    if (focusTarget) setTimeout(() => focusTarget.focus(), 30);
    return { root: backdrop, close };
  }

  function closeModal() {
    if (modalCloser) modalCloser();
  }

  function confirmDialog(opts) {
    return new Promise((resolve) => {
      let done = false;
      const finish = (value) => {
        if (done) return;
        done = true;
        resolve(value);
        closeModal();
      };
      const modal = openModal({
        title: opts.title,
        sub: opts.sub,
        body: '<div class="modal-body"><p style="margin:0;color:var(--text-soft)">' + U.esc(opts.body || '') + '</p></div>' +
          '<div class="modal-foot"><span class="spacer"></span>' +
          '<button class="btn" data-close>Cancel</button>' +
          '<button class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" data-confirm>' + U.esc(opts.confirmLabel || 'Confirm') + '</button></div>',
        onClose: () => finish(false),
      });
      modal.root.querySelector('[data-confirm]').addEventListener('click', () => finish(true));
    });
  }

  function field(label, id, inputHtml, hint) {
    return (
      '<div class="field"><label for="' + id + '">' + U.esc(label) + '</label>' + inputHtml +
      (hint ? '<span class="hint">' + U.esc(hint) + '</span>' : '') + '</div>'
    );
  }

  function projectModal(project) {
    const editing = Boolean(project);
    const lists = ['<option value="">No list</option>']
      .concat(store.get().lists.map((l) => '<option value="' + U.esc(l) + '"' + (project && project.list === l ? ' selected' : '') + '>' + U.esc(l) + '</option>'))
      .join('');
    const body =
      '<form id="project-form"><div class="modal-body">' +
      field('Project title', 'p-title', '<input class="input" id="p-title" name="title" required maxlength="120" placeholder="e.g. Freelance web design — Dhaka agencies" value="' + U.esc(project ? project.title : '') + '" />') +
      '<div class="field"><label>Cover image</label>' +
      '<div class="image-row">' +
      '<div class="image-preview" id="image-preview">' + (project && U.safeImage(project.image) ? '<img src="' + U.esc(U.safeImage(project.image)) + '" alt="" />' : icon('image', 18)) + '</div>' +
      '<div class="image-controls">' +
      '<input class="input input-inline" id="p-image" name="image" placeholder="Paste an image URL…" value="' + U.esc(project && !/^data:/i.test(project.image) ? project.image : '') + '" />' +
      '<div class="row row-tight">' +
      '<label class="btn btn-sm" style="cursor:pointer">' + icon('upload', 12) + ' Upload file<input type="file" accept="image/*" id="p-image-file" style="display:none" /></label>' +
      '<button type="button" class="btn btn-sm btn-ghost" id="p-image-clear">Remove</button>' +
      '</div><span class="hint">Uploaded images are resized to 900px and stored in the browser.</span>' +
      '</div></div></div>' +
      '<div class="field-grid">' +
      field('Project link', 'p-link', '<input class="input" id="p-link" name="link" placeholder="https://…" value="' + U.esc(project ? project.link : '') + '" />') +
      field('List', 'p-list', '<input class="input" id="p-list" name="list" list="list-options" placeholder="Freelance, Agency…" value="' + U.esc(project ? project.list : '') + '" /><datalist id="list-options">' +
        store.get().lists.map((l) => '<option value="' + U.esc(l) + '"></option>').join('') + '</datalist>') +
      '</div>' +
      '<div class="field-grid">' +
      field('Status', 'p-status', '<select class="select" id="p-status" name="status">' +
        PROJECT_STATUSES.map((s) => '<option value="' + s.id + '"' + (project && project.status === s.id ? ' selected' : (!project && s.id === 'active' ? ' selected' : '')) + '>' + s.label + '</option>').join('') + '</select>') +
      field('Tags', 'p-tags', '<input class="input" id="p-tags" name="tags" placeholder="comma separated" value="' + U.esc(project ? (project.tags || []).join(', ') : '') + '" />') +
      '</div>' +
      field('Personal notes', 'p-notes', '<textarea class="textarea" id="p-notes" name="notes" placeholder="Pitch angle, pricing, reminders…">' + U.esc(project ? project.notes : '') + '</textarea>') +
      '</div>' +
      '<div class="modal-foot"><span class="spacer"></span>' +
      '<button type="button" class="btn" data-close>Cancel</button>' +
      '<button type="submit" class="btn btn-primary">' + (editing ? 'Save changes' : 'Create project') + '</button>' +
      '</div></form>';

    const modal = openModal({
      title: editing ? 'Edit project' : 'New project',
      sub: editing ? 'Title, image, link, list and personal notes' : 'Everything about one outreach effort',
      body,
      wide: false,
    });

    const form = modal.root.querySelector('#project-form');
    const imageInput = form.querySelector('#p-image');
    const preview = form.querySelector('#image-preview');
    let imageData = project ? project.image : '';

    const paintPreview = () => {
      const src = imageData ? U.safeImage(imageData) : '';
      preview.innerHTML = src ? '<img src="' + U.esc(src) + '" alt="" />' : icon('image', 18);
    };
    imageInput.addEventListener('input', () => {
      imageData = imageInput.value.trim();
      paintPreview();
    });
    form.querySelector('#p-image-file').addEventListener('change', (event) => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      downscaleImage(file, (dataUrl) => {
        imageData = dataUrl;
        imageInput.value = '';
        paintPreview();
        U.toast('success', 'Image attached');
      });
    });
    form.querySelector('#p-image-clear').addEventListener('click', () => {
      imageData = '';
      imageInput.value = '';
      paintPreview();
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const payload = {
        title: String(data.get('title') || '').trim(),
        image: imageData,
        link: String(data.get('link') || '').trim(),
        list: String(data.get('list') || '').trim(),
        status: String(data.get('status') || 'active'),
        tags: U.splitTags(data.get('tags')),
        notes: String(data.get('notes') || ''),
      };
      if (!payload.title) return;
      if (editing) {
        store.updateProject(project.id, payload);
        U.toast('success', 'Project updated');
        closeModal();
        render();
      } else {
        const created = store.addProject(payload);
        U.toast('success', 'Project created');
        closeModal();
        location.hash = '#/project/' + created.id;
      }
    });
  }

  function downscaleImage(file, done) {
    if (!/^image\//.test(file.type)) {
      U.toast('error', 'That file is not an image');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const maxW = 900;
          const scale = Math.min(1, maxW / (img.width || maxW));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round((img.width || maxW) * scale));
          canvas.height = Math.max(1, Math.round((img.height || maxW) * scale));
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          done(canvas.toDataURL('image/jpeg', 0.82));
        } catch (e) {
          done(String(reader.result));
        }
      };
      img.onerror = () => U.toast('error', 'Could not read that image');
      img.src = String(reader.result);
    };
    reader.onerror = () => U.toast('error', 'Could not read that file');
    reader.readAsDataURL(file);
  }

  function entryModal(projectId, entry) {
    const project = store.findProject(projectId);
    if (!project) return;
    const editing = Boolean(entry);
    const statusOptions = ENTRY_STATUSES.map(
      (s) => '<option value="' + s.id + '"' + (entry && entry.status === s.id ? ' selected' : '') + '>' + s.label + '</option>',
    ).join('');
    const body =
      '<form id="entry-form"><div class="modal-body">' +
      '<div class="field-grid">' +
      field('Organization / where', 'e-org', '<input class="input" id="e-org" name="org" required maxlength="120" placeholder="Company, agency, client…" value="' + U.esc(entry ? entry.org : '') + '" />') +
      field('Contact person', 'e-contact', '<input class="input" id="e-contact" name="contact" maxlength="80" placeholder="Name (optional)" value="' + U.esc(entry ? entry.contact : '') + '" />') +
      '</div>' +
      field('Email address', 'e-email', '<input class="input" id="e-email" name="email" type="email" maxlength="160" placeholder="name@company.com" value="' + U.esc(entry ? entry.email : '') + '" />') +
      field('What you sent', 'e-subject', '<input class="input" id="e-subject" name="subject" maxlength="200" placeholder="Subject line or short summary of the mail" value="' + U.esc(entry ? entry.subject : '') + '" />') +
      '<div class="field-grid-3">' +
      field('Status', 'e-status', '<select class="select" id="e-status" name="status">' + statusOptions + '</select>') +
      field('Sent on', 'e-sent', '<input class="input" id="e-sent" name="sentOn" type="date" value="' + U.esc(entry ? entry.sentOn : '') + '" />') +
      field('Follow-up on', 'e-follow', '<input class="input" id="e-follow" name="followUpOn" type="date" value="' + U.esc(entry ? entry.followUpOn : '') + '" />') +
      '</div>' +
      field('Notes', 'e-note', '<textarea class="textarea" id="e-note" name="note" placeholder="Reply received, what they asked for, next step…">' + U.esc(entry ? entry.note : '') + '</textarea>') +
      '</div>' +
      '<div class="modal-foot">' +
      (editing ? '<button type="button" class="btn btn-danger btn-sm" id="entry-delete">' + icon('trash', 13) + ' Delete</button>' : '') +
      '<span class="spacer"></span>' +
      '<button type="button" class="btn" data-close>Cancel</button>' +
      '<button type="submit" class="btn btn-primary">' + (editing ? 'Save mail' : 'Add mail') + '</button>' +
      '</div></form>';

    const modal = openModal({
      title: editing ? 'Edit mail' : 'Log a mail',
      sub: project.title + ' · statuses: ' + ENTRY_STATUSES.map((s) => s.label).join(', '),
      body,
    });
    const form = modal.root.querySelector('#entry-form');
    if (editing) {
      form.querySelector('#entry-delete').addEventListener('click', async () => {
        const sure = await confirmDialog({
          title: 'Delete this mail?',
          body: 'This removes “' + (entry.subject || entry.org || 'mail') + '” from the log.',
          confirmLabel: 'Delete',
          danger: true,
        });
        if (!sure) return;
        store.deleteEntry(projectId, entry.id);
        U.toast('success', 'Mail deleted');
        render();
      });
    }
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const payload = {
        org: String(data.get('org') || '').trim(),
        contact: String(data.get('contact') || '').trim(),
        email: String(data.get('email') || '').trim(),
        subject: String(data.get('subject') || '').trim(),
        status: String(data.get('status') || 'pending'),
        sentOn: String(data.get('sentOn') || '').trim(),
        followUpOn: String(data.get('followUpOn') || '').trim(),
        note: String(data.get('note') || '').trim(),
      };
      if (!payload.org && !payload.email) {
        U.toast('error', 'Add at least an organization or an email address');
        return;
      }
      if (payload.status !== 'pending' && !payload.sentOn) payload.sentOn = U.todayISO();
      if (editing) store.updateEntry(projectId, entry.id, payload);
      else store.addEntry(projectId, payload);
      U.toast('success', editing ? 'Mail updated' : 'Mail logged');
      closeModal();
      render();
    });
  }

  /* -------------------------------------------------------------- CSV tools */

  const CSV_COLUMNS = [
    { key: 'project', label: 'Project' },
    { key: 'org', label: 'Organization' },
    { key: 'contact', label: 'Contact' },
    { key: 'email', label: 'Email' },
    { key: 'subject', label: 'Subject' },
    { key: 'status', label: 'Status' },
    { key: 'sentOn', label: 'Sent on' },
    { key: 'followUpOn', label: 'Follow-up' },
    { key: 'note', label: 'Notes' },
  ];

  const HEADER_SYNONYMS = {
    project: ['project', 'project title', 'project name', 'campaign'],
    org: ['organization', 'organisation', 'org', 'company', 'institute', 'institution', 'where', 'client', 'business', 'name of company'],
    contact: ['contact', 'person', 'contact person', 'name', 'full name', 'hr', 'recruiter'],
    email: ['email', 'e mail', 'mail', 'email address', 'address', 'to'],
    subject: ['subject', 'what', 'what sent', 'what was sent', 'purpose', 'title', 'topic', 'message'],
    status: ['status', 'state', 'stage', 'progress', 'result'],
    sentOn: ['sent on', 'sent', 'date', 'sent date', 'mailed', 'mailed on', 'date sent'],
    followUpOn: ['follow up', 'followup', 'follow up on', 'follow up date', 'next', 'next follow up', 'reminder'],
    note: ['notes', 'note', 'comment', 'comments', 'remark', 'remarks', 'details', 'personal notes'],
  };

  function guessMapping(headers) {
    const map = {};
    const normalized = headers.map((h) => ({ raw: h, norm: csv.normalizeHeader(h) }));
    Object.keys(HEADER_SYNONYMS).forEach((key) => {
      const synonyms = HEADER_SYNONYMS[key];
      const exact = normalized.find((h) => synonyms.indexOf(h.norm) >= 0);
      if (exact) {
        map[key] = exact.raw;
        return;
      }
      const loose = normalized.find((h) => synonyms.some((s) => h.norm.indexOf(s) >= 0 || s.indexOf(h.norm) >= 0));
      if (loose) map[key] = loose.raw;
      else map[key] = '';
    });
    return map;
  }

  function normalizeStatus(value, hasSentDate) {
    const raw = String(value || '').toLowerCase().trim();
    if (!raw) return hasSentDate ? 'sent' : 'pending';
    if (/^(to send|tosend|pending|todo|to do|not sent|draft|baki|backlog|queue)/.test(raw)) return 'pending';
    if (/(bounce|invalid|failed|error)/.test(raw)) return 'bounced';
    if (/(follow|remind)/.test(raw)) return 'followup';
    if (/(repl|answer|respond|positive)/.test(raw)) return 'replied';
    if (/(no reply|no-reply|closed|dead|reject|declin|ignore)/.test(raw)) return 'closed';
    if (/(sent|mailed|delivered|done|out)/.test(raw)) return 'sent';
    const byId = store.entryStatusMap[raw];
    if (byId) return byId.id;
    const byLabel = ENTRY_STATUSES.find((s) => s.label.toLowerCase() === raw);
    if (byLabel) return byLabel.id;
    return hasSentDate ? 'sent' : 'pending';
  }

  function csvRows(rows) {
    return rows.map((row) => ({
      project: row.project.title,
      org: row.entry.org,
      contact: row.entry.contact,
      email: row.entry.email,
      subject: row.entry.subject,
      status: statusMeta(row.entry.status).label,
      sentOn: row.entry.sentOn,
      followUpOn: row.entry.followUpOn,
      note: row.entry.note,
    }));
  }

  function exportCsv(project) {
    const rows = [];
    if (project) {
      project.entries.forEach((entry) => rows.push({ project, entry }));
    } else {
      store.get().projects.forEach((p) => p.entries.forEach((entry) => rows.push({ project: p, entry })));
    }
    if (!rows.length) {
      U.toast('warn', 'Nothing to export yet');
      return;
    }
    const text = csv.build(CSV_COLUMNS, csvRows(rows));
    const name = (project ? U.slug(project.title) : 'all-mails') + '-' + U.fileStamp() + '.csv';
    U.download(name, text, 'text/csv');
    U.toast('success', 'Exported ' + rows.length + ' ' + U.plural(rows.length, 'mail'));
  }

  function downloadTemplate() {
    const sample = [
      {
        project: 'Freelance web design',
        org: 'Brain Station 23',
        contact: 'Farhan Ahmed',
        email: 'hr@brainstation-23.com',
        subject: 'Landing page design for your product team',
        status: 'Sent',
        sentOn: U.todayISO(),
        followUpOn: '',
        note: 'Sent the portfolio PDF too.',
      },
      {
        project: 'Freelance web design',
        org: 'Chaldal',
        contact: '',
        email: 'hello@chaldal.com',
        subject: 'Website speed audit — 3 quick wins',
        status: 'To send',
        sentOn: '',
        followUpOn: '',
        note: 'Draft ready, send on Sunday.',
      },
    ];
    U.download('outreach-template.csv', csv.build(CSV_COLUMNS, sample), 'text/csv');
    U.toast('success', 'Template downloaded');
  }

  function importModal(projectId) {
    const fixedProject = projectId ? store.findProject(projectId) : null;
    let parsed = null;
    let mapping = {};

    const body =
      '<div id="import-body" class="modal-body">' +
      '<label class="dropzone" id="dropzone">' + icon('upload', 20) +
      '<strong>Choose a CSV file</strong><span>or drop it here — .csv, .txt, .tsv</span>' +
      '<input type="file" accept=".csv,.txt,.tsv,text/csv" id="csv-file" style="display:none" /></label>' +
      '<div class="field"><label for="csv-paste">…or paste rows</label>' +
      '<textarea class="textarea" id="csv-paste" placeholder="Project,Organization,Email,Subject,Status,Sent on&#10;My project,Acme,hi@acme.com,Intro mail,Sent,2026-03-12"></textarea>' +
      '<span class="hint">The first row should be the column names. Commas, semicolons and tabs all work.</span></div>' +
      (fixedProject
        ? '<div class="small muted">Every row will be added to <strong>' + U.esc(fixedProject.title) + '</strong>.</div>'
        : '<div class="field"><label for="import-target">Add rows to</label><select class="select" id="import-target" name="target"><option value="__csv__">Project column (create if missing)</option></select></div>') +
      '</div>' +
      '<div class="modal-foot"><span class="small muted" id="import-hint">Nothing imported yet</span><span class="spacer"></span>' +
      '<button type="button" class="btn" data-close>Cancel</button>' +
      '<button type="button" class="btn btn-primary" id="import-run" disabled>Import</button></div>';

    const modal = openModal({
      title: 'Import CSV',
      sub: 'Upload your mail history — map the columns once, then import',
      body,
      wide: true,
    });
    const root = modal.root;
    const bodyEl = root.querySelector('#import-body');
    const runBtn = root.querySelector('#import-run');
    const hintEl = root.querySelector('#import-hint');

    if (!fixedProject) {
      const select = root.querySelector('#import-target');
      store.get().projects.forEach((p) => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = p.title;
        select.appendChild(opt);
      });
    }

    const readFile = (file) => {
      const reader = new FileReader();
      reader.onload = () => handleText(String(reader.result || ''));
      reader.onerror = () => U.toast('error', 'Could not read that file');
      reader.readAsText(file);
    };

    root.querySelector('#csv-file').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) readFile(file);
    });
    const drop = root.querySelector('#dropzone');
    ['dragover', 'dragenter'].forEach((evt) =>
      drop.addEventListener(evt, (e) => {
        e.preventDefault();
        drop.classList.add('drag');
      }),
    );
    ['dragleave', 'drop'].forEach((evt) =>
      drop.addEventListener(evt, (e) => {
        e.preventDefault();
        drop.classList.remove('drag');
      }),
    );
    drop.addEventListener('drop', (e) => {
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) readFile(file);
    });

    function handleText(text) {
      let result;
      try {
        result = csv.parse(text);
      } catch (e) {
        U.toast('error', 'Could not parse that CSV');
        return;
      }
      if (!result.rows.length) {
        U.toast('error', 'No data rows found');
        return;
      }
      parsed = result;
      mapping = guessMapping(result.headers);
      renderMapping();
    }

    function renderMapping() {
      const previewRows = parsed.rows.slice(0, 4);
      const mapFields = [
        ['org', 'Organization'],
        ['contact', 'Contact'],
        ['email', 'Email'],
        ['subject', 'What was sent'],
        ['sentOn', 'Sent on'],
        ['status', 'Status'],
        ['followUpOn', 'Follow-up'],
        ['note', 'Notes'],
      ];
      if (!fixedProject) mapFields.unshift(['project', 'Project name']);

      const mapHtml = mapFields
        .map(
          (f) =>
            '<div class="map-row"><label>' + f[1] + '</label>' +
            '<select class="select" data-map="' + f[0] + '"><option value="">— skip —</option>' +
            parsed.headers
              .map((h) => '<option value="' + U.esc(h) + '"' + (mapping[f[0]] === h ? ' selected' : '') + '>' + U.esc(h) + '</option>')
              .join('') +
            '</select></div>',
        )
        .join('');

      const previewHead = ['org', 'email', 'subject', 'status', 'sentOn']
        .map((key) => '<th>' + ({ org: 'Organization', email: 'Email', subject: 'What', status: 'Status', sentOn: 'Sent' })[key] + '</th>')
        .join('');

      const previewBody = previewRows
        .map((row) => {
          const pick = (key) => (mapping[key] ? row[mapping[key]] || '' : '');
          return '<tr>' +
            ['org', 'email', 'subject', 'status', 'sentOn']
              .map((key) => '<td>' + U.esc(pick(key) || '') + '</td>')
              .join('') +
            '</tr>';
        })
        .join('');

      bodyEl.innerHTML =
        '<div class="row"><span class="pill tone-emerald"><span class="pill-dot"></span>' + parsed.rows.length + ' rows · ' + parsed.headers.length + ' columns</span>' +
        '<button type="button" class="btn btn-sm btn-ghost" id="import-reset">Choose another file</button></div>' +
        '<div class="field"><label>Map your columns</label><div class="import-map">' + mapHtml + '</div>' +
        '<span class="hint">Anything you leave on “skip” is ignored. Statuses are matched loosely (To send, Sent, Replied, Follow-up, No reply, Bounced).</span></div>' +
        '<div class="field"><label>Preview</label><div class="preview-table table-wrap"><table class="data"><thead><tr>' + previewHead + '</tr></thead><tbody>' + previewBody + '</tbody></table></div></div>' +
        (fixedProject ? '' : '<label class="small muted row"><input type="checkbox" id="create-projects" checked /> Create projects that do not exist yet</label>');

      bodyEl.querySelectorAll('[data-map]').forEach((select) => {
        select.addEventListener('change', () => {
          mapping[select.dataset.map] = select.value;
          runBtn.disabled = !(mapping.org || mapping.email || mapping.subject);
          hintEl.textContent = runBtn.disabled ? 'Map at least an organization, email or subject column' : 'Ready to import ' + parsed.rows.length + ' rows';
        });
      });
      bodyEl.querySelector('#import-reset').addEventListener('click', () => openImportReset());
      runBtn.disabled = !(mapping.org || mapping.email || mapping.subject);
      hintEl.textContent = runBtn.disabled ? 'Map at least an organization, email or subject column' : 'Ready to import ' + parsed.rows.length + ' rows';
    }

    function openImportReset() {
      closeModal();
      importModal(projectId);
    }

    runBtn.addEventListener('click', () => {
      if (!parsed) return;
      const targetSelect = root.querySelector('#import-target');
      const targetId = !fixedProject && targetSelect ? targetSelect.value : fixedProject ? fixedProject.id : '__csv__';
      const createMissing = root.querySelector('#create-projects') ? root.querySelector('#create-projects').checked : true;
      const pick = (row, key) => (mapping[key] ? String(row[mapping[key]] || '').trim() : '');
      let added = 0;
      let created = 0;
      const touched = new Set();

      parsed.rows.forEach((row) => {
        const sentOn = U.normalizeDate(pick(row, 'sentOn'));
        const payload = {
          org: pick(row, 'org'),
          contact: pick(row, 'contact'),
          email: pick(row, 'email'),
          subject: pick(row, 'subject'),
          note: pick(row, 'note'),
          status: normalizeStatus(pick(row, 'status'), Boolean(sentOn)),
          sentOn,
          followUpOn: U.normalizeDate(pick(row, 'followUpOn')),
        };
        if (!payload.org && !payload.email && !payload.subject) return;

        let project = null;
        if (targetId !== '__csv__') {
          project = store.findProject(targetId);
        } else {
          const title = pick(row, 'project') || 'Imported mails';
          project = store.get().projects.find((p) => p.title.toLowerCase() === title.toLowerCase()) || null;
          if (!project) {
            if (!createMissing) return;
            project = store.addProject({ title, list: '', status: 'active', notes: '' });
            created += 1;
          }
        }
        if (!project) return;
        store.addEntry(project.id, payload);
        touched.add(project.id);
        added += 1;
      });

      closeModal();
      U.toast('success', 'Imported ' + added + ' ' + U.plural(added, 'mail') + (created ? ' · ' + created + ' new ' + U.plural(created, 'project') : ''));
      ui.selected.clear();
      if (fixedProject) render();
      else {
        const first = Array.from(touched)[0];
        if (first && touched.size === 1) location.hash = '#/project/' + first;
        else {
          location.hash = '#/outreach';
          render();
        }
      }
    });
  }

  /* ---------------------------------------------------------------- actions */

  const actions = {
    'new-project': () => projectModal(null),
    'edit-project': (el) => projectModal(store.findProject(el.dataset.project)),
    'duplicate-project': (el) => {
      const copy = store.duplicateProject(el.dataset.project);
      if (copy) {
        U.toast('success', 'Project duplicated');
        location.hash = '#/project/' + copy.id;
      }
    },
    'delete-project': async (el) => {
      const project = store.findProject(el.dataset.project);
      if (!project) return;
      const sure = await confirmDialog({
        title: 'Delete this project?',
        body: '“' + project.title + '” and its ' + project.entries.length + ' ' + U.plural(project.entries.length, 'mail') + ' will be removed from this browser.',
        confirmLabel: 'Delete project',
        danger: true,
      });
      if (!sure) return;
      store.deleteProject(project.id);
      U.toast('success', 'Project deleted');
      if (routeInfo().name === 'project') location.hash = '#/projects';
      else render();
    },
    'new-entry': (el) => entryModal(el.dataset.project, null),
    'open-entry': (el) => {
      const project = store.findProject(el.dataset.project);
      const entry = project && project.entries.find((e) => e.id === el.dataset.entry);
      if (project && entry) entryModal(project.id, entry);
    },
    'delete-entry': async (el) => {
      const project = store.findProject(el.dataset.project);
      const entry = project && project.entries.find((e) => e.id === el.dataset.entry);
      if (!project || !entry) return;
      const sure = await confirmDialog({
        title: 'Delete this mail?',
        body: '“' + (entry.subject || entry.org || 'This mail') + '” will be removed from the log.',
        confirmLabel: 'Delete mail',
        danger: true,
      });
      if (!sure) return;
      store.deleteEntry(project.id, entry.id);
      U.toast('success', 'Mail deleted');
      render();
    },
    'quick-status': (el) => {
      store.setEntryStatus(el.dataset.project, el.dataset.entry, el.dataset.status);
      U.toast('success', 'Status updated');
      render();
    },
    'import-csv': (el) => importModal(el.dataset.project || null),
    'export-csv': (el) => exportCsv(el.dataset.project ? store.findProject(el.dataset.project) : null),
    'export-all-csv': () => exportCsv(null),
    'download-template': downloadTemplate,
    'export-json': () => {
      U.download('outreach-backup-' + U.fileStamp() + '.json', store.exportJSON(), 'application/json');
      U.toast('success', 'Backup downloaded');
    },
    'load-demo': async () => {
      const sure = await confirmDialog({
        title: 'Replace with demo data?',
        body: 'Everything you have now will be replaced by three sample projects.',
        confirmLabel: 'Load demo',
        danger: true,
      });
      if (!sure) return;
      store.resetDemo();
      U.toast('success', 'Demo data loaded');
      location.hash = '#/overview';
      render();
    },
    'clear-all': async () => {
      const sure = await confirmDialog({
        title: 'Delete everything?',
        body: 'All projects, mails and notes in this browser will be deleted. Export a backup first if you are not sure.',
        confirmLabel: 'Delete everything',
        danger: true,
      });
      if (!sure) return;
      store.clearAll();
      U.toast('success', 'Workspace cleared');
      location.hash = '#/overview';
      render();
    },
    'add-list': () => {
      const input = document.getElementById('new-list-name');
      if (!input || !input.value.trim()) return;
      store.addList(input.value.trim());
      store.commit();
      input.value = '';
      U.toast('success', 'List added');
      render();
    },
    'remove-list': async (el) => {
      const name = el.dataset.list;
      const sure = await confirmDialog({
        title: 'Remove list?',
        body: '“' + name + '” will be removed from the list picker. Projects in it stay, they just lose the label.',
        confirmLabel: 'Remove list',
        danger: true,
      });
      if (!sure) return;
      store.removeList(name);
      store.get().projects.forEach((p) => {
        if (p.list === name) store.updateProject(p.id, { list: '' });
      });
      render();
    },
    'bulk-clear': () => {
      ui.selected.clear();
      render();
    },
    'clear-project-filters': () => {
      ui.projects = { q: '', list: 'all', status: 'all', sort: 'recent' };
      ui.search = '';
      render();
    },
    'open-nav': () => {
      document.getElementById('sidebar').classList.add('open');
      document.getElementById('scrim').classList.add('show');
    },
    'close-nav': () => {
      document.getElementById('sidebar').classList.remove('open');
      document.getElementById('scrim').classList.remove('show');
    },
  };

  function runAction(action, el) {
    const fn = actions[action];
    if (fn) {
      fn(el);
      return;
    }
    if (action === 'bulk-status') {
      const status = el.dataset.status;
      const keys = Array.from(ui.selected);
      keys.forEach((key) => {
        const parts = key.split(':');
        const project = store.findProject(parts[0]);
        if (!project || !project.entries.some((e) => e.id === parts[1])) return;
        store.setEntryStatus(parts[0], parts[1], status);
      });
      ui.selected.clear();
      U.toast('success', 'Updated ' + keys.length + ' ' + U.plural(keys.length, 'mail'));
      render();
    }
  }

  /* ------------------------------------------------------------- event wiring */

  document.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (el && el.tagName !== 'INPUT' && el.tagName !== 'SELECT' && el.tagName !== 'TEXTAREA') {
      const action = el.dataset.action;
      if (actions[action] || action === 'bulk-status') {
        event.preventDefault();
        runAction(action, el);
        return;
      }
    }
    const listLink = event.target.closest('[data-nav-list]');
    if (listLink) {
      ui.projects.list = listLink.dataset.navList;
      ui.projects.q = '';
      ui.search = '';
      render();
    }
    const detailStatus = event.target.closest('[data-action="detail-status"]');
    if (detailStatus) {
      ui.detail.status = detailStatus.dataset.status;
      render();
    }
  });

  document.addEventListener('change', (event) => {
    const el = event.target;
    const action = el.dataset ? el.dataset.action : null;
    if (!action) return;
    if (action === 'entry-status') {
      store.setEntryStatus(el.dataset.project, el.dataset.entry, el.value);
      U.toast('success', 'Status updated');
      render();
    } else if (action === 'project-status') {
      store.updateProject(el.dataset.project, { status: el.value });
      U.toast('success', 'Project status updated');
      render();
    } else if (action === 'project-list') {
      store.updateProject(el.dataset.project, { list: el.value });
      U.toast('success', 'List updated');
      render();
    } else if (action === 'projects-list') {
      ui.projects.list = el.value;
      render();
    } else if (action === 'projects-status') {
      ui.projects.status = el.value;
      render();
    } else if (action === 'projects-sort') {
      ui.projects.sort = el.value;
      render();
    } else if (action === 'outreach-project') {
      ui.outreach.project = el.value;
      ui.selected.clear();
      render();
    } else if (action === 'outreach-list') {
      ui.outreach.list = el.value;
      render();
    } else if (action === 'outreach-status') {
      ui.outreach.status = el.value;
      ui.selected.clear();
      render();
    } else if (action === 'outreach-sort') {
      ui.outreach.sort = el.value;
      render();
    } else if (action === 'detail-sort') {
      ui.detail.sort = el.value;
      render();
    } else if (action === 'bulk-all') {
      if (el.checked) {
        document.querySelectorAll('[data-action="select-row"]').forEach((box) => {
          ui.selected.add(box.dataset.key);
        });
      } else {
        ui.selected.clear();
      }
      render();
    } else if (action === 'select-row') {
      if (el.checked) ui.selected.add(el.dataset.key);
      else ui.selected.delete(el.dataset.key);
      render();
    } else if (action === 'import-json') {
      const file = el.files && el.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          store.importJSON(String(reader.result || ''));
          U.toast('success', 'Backup restored');
          location.hash = '#/overview';
          render();
        } catch (e) {
          U.toast('error', 'That file is not a valid backup');
        }
      };
      reader.readAsText(file);
      el.value = '';
    }
  });

  const saveNotes = (projectId, value) => {
    store.updateProject(projectId, { notes: value });
    const status = document.getElementById('notes-status');
    if (status) {
      status.innerHTML = icon('check', 12) + ' Saved just now';
      status.style.color = 'var(--emerald-fg)';
      setTimeout(() => {
        if (status) {
          status.innerHTML = icon('check', 12) + ' Saved in this browser';
          status.style.color = '';
        }
      }, 1800);
    }
  };

  const debouncedNotes = U.debounce(saveNotes, 500);

  document.addEventListener('input', (event) => {
    const el = event.target;
    const action = el.dataset ? el.dataset.action : null;
    if (!action) return;
    if (action === 'global-search') {
      ui.search = el.value;
      if (routeInfo().name !== 'projects' && routeInfo().name !== 'outreach') location.hash = '#/outreach';
      else render();
    } else if (action === 'projects-search') {
      ui.projects.q = el.value;
      ui.search = el.value;
      render();
    } else if (action === 'outreach-search') {
      ui.outreach.q = el.value;
      ui.search = el.value;
      render();
    } else if (action === 'detail-search') {
      ui.detail.q = el.value;
      render();
    } else if (action === 'notes-input') {
      debouncedNotes(el.dataset.project, el.value);
    }
  });

  document.getElementById('theme-toggle').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(store.THEME_KEY, next);
    } catch (e) {
      /* ignore */
    }
  });

  const globalSearch = document.getElementById('global-search');
  globalSearch.setAttribute('data-action', 'global-search');
  globalSearch.setAttribute('data-focus-key', 'global-search');

  window.addEventListener('hashchange', () => {
    ui.selected.clear();
    window.scrollTo({ top: 0 });
    render();
  });

  /* ------------------------------------------------------------------- boot */

  function boot() {
    let theme = 'light';
    try {
      theme = localStorage.getItem(store.THEME_KEY) || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    } catch (e) {
      theme = 'light';
    }
    document.documentElement.dataset.theme = theme;
    store.load();
    if (!location.hash) location.replace('#/overview');
    render();
  }

  OT.app = { render, ui };
  boot();
})();
