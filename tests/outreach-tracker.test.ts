// @vitest-environment happy-dom
import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'

/**
 * The outreach tracker in `docs/` is a dependency-free static app (it is served
 * by GitHub Pages, so it cannot import from `src/`). This test loads the real
 * `docs/index.html` plus its four scripts into happy-dom and drives the same
 * flows a user would: seed -> project -> mail -> CSV import -> persistence.
 */

const root = (p: string) => fileURLToPath(new URL('../docs/' + p, import.meta.url))
const html = readFileSync(root('index.html'), 'utf8')
const body = html
  .replace(/^[\s\S]*?<body[^>]*>/, '')
  .replace(/<script[\s\S]*?<\/script>/g, '')
  .replace(/<\/body>[\s\S]*$/, '')

type Tracker = {
  store: any
  csv: any
  util: any
  app: { render: () => void; ui: Record<string, any> }
}

let tracker: Tracker
const doc = () => window.document
const view = () => doc().getElementById('view') as HTMLElement
const fire = (el: Element, type: string) =>
  el.dispatchEvent(new window.Event(type, { bubbles: true, cancelable: true }))
const go = (hash: string) => {
  window.location.hash = hash
  window.dispatchEvent(new window.Event('hashchange'))
}

async function wait(ms = 40): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms))
}

beforeAll(() => {
  localStorage.clear()
  doc().documentElement.dataset.theme = 'light'
  doc().body.innerHTML = body
  for (const file of ['util', 'csv', 'store', 'app']) {
    // eslint-disable-next-line no-new-func
    new Function(readFileSync(root('js/' + file + '.js'), 'utf8'))()
  }
  tracker = (window as unknown as { OT: Tracker }).OT
})

