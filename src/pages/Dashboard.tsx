import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Search, Plus, Trash2, Copy, Presentation, FolderOpen, FileText,
  Globe, Plug, Clock3, Layers, Sparkles, Settings as SettingsIcon,
} from 'lucide-react'
import type { AppCtl } from '../App'
import { go, setDraft } from '../lib/router'
import { themeById, ProjectFormat } from '../lib/model'
import { projectToMarkdown, downloadText } from '../lib/store'

const FORMAT_LABEL: Record<ProjectFormat, string> = {
  presentation: 'عرض تقديمي', document: 'مستند', website: 'صفحة ويب', social: 'منشور اجتماعي',
}

const EXAMPLES = [
  'عرض إطلاق منتج جديد لشركة ناشئة في التقنية الصحية',
  'درس تعليمي مبسط حول أساسيات البرمجة للطلاب',
  'تقرير تحليلي عن اتجاهات سوق الذكاء الاصطناعي 2026',
  'فوائد القراءة اليومية للطلاب في 5 شرائح',
]

export default function Dashboard({ ctl }: { ctl: AppCtl }) {
  const [q, setQ] = useState('')
  const [formatFilter, setFormatFilter] = useState<'all' | ProjectFormat>('all')
  const searchRef = useRef<HTMLInputElement>(null)
  const projects = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return ctl.projects
      .filter(p => formatFilter === 'all' || p.format === formatFilter)
      .filter(p => !needle || p.title.toLowerCase().includes(needle) || p.prompt.toLowerCase().includes(needle))
      .slice()
      .sort((a, b) => b.updatedAt - a.updatedAt)
  }, [ctl.projects, q, formatFilter])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const totalCards = ctl.projects.reduce((n, p) => n + p.cards.length, 0)
  const today = new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })

  const useExample = (prompt: string) => {
    setDraft({ prompt, numCards: 6, format: 'presentation', themeId: 'midnight' })
    go('#/create')
  }

  return (
    <main className="container" style={{ paddingTop: '1.4rem' }}>
      <div className="row">
        <div>
          <h1 className="dash-title" style={{ marginTop: 0 }}>مساحة عمل {ctl.user.name}</h1>
          <p className="muted" style={{ margin: 0 }}>{today} — صندوق البرومبت جاهز متى أردت.</p>
        </div>
        <span className="spacer" />
        <button className="btn primary" onClick={() => go('#/create')}><Plus size={16} /> جديد من البرومبت</button>
        <button className="btn" onClick={() => go('#/templates')}><LayoutIcon /> تصفح القوالب</button>
      </div>

      <div className="stat-row">
        <div className="stat-card"><b>{ctl.projects.length}</b><span>مستنداتك</span></div>
        <div className="stat-card"><b>{totalCards}</b><span>بطاقة مولّدة</span></div>
        <div className="stat-card"><b>∞</b><span>بلا حدود استخدام</span></div>
        <div className="stat-card"><b>مجاني</b><span>بلا خطط أو أرصدة أو دفع</span></div>
      </div>

      <div className="row">
        <div className="search-box">
          <Search size={16} className="muted" />
          <input ref={searchRef} value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث في مستنداتك… (Ctrl+K)" />
        </div>
        <select className="select" style={{ width: 180 }} value={formatFilter} onChange={e => setFormatFilter(e.target.value as 'all' | ProjectFormat)} aria-label="تصفية حسب الصيغة">
          <option value="all">كل الصيغ</option>
          {(Object.keys(FORMAT_LABEL) as ProjectFormat[]).map(format => (
            <option key={format} value={format}>{FORMAT_LABEL[format]}</option>
          ))}
        </select>
        <button className="btn small" onClick={() => go('#/settings')}><SettingsIcon size={14} /> الإعدادات</button>
        <button className="btn small" onClick={() => go('#/api-docs')}><Plug size={14} /> API Generated</button>
      </div>

      <section className="section" style={{ paddingTop: '1.6rem' }}>
        <h2 style={{ fontSize: '1.25rem' }}>ابدأ من مثال جاهز</h2>
        <div className="chip-row">
          {EXAMPLES.map(ex => (
            <button key={ex} className="chip" onClick={() => useExample(ex)}>{ex}</button>
          ))}
        </div>
      </section>

      <section className="section" style={{ paddingTop: '1.6rem' }}>
        <div className="row">
          <h2 style={{ fontSize: '1.25rem', margin: 0 }}>أحدث المستندات</h2>
          <span className="badge"><Clock3 size={13} /> مرتّبة حسب آخر تعديل</span>
        </div>

        {projects.length === 0 ? (
          <div className="empty" style={{ marginTop: '1rem' }}>
            <Layers size={34} style={{ opacity: .5 }} />
            <p>لا مستندات بعد — اضغط «جديد من البرومبت» وجرّب سير العمل الكامل.</p>
          </div>
        ) : (
          <div className="project-grid">
            {projects.map(p => {
              const th = themeById(p.themeId)
              return (
                <article key={p.id} className="project-card">
                  <div className="row" style={{ justifyContent: 'space-between' }}>
                    <span className="badge"><span className="theme-dot" style={{ background: th.gradient }} /> {th.nameAr}</span>
                    <span className="badge">{FORMAT_LABEL[p.format]}</span>
                  </div>
                  <h3>{p.title}</h3>
                  <p>{p.cards.length} بطاقة · {new Date(p.updatedAt).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                  <p style={{ marginTop: '.4rem' }}>{p.prompt.slice(0, 80)}{p.prompt.length > 80 ? '…' : ''}</p>
                  <div className="row" style={{ marginTop: '.8rem' }}>
                    <button className="btn small primary" onClick={() => go(`#/editor/${p.id}`)}><FolderOpen size={14} /> فتح المحرّر</button>
                    <button className="btn small" onClick={() => go(`#/present/${p.id}`)}><Presentation size={14} /> تقديم</button>
                    <button className="mini-btn" title="تكرار" onClick={() => ctl.duplicateProject(p.id)}><Copy size={15} /></button>
                    <button className="mini-btn danger" title="حذف" onClick={() => ctl.deleteProject(p.id)}><Trash2 size={15} /></button>
                  </div>
                  <button
                    className="btn small ghost"
                    style={{ marginTop: '.5rem', border: 'none', color: 'var(--muted)' }}
                    onClick={() => downloadText(`${p.title.slice(0, 40)}.md`, projectToMarkdown(p), 'text/markdown;charset=utf-8')}
                  >
                    <FileText size={13} /> تنزيل Markdown
                  </button>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <div className="row section" style={{ color: 'var(--muted)', fontSize: '.9rem' }}>
        <Globe size={16} /> روابط سريعة على نمط Gamma:
        <a href="#/templates" className="badge">Templates</a>
        <a href="#/" className="badge">أدوات الوكيل</a>
        <a href="#/api-docs" className="badge">Public API + MCP</a>
      </div>
    </main>
  )
}

function LayoutIcon() { return <Layers size={15} /> }
