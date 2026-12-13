import { useCallback, useEffect, useState } from 'react'
import { X, ChevronRight, ChevronLeft, Maximize, StickyNote } from 'lucide-react'
import type { AppCtl } from '../App'
import { go } from '../lib/router'
import { themeById } from '../lib/model'
import CardView from '../components/CardView'

export default function Present({ ctl, id }: { ctl: AppCtl; id: string }) {
  const project = ctl.projects.find(p => p.id === id)
  const [i, setI] = useState(0)
  const [showNotes, setShowNotes] = useState(false)

  const next = useCallback(() => setI(v => Math.min(v + 1, (project?.cards.length ?? 1) - 1)), [project?.cards.length])
  const prev = useCallback(() => setI(v => Math.max(v - 1, 0)), [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); next() }
      if (e.key === 'ArrowRight' || e.key === 'PageUp') { e.preventDefault(); prev() }
      if (e.key === 'Home') setI(0)
      if (e.key === 'End') setI((project?.cards.length ?? 1) - 1)
      if (e.key.toLowerCase() === 'n') setShowNotes(v => !v)
      if (e.key === 'Escape') go(`#/editor/${id}`)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev, id, project?.cards.length])

  if (!project || project.cards.length === 0) {
    return (
      <main className="container" style={{ paddingTop: '3rem' }}>
        <div className="empty">
          <p>لا مستند للعرض هنا.</p>
          <button className="btn primary" onClick={() => go('#/app')}>لوحة التحكم</button>
        </div>
      </main>
    )
  }

  const theme = themeById(project.themeId)
  const card = project.cards[Math.min(i, project.cards.length - 1)]

  const goFs = () => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void document.documentElement.requestFullscreen().catch(() => undefined)
  }

  return (
    <main style={{ background: theme.bg, minHeight: '100vh' }}>
      <div className="present-stage">
        <CardView card={card} theme={theme} index={i} />
        <div className="present-controls no-print">
          <button className="btn small" onClick={prev} disabled={i === 0}><ChevronRight size={15} /> السابق</button>
          <span className="badge">{i + 1} / {project.cards.length}</span>
          <button className="btn small" onClick={next} disabled={i >= project.cards.length - 1}>التالي <ChevronLeft size={15} /></button>
          <div className="present-dots">
            {project.cards.map((c, j) => (
              <button key={c.id} className={j === i ? 'on' : ''} title={c.title} onClick={() => setI(j)} aria-label={`بطاقة ${j + 1}`} />
            ))}
          </div>
          <button className="btn small" onClick={goFs}><Maximize size={14} /> ملء الشاشة</button>
          <button className={`btn small ${showNotes ? 'primary' : ''}`} onClick={() => setShowNotes(v => !v)}><StickyNote size={14} /> ملاحظات</button>
          <button className="btn small" onClick={() => go(`#/editor/${id}`)}><X size={14} /> إنهاء التقديم</button>
        </div>
        {showNotes && card.notes && (
          <aside className="presenter-notes no-print" role="note">
            <b>ملاحظات المتحدث — بطاقة {i + 1}</b>
            <p>{card.notes}</p>
          </aside>
        )}
        <p className="muted no-print" style={{ fontSize: '.82rem' }}>التنقل: الأسهم ←/→ أو المسافة · N للملاحظات · Home/End للبداية والنهاية · Esc للعودة للمحرّر</p>
      </div>
    </main>
  )
}