describe('outreach tracker (docs/)', () => {
  it('boots with a demo workspace and paints the overview', () => {
    go('#/overview')
    expect(tracker.store.get().projects).toHaveLength(3)
    expect(view().textContent).toContain('Needs attention')
    expect(view().textContent).toContain('Freelance web design')
    expect(doc().querySelectorAll('#sidebar-projects .side-project')).toHaveLength(3)
  })

  it('counts mails sent once (no double counting of the sent status)', () => {
    const project = tracker.store.get().projects[0]
    const stats = tracker.store.projectStats(project)
    const notPending = project.entries.filter((e: any) => e.status !== 'pending').length
    expect(stats.total).toBe(project.entries.length)
    expect(stats.sent).toBe(notPending)
    expect(stats.sent + stats.pending).toBe(stats.total)

    const all = tracker.store.get().projects.flatMap((p: any) => p.entries)
    const global = tracker.store.globalStats()
    expect(global.sent).toBe(all.filter((e: any) => e.status !== 'pending').length)
    expect(global.pending).toBe(all.filter((e: any) => e.status === 'pending').length)
  })

  it('lists projects as cards and opens a project detail page', () => {
    go('#/projects')
    expect(doc().querySelectorAll('.project-card')).toHaveLength(3)

    const project = tracker.store.get().projects[0]
    go('#/project/' + project.id)
    expect(view().querySelector('.hero-banner')).not.toBeNull()
    expect(view().textContent).toContain('Brain Station 23')
    expect(view().querySelector('textarea[data-action="notes-input"]')).not.toBeNull()
  })

  it('changes a mail status inline and stores it', () => {
    const project = tracker.store.get().projects[0]
    go('#/project/' + project.id)
    const select = view().querySelector('select[data-action="entry-status"]') as HTMLSelectElement
    const entryId = select.dataset.entry as string
    select.value = 'replied'
    fire(select, 'change')
    const saved = tracker.store.findProject(project.id).entries.find((e: any) => e.id === entryId)
    expect(saved.status).toBe('replied')
  })

  it('creates a project from the modal, normalising its link', () => {
    go('#/projects')
    ;(doc().querySelector('.topbar [data-action="new-project"]') as HTMLElement).click()
    const form = doc().getElementById('project-form') as HTMLFormElement
    ;(form.querySelector('#p-title') as HTMLInputElement).value = 'Smoke test project'
    ;(form.querySelector('#p-link') as HTMLInputElement).value = 'acme.com/portfolio'
    ;(form.querySelector('#p-list') as HTMLInputElement).value = 'Testing'
    ;(form.querySelector('#p-notes') as HTMLTextAreaElement).value = 'personal note'
    fire(form, 'submit')

    const created = tracker.store.get().projects.find((p: any) => p.title === 'Smoke test project')
    expect(created).toBeTruthy()
    expect(created.link).toBe('https://acme.com/portfolio')
    expect(created.notes).toBe('personal note')
    expect(tracker.store.get().lists).toContain('Testing')
    expect(window.location.hash).toBe('#/project/' + created.id)
  })

  it('logs a mail and fills the sent date automatically', () => {
    const project = tracker.store.get().projects.find((p: any) => p.title === 'Smoke test project')
    go('#/project/' + project.id)
    ;(view().querySelector('[data-action="new-entry"]') as HTMLElement).click()
    const form = doc().getElementById('entry-form') as HTMLFormElement
    ;(form.querySelector('#e-org') as HTMLInputElement).value = 'Omega Corp'
    ;(form.querySelector('#e-email') as HTMLInputElement).value = 'hello@omega.com'
    ;(form.querySelector('#e-subject') as HTMLInputElement).value = 'Intro mail'
    ;(form.querySelector('#e-status') as HTMLSelectElement).value = 'sent'
    fire(form, 'submit')

    const entry = tracker.store.findProject(project.id).entries.find((e: any) => e.org === 'Omega Corp')
    expect(entry).toBeTruthy()
    expect(entry.sentOn).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('imports a CSV through column mapping, creating the project it names', async () => {
    go('#/outreach')
    ;(view().querySelector('[data-action="import-csv"]') as HTMLElement).click()

    const csvText =
      'Project,Company,Email,Subject,Status,Date,Follow-up,Notes\n' +
      'CSV project,Acme Ltd,hi@acme.com,"Intro, quick read",Sent,2026-01-05,2026-01-09,note one\n' +
      'CSV project,Beta Studio,beta@beta.com,Follow up,To send,,,\n'

    const fileInput = doc().getElementById('csv-file') as HTMLInputElement
    const file = new window.File([csvText], 'mails.csv', { type: 'text/csv' })
    Object.defineProperty(fileInput, 'files', { value: [file] })
    fire(fileInput, 'change')
    await wait(400)

    const mapping = Array.from(doc().querySelectorAll('[data-map]')).map((select) => {
      const chosen = Array.from((select as HTMLSelectElement).options).find((o) => o.hasAttribute('selected'))
      return (select as HTMLElement).dataset.map + '=' + (chosen ? chosen.value : '')
    })
    expect(mapping).toContain('project=Project')
    expect(mapping).toContain('org=Company')
    expect(mapping).toContain('sentOn=Date')

    const run = doc().getElementById('import-run') as HTMLButtonElement
    expect(run.disabled).toBe(false)
    run.click()

    const imported = tracker.store.get().projects.find((p: any) => p.title === 'CSV project')
    expect(imported).toBeTruthy()
    expect(imported.entries).toHaveLength(2)
    expect(imported.entries.map((e: any) => e.status).sort()).toEqual(['pending', 'sent'])
    expect(imported.entries.some((e: any) => e.note === 'note one')).toBe(true)
  })

  it('filters the combined mail table and persists to localStorage', () => {
    go('#/outreach')
    const status = view().querySelector('select[data-action="outreach-status"]') as HTMLSelectElement
    status.value = 'pending'
    fire(status, 'change')
    expect(view().textContent).toContain('shown')

    tracker.store.commit()
    const raw = localStorage.getItem('outreach-tracker.state.v1')
    expect(raw).toBeTruthy()
    expect(JSON.parse(String(raw)).projects.length).toBe(tracker.store.get().projects.length)
  })

  it('round-trips a JSON backup', () => {
    const json = tracker.store.exportJSON()
    const before = tracker.store.globalStats().total
    tracker.store.clearAll()
    expect(tracker.store.get().projects).toHaveLength(0)
    tracker.store.importJSON(json)
    expect(tracker.store.globalStats().total).toBe(before)
  })
})
