import { useEffect, useState } from 'react'
import { Sparkles, LayoutGrid, Settings as SettingsIcon } from 'lucide-react'
import { Project, UserProfile, AiSettings, uid } from './lib/model'
import {
  seedIfEmpty, saveProjects, loadUser, saveUser, loadSettings, saveSettings,
} from './lib/store'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import CreateFlow from './pages/CreateFlow'
import Editor from './pages/Editor'
import Present from './pages/Present'
import { TemplatesPage, SignInPage, ApiDocsPage, SharePage, SettingsPage } from './pages/Misc'

import { go } from './lib/router'
export { go, setDraft, readDraft } from './lib/router'

export interface AppCtl {
  projects: Project[]
  user: UserProfile
  settings: AiSettings
  createProject: (p: Project) => void
  updateProject: (p: Project) => void
  deleteProject: (id: string) => void
  duplicateProject: (id: string) => string | undefined
  setUser: (u: UserProfile) => void
  setSettings: (s: AiSettings) => void
}

function useHashRoute() {
  const [hash, setHash] = useState(() => location.hash || '#/')
  useEffect(() => {
    const on = () => { setHash(location.hash || '#/'); window.scrollTo({ top: 0 }) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return hash
}

export default function App() {
  const [projects, setProjects] = useState<Project[]>(() => seedIfEmpty())
  const [user, setUserState] = useState<UserProfile>(() => loadUser())
  const [settings, setSettingsState] = useState<AiSettings>(() => loadSettings())
  const hash = useHashRoute()

  const persist = (next: Project[]) => { setProjects(next); saveProjects(next) }
  const ctl: AppCtl = {
    projects, user, settings,
    createProject: p => persist([p, ...projects]),
    updateProject: p => persist(projects.map(x => (x.id === p.id ? { ...p, updatedAt: Date.now() } : x))),
    deleteProject: id => persist(projects.filter(x => x.id !== id)),
    duplicateProject: id => {
      const src = projects.find(x => x.id === id)
      if (!src) return undefined
      const copy: Project = {
        ...src, id: uid(), title: `${src.title} (نسخة)`,
        cards: src.cards.map(c => ({ ...c, id: uid() })),
        createdAt: Date.now(), updatedAt: Date.now(),
      }
      persist([copy, ...projects])
      return copy.id
    },
    setUser: u => { setUserState(u); saveUser(u) },
    setSettings: s => { setSettingsState(s); saveSettings(s) },
  }

  const path = hash.replace(/^#/, '') || '/'
  const seg = path.split('/').filter(Boolean) // e.g. ['editor','<id>']

  const content = (() => {
    if (seg[0] === 'app') return <Dashboard ctl={ctl} />
    if (seg[0] === 'create') return <CreateFlow ctl={ctl} />
    if (seg[0] === 'editor' && seg[1]) return <Editor ctl={ctl} id={seg[1]} />
    if (seg[0] === 'present' && seg[1]) return <Present ctl={ctl} id={seg[1]} />
    if (seg[0] === 'templates') return <TemplatesPage ctl={ctl} />
    if (seg[0] === 'signin') return <SignInPage ctl={ctl} />
    if (seg[0] === 'api-docs') return <ApiDocsPage ctl={ctl} />
    if (seg[0] === 'settings') return <SettingsPage ctl={ctl} />
    if (seg[0] === 'share' && seg[1]) return <SharePage code={decodeURIComponent(seg[1])} />
    return <Landing ctl={ctl} />
  })()

  const hideBar = seg[0] === 'present'
  return (
    <div className="page">
      {!hideBar && (
        <header className="topbar no-print">
          <a className="brand" href="#/"><span className="logo-mark"><Sparkles size={17} /></span> Gamma<span className="muted" style={{ fontWeight: 600, fontSize: '.8rem' }}>clone</span></a>
          <nav className="nav-links">
            <a href="#/templates">القوالب</a>
            <a href="#/api-docs">API</a>
            <a href="#/app">لوحة التحكم</a>
          </nav>
          <span className="spacer" />
          <span className="free-badge" title="منصة مجانية بالكامل — بلا خطط أو أرصدة أو حدود استخدام"><Sparkles size={14} /> مجاني بالكامل</span>
          <button className="btn small" onClick={() => go('#/create')}><LayoutGrid size={15} /> إنشاء جديد</button>
          <button className="btn small" title="الإعدادات وربط نماذج الذكاء الاصطناعي" onClick={() => go('#/settings')}><SettingsIcon size={15} /> ربط النماذج</button>
          <button className="btn small primary" onClick={() => go('#/signin')}>{user.email ? user.name : 'تسجيل الدخول'}</button>
        </header>
      )}
      {content}
    </div>
  )
}
