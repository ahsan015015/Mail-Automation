/* Data layer: localStorage persistence, CRUD, stats and demo seed. */
(function () {
  const OT = (window.OT = window.OT || {});
  const U = OT.util;
  const STORAGE_KEY = 'outreach-tracker.state.v1';
  const THEME_KEY = 'outreach-tracker.theme';

  const ENTRY_STATUSES = [
    { id: 'pending', label: 'To send', tone: 'amber', hint: 'Not mailed yet' },
    { id: 'sent', label: 'Sent', tone: 'indigo', hint: 'Waiting for a reply' },
    { id: 'replied', label: 'Replied', tone: 'emerald', hint: 'They answered' },
    { id: 'followup', label: 'Follow-up', tone: 'violet', hint: 'Follow-up needed' },
    { id: 'closed', label: 'No reply', tone: 'slate', hint: 'Closed without answer' },
    { id: 'bounced', label: 'Bounced', tone: 'rose', hint: 'Invalid address / error' },
  ];

  const PROJECT_STATUSES = [
    { id: 'active', label: 'Active', tone: 'emerald' },
    { id: 'paused', label: 'Paused', tone: 'amber' },
    { id: 'done', label: 'Done', tone: 'slate' },
  ];

  const DEFAULT_LISTS = ['Freelance', 'Agency', 'Personal', 'Internship'];

  const entryStatusMap = {};
  ENTRY_STATUSES.forEach((s) => (entryStatusMap[s.id] = s));
  const projectStatusMap = {};
  PROJECT_STATUSES.forEach((s) => (projectStatusMap[s.id] = s));

  let state = null;
  let storageOk = true;
  const listeners = [];

  function isoOffset(days) {
    const d = new Date(U.todayISO() + 'T00:00:00');
    d.setDate(d.getDate() + days);
    return U.isoDate(d);
  }

  function emptyState() {
    return {
      version: 1,
      createdAt: new Date().toISOString(),
      lists: DEFAULT_LISTS.slice(),
      projects: [],
    };
  }

  function makeEntry(input) {
    const now = new Date().toISOString();
    return {
      id: U.uid('e'),
      org: String(input.org || '').trim(),
      contact: String(input.contact || '').trim(),
      email: String(input.email || '').trim(),
      subject: String(input.subject || '').trim(),
      note: String(input.note || '').trim(),
      status: entryStatusMap[input.status] ? input.status : 'pending',
      sentOn: U.normalizeDate(input.sentOn),
      followUpOn: U.normalizeDate(input.followUpOn),
      createdAt: now,
      updatedAt: now,
    };
  }

  function makeProject(input) {
    const now = new Date().toISOString();
    return {
      id: U.uid('p'),
      title: String(input.title || 'Untitled project').trim() || 'Untitled project',
      image: String(input.image || '').trim(),
      link: U.safeUrl(input.link) || String(input.link || '').trim(),
      list: String(input.list || '').trim(),
      status: projectStatusMap[input.status] ? input.status : 'active',
      tags: Array.isArray(input.tags) ? input.tags.slice(0, 8) : U.splitTags(input.tags),
      notes: String(input.notes || ''),
      createdAt: now,
      updatedAt: now,
      entries: [],
    };
  }

  /* ---------------------------------------------------------------- demo seed */

  function demoProject(spec) {
    const project = makeProject({
      title: spec.title,
      image: '',
      link: spec.link,
      list: spec.list,
      status: spec.status || 'active',
      tags: spec.tags,
      notes: spec.notes,
    });
    project.createdAt = new Date(isoOffset(spec.createdOffset || -30) + 'T09:00:00').toISOString();
    project.updatedAt = new Date(isoOffset(-1) + 'T09:00:00').toISOString();
    project.entries = spec.entries.map((raw) => {
      const entry = makeEntry(raw);
      entry.sentOn = raw.sentOnOffset != null ? isoOffset(raw.sentOnOffset) : U.normalizeDate(raw.sentOn);
      entry.followUpOn =
        raw.followUpOffset != null ? isoOffset(raw.followUpOffset) : U.normalizeDate(raw.followUpOn);
      return entry;
    });
    return project;
  }

  function demoState() {
    const next = emptyState();
    next.projects = [
      demoProject({
        title: 'Freelance web design — Dhaka agencies',
        link: 'https://example.com/freelance-pitch',
        list: 'Freelance',
        tags: ['web design', 'dhaka', 'cold mail'],
        createdOffset: -28,
        notes:
          'Target: 20 agencies this month. Pitch the 3-page site package (BDT 25k). Always attach the 2 case studies and keep the mail under 120 words.\n\nBest time to send: Sunday–Wednesday, 10am. Follow up after 4 days, second follow-up after 8 days.',
        entries: [
          { org: 'Brain Station 23', contact: 'Farhan Ahmed', email: 'hr@brainstation-23.com', subject: 'Short intro — landing page design for your product team', status: 'replied', sentOnOffset: -21, followUpOffset: -14, note: 'Asked for a portfolio PDF. Sent the Behance link. Call scheduled next week.' },
          { org: 'Therap BD', contact: 'Nusrat Jahan', email: 'careers@therapbd.com', subject: 'Freelance UI help for Therap (2 week sprint)', status: 'sent', sentOnOffset: -9, followUpOffset: -3, note: 'No answer yet — send the follow-up with the pricing table.' },
          { org: 'ShopUp', contact: 'Rifat Karim', email: 'rifat@shopup.com.bd', subject: 'Landing page redesign — quick idea for ShopUp', status: 'followup', sentOnOffset: -12, followUpOffset: 1, note: 'He replied on Messenger, wants to see a Figma mock first.' },
          { org: 'Pathao', contact: 'Design team', email: 'design@pathao.com', subject: 'Portfolio + availability for March', status: 'sent', sentOnOffset: -5, followUpOffset: 2, note: '' },
          { org: 'Chaldal', contact: 'Sadia Rahman', email: 'hello@chaldal.com', subject: 'Website speed audit — 3 quick wins', status: 'pending', sentOnOffset: null, followUpOffset: null, note: 'Draft is ready in Gmail. Attach the Lighthouse screenshot before sending.' },
          { org: 'Grameenphone', contact: '', email: 'partners@grameenphone.com', subject: 'Vendor form + portfolio submission', status: 'bounced', sentOnOffset: -16, followUpOffset: null, note: 'Mail bounced. Need the correct partner inbox from LinkedIn.' },
        ],
      }),
      demoProject({
        title: 'Portfolio revamp 2026',
        link: 'https://example.com',
        list: 'Personal',
        status: 'active',
        createdOffset: -40,
        tags: ['portfolio', 'branding'],
        notes:
          'Goal: one page per case study, 3 total. Collect testimonials from Brain Station and ShopUp.\n\nDesign direction: warm off-white, big type, no stock photos.',
        entries: [
          { org: 'Nusrat (photographer)', contact: 'Nusrat Jahan', email: 'nusrat.photo@gmail.com', subject: 'Shoot for the portfolio hero image', status: 'replied', sentOnOffset: -11, followUpOffset: null, note: 'Shoot booked for Sunday 4pm, BDT 4,000.' },
          { org: 'Former client — ShopUp', contact: 'Rifat Karim', email: 'rifat@shopup.com.bd', subject: 'Testimonial for the case study page', status: 'sent', sentOnOffset: -3, followUpOffset: 3, note: '' },
          { org: 'Font foundry', contact: '', email: 'licensing@example-type.com', subject: 'Web licence price for a single domain', status: 'pending', sentOnOffset: null, followUpOffset: null, note: 'Ask about the student discount too.' },
        ],
      }),
      demoProject({
        title: 'SaaS landing page — investor intro',
        link: 'https://example.com/saas',
        list: 'Agency',
        status: 'paused',
        createdOffset: -18,
        tags: ['saas', 'pitch'],
        notes:
      'Paused until the new deck is ready. Reuse the same intro mail but swap the metrics slide.\n\nKeep a separate sheet of who opened the mail.',
        entries: [
          { org: 'Startup Bangladesh', contact: 'Investment desk', email: 'info@startupbangladesh.gov.bd', subject: 'Intro: analytics dashboard for SME retailers', status: 'closed', sentOnOffset: -17, followUpOffset: -10, note: 'Standard rejection, asked to reapply next cycle.' },
          { org: 'Anchorless Bangladesh', contact: 'Tahmid Hasan', email: 'tahmid@anchorlessbd.com', subject: 'Quick intro + deck (2 min read)', status: 'replied', sentOnOffset: -14, followUpOffset: null, note: 'Positive. Wants a demo after the 15th.' },
          { org: 'BD Angel Network', contact: '', email: 'hello@bdangelnetwork.com', subject: 'Pitch deck — pre-seed, analytics for retail', status: 'followup', sentOnOffset: -8, followUpOffset: -1, note: 'Follow-up is overdue — resend with the one-pager attached.' },
        ],
      }),
    ];
    return next;
  }

  /* ------------------------------------------------------------------ storage */

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function sanitize(raw) {
    const base = emptyState();
    if (!raw || typeof raw !== 'object') return base;
    if (Array.isArray(raw.lists)) {
      base.lists = raw.lists.map((l) => String(l || '').trim()).filter(Boolean).slice(0, 40);
    }
    if (Array.isArray(raw.projects)) {
      base.projects = raw.projects.map((p) => {
        const project = makeProject(p);
        project.id = p.id || project.id;
        project.entries = (Array.isArray(p.entries) ? p.entries : []).map((e) => {
          const entry = makeEntry(e);
          entry.id = e.id || entry.id;
          return entry;
        });
        return project;
      });
    }
    return base;
  }

  function readStorage() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function persist() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      storageOk = true;
    } catch (e) {
      storageOk = false;
      U.toast('error', 'Could not save to this browser storage (quota full?). Export a backup.');
    }
  }

  function notify() {
    listeners.forEach((fn) => {
      try {
        fn();
      } catch (e) {
        /* a broken listener should never break a save */
      }
    });
  }

  function commit() {
    persist();
    notify();
  }

  function load() {
    const stored = readStorage();
    state = stored ? sanitize(stored) : demoState();
    if (!stored) persist();
    return state;
  }

  function subscribe(fn) {
    listeners.push(fn);
    return () => {
      const index = listeners.indexOf(fn);
      if (index >= 0) listeners.splice(index, 1);
    };
  }

  function get() {
    if (!state) load();
    return state;
  }

  /* ---------------------------------------------------------------- mutations */

  function touch(project) {
    project.updatedAt = new Date().toISOString();
  }

  function addProject(input) {
    const project = makeProject(input);
    get().projects.unshift(project);
    addList(project.list);
    commit();
    return project;
  }

  function updateProject(id, patch) {
    const project = findProject(id);
    if (!project) return null;
    if (patch.title != null) project.title = String(patch.title).trim() || project.title;
    if (patch.image != null) project.image = String(patch.image).trim();
    if (patch.link != null) project.link = String(patch.link).trim();
    if (patch.list != null) {
      project.list = String(patch.list).trim();
      addList(project.list);
    }
    if (patch.status != null && projectStatusMap[patch.status]) project.status = patch.status;
    if (patch.tags != null) project.tags = Array.isArray(patch.tags) ? patch.tags.slice(0, 8) : U.splitTags(patch.tags);
    if (patch.notes != null) project.notes = String(patch.notes);
    touch(project);
    commit();
    return project;
  }

  function deleteProject(id) {
    const list = get().projects;
    const index = list.findIndex((p) => p.id === id);
    if (index < 0) return false;
    list.splice(index, 1);
    commit();
    return true;
  }

  function duplicateProject(id) {
    const source = findProject(id);
    if (!source) return null;
    const copy = makeProject({
      title: source.title + ' (copy)',
      image: source.image,
      link: source.link,
      list: source.list,
      status: source.status,
      tags: source.tags,
      notes: source.notes,
    });
    copy.entries = source.entries.map((entry) =>
      makeEntry({
        org: entry.org,
        contact: entry.contact,
        email: entry.email,
        subject: entry.subject,
        note: entry.note,
        status: entry.status,
        sentOn: entry.sentOn,
        followUpOn: entry.followUpOn,
      }),
    );
    get().projects.unshift(copy);
    commit();
    return copy;
  }

  function findProject(id) {
    return get().projects.find((p) => p.id === id) || null;
  }

  function addEntry(projectId, input) {
    const project = findProject(projectId);
    if (!project) return null;
    const entry = makeEntry(input);
    project.entries.unshift(entry);
    touch(project);
    commit();
    return entry;
  }

  function updateEntry(projectId, entryId, patch) {
    const project = findProject(projectId);
    if (!project) return null;
    const entry = project.entries.find((e) => e.id === entryId);
    if (!entry) return null;
    ['org', 'contact', 'email', 'subject', 'note'].forEach((key) => {
      if (patch[key] != null) entry[key] = String(patch[key]).trim();
    });
    if (patch.status != null && entryStatusMap[patch.status]) entry.status = patch.status;
    if (patch.sentOn != null) entry.sentOn = U.normalizeDate(patch.sentOn);
    if (patch.followUpOn != null) entry.followUpOn = U.normalizeDate(patch.followUpOn);
    entry.updatedAt = new Date().toISOString();
    touch(project);
    commit();
    return entry;
  }

  function deleteEntry(projectId, entryId) {
    const project = findProject(projectId);
    if (!project) return false;
    const index = project.entries.findIndex((e) => e.id === entryId);
    if (index < 0) return false;
    project.entries.splice(index, 1);
    touch(project);
    commit();
    return true;
  }

  function setEntryStatus(projectId, entryId, status) {
    const entry = updateEntry(projectId, entryId, { status });
    if (entry && status !== 'pending' && !entry.sentOn) {
      updateEntry(projectId, entryId, { sentOn: U.todayISO() });
    }
    return entry;
  }

  function addList(name) {
    const clean = String(name || '').trim();
    if (!clean) return;
    const lists = get().lists;
    if (!lists.some((l) => l.toLowerCase() === clean.toLowerCase())) {
      lists.push(clean);
      lists.sort((a, b) => a.localeCompare(b));
    }
  }

  function removeList(name) {
    const data = get();
    data.lists = data.lists.filter((l) => l !== name);
    commit();
  }

  function renameList(from, to) {
    const clean = String(to || '').trim();
    if (!clean) return;
    const data = get();
    data.lists = data.lists.map((l) => (l === from ? clean : l));
    data.projects.forEach((p) => {
      if (p.list === from) p.list = clean;
    });
    data.lists = Array.from(new Set(data.lists)).sort((a, b) => a.localeCompare(b));
    commit();
  }

  /* --------------------------------------------------------------- statistics */

  function entryStats(entries) {
    // `sent` means "it left the outbox", so status === 'sent' must not be
    // counted twice (once per status bucket, once as a sent mail).
    const buckets = { pending: 0, replied: 0, followup: 0, closed: 0, bounced: 0, sentOnly: 0 };
    let due = 0;
    let overdue = 0;
    entries.forEach((entry) => {
      if (entry.status === 'sent') buckets.sentOnly += 1;
      else if (buckets[entry.status] != null) buckets[entry.status] += 1;
      const days = entry.followUpOn ? U.daysFromToday(entry.followUpOn) : NaN;
      const open = entry.status === 'sent' || entry.status === 'followup';
      if (open && !isNaN(days)) {
        if (days < 0) overdue += 1;
        if (days <= 0) due += 1;
      }
    });
    const out = {
      total: entries.length,
      pending: buckets.pending,
      sent: entries.length - buckets.pending,
      sentStatus: buckets.sentOnly,
      replied: buckets.replied,
      followup: buckets.followup,
      closed: buckets.closed,
      bounced: buckets.bounced,
      due,
      overdue,
    };
    out.awaiting = out.sent - out.replied - out.closed - out.bounced;
    if (out.awaiting < 0) out.awaiting = 0;
    out.replyRate = out.sent ? Math.round((out.replied / out.sent) * 100) : 0;
    return out;
  }

  function projectStats(project) {
    return entryStats(project.entries || []);
  }

  function globalStats() {
    const data = get();
    const all = [];
    data.projects.forEach((project) => {
      project.entries.forEach((entry) => all.push({ project, entry }));
    });
    const stats = entryStats(all.map((row) => row.entry));
    stats.projects = data.projects.length;
    stats.closeRate = stats.sent ? Math.round(((stats.replied + stats.closed + stats.bounced) / stats.sent) * 100) : 0;
    return stats;
  }

  /* ------------------------------------------------------- backup / restore */

  function exportJSON() {
    return JSON.stringify(get(), null, 2);
  }

  function importJSON(text) {
    const parsed = JSON.parse(text);
    const next = sanitize(parsed);
    if (!next.projects.length && !(parsed.projects || []).length) {
      throw new Error('That file has no projects array.');
    }
    state = next;
    commit();
    return state;
  }

  function replaceAll(next) {
    state = sanitize(next);
    commit();
    return state;
  }

  function resetDemo() {
    state = demoState();
    commit();
    return state;
  }

  function clearAll() {
    state = emptyState();
    commit();
    return state;
  }

  OT.store = {
    STORAGE_KEY,
    THEME_KEY,
    ENTRY_STATUSES,
    PROJECT_STATUSES,
    entryStatusMap,
    projectStatusMap,
    load,
    get,
    subscribe,
    commit,
    addProject,
    updateProject,
    deleteProject,
    duplicateProject,
    findProject,
    addEntry,
    updateEntry,
    deleteEntry,
    setEntryStatus,
    addList,
    removeList,
    renameList,
    entryStats,
    projectStats,
    globalStats,
    exportJSON,
    importJSON,
    replaceAll,
    resetDemo,
    clearAll,
    isStorageOk: () => storageOk,
    makeEntry,
    makeProject,
    clone,
    isoOffset,
  };
})();
