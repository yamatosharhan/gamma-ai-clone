import { Project, UserProfile, AiSettings } from './model'
import { generateOffline, cardsFromOutline } from './generator'

const K = { projects: 'gamclone.projects.v1', user: 'gamclone.user.v1', settings: 'gamclone.settings.v1' }

function read<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : fallback } catch { return fallback }
}
function write(key: string, val: unknown) { try { localStorage.setItem(key, JSON.stringify(val)) } catch { /* quota */ } }

export const loadProjects = (): Project[] => read<Project[]>(K.projects, [])
export const saveProjects = (p: Project[]) => write(K.projects, p)
export const loadUser = (): UserProfile => {
  const u = read<UserProfile>(K.user, { name: 'زائر', email: '' })
  return { name: u.name || 'زائر', email: u.email || '' }
}
export const saveUser = (u: UserProfile) => write(K.user, u)
export const loadSettings = (): AiSettings => {
  const dflt: AiSettings = { baseUrl: 'https://openrouter.ai/api/v1', apiKey: '', model: 'deepseek/deepseek-chat-v3-0324:free', providerId: 'openrouter' }
  const stored = read<Partial<AiSettings>>(K.settings, {})
  return { ...dflt, ...stored, providerId: stored.providerId ?? (stored.baseUrl ? 'custom' : dflt.providerId) }
}
export const saveSettings = (s: AiSettings) => write(K.settings, s)

export function seedIfEmpty(): Project[] {
  const existing = loadProjects()
  if (existing.length) return existing
  const demo: Project = {
    id: 'demo-' + Date.now(),
    title: 'عرض توضيحي: إطلاق منتج جديد',
    prompt: 'عرض إطلاق منتج جديد لشركة ناشئة',
    format: 'presentation',
    themeId: 'midnight',
    cards: generateOffline('عرض إطلاق منتج جديد لشركة ناشئة في مجال التقنية', 7),
    createdAt: Date.now(), updatedAt: Date.now(),
  }
  const seeded = [demo]
  saveProjects(seeded)
  return seeded
}

export function outlineToProjectCards(prompt: string, titles: { title: string; type: any }[]): ReturnType<typeof cardsFromOutline> {
  return cardsFromOutline(titles.map(t => ({ title: t.title, type: t.type, brief: '' })), prompt)
}

// ── Share link: encode project into URL hash (demo, no server) ──
export function encodeShare(p: Project): string {
  const json = JSON.stringify({ t: p.title, f: p.format, th: p.themeId, c: p.cards })
  return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
export function decodeShare(code: string): Project | null {
  try {
    const b64 = code.replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(escape(atob(b64)))
    const o = JSON.parse(json)
    return { id: 'shared', title: o.t, prompt: '', format: o.f ?? 'presentation', themeId: o.th ?? 'midnight', cards: o.c ?? [], createdAt: Date.now(), updatedAt: Date.now() }
  } catch { return null }
}

// ── Markdown export ──
export function projectToMarkdown(p: Project): string {
  const lines: string[] = [`# ${p.title}`, '', `> ${p.prompt}`, '']
  p.cards.forEach((c, i) => {
    lines.push(`## ${i + 1}. ${c.title}`)
    if (c.subtitle) lines.push(`_${c.subtitle}_`, '')
    if (c.notes) lines.push('', '### ملاحظات المتحدث', c.notes, '')
    if (c.quote) lines.push(`> ${c.quote} — ${c.quoteAuthor ?? ''}`, '')
    c.body.forEach(b => lines.push(`- ${b}`))
    if (c.stats) c.stats.forEach(s => lines.push(`- **${s.value}** ${s.label}`))
    if (c.chart) { lines.push('', '| | |', '|---|---|'); c.chart.forEach(x => lines.push(`| ${x.label} | ${x.value} |`)) }
    if (c.tableHead && c.tableRows) {
      lines.push('', `| ${c.tableHead.join(' | ')} |`, `| ${c.tableHead.map(() => '---').join(' | ')} |`)
      c.tableRows.forEach(r => lines.push(`| ${r.join(' | ')} |`))
    }
    lines.push('')
  })
  return lines.join('\n')
}

export function downloadText(filename: string, text: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([text], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
