import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Sparkles, ChevronUp, ChevronDown, Trash2, Plus, ArrowLeft, ArrowRight,
  GitMerge, Map, Check, Loader2, WandSparkles, Globe, Infinity as InfinityIcon, Bot,
} from 'lucide-react'
import type { AppCtl } from '../App'
import { go, readDraft, clearDraft } from '../lib/router'
import { Card, CARD_TYPE_LABELS, CardType, ProjectFormat, THEMES, uid } from '../lib/model'
import { buildOutline, cardsFromOutline, generateWithAi, OutlineItem } from '../lib/generator'
import { researchSources, selectTemplate, TOOL_CATALOG, SourceRef } from '../lib/tools'
import { isAiConfigured, providerById } from '../lib/aiProviders'

type Phase = 'prompt' | 'research' | 'setup' | 'outline'
type Quality = 'سريع' | 'متوازن' | 'أقصى جودة'

const FORMAT_LABEL: Record<ProjectFormat, string> = {
  presentation: 'عرض تقديمي', document: 'مستند', website: 'صفحة ويب', social: 'منشور اجتماعي',
}
const QUALITY_HINT: Record<Quality, string> = {
  'سريع': 'سرعة Express — خطوات توليد قصيرة للمسودات السريعة',
  'متوازن': 'الافتراضي — يتحقق الوكيل من الخطة معك قبل الإنشاء',
  'أقصى جودة': 'أعمق مراجعة ذاتية وصقل — يستهلك وقتًا أطول فقط، مجاني دائمًا',
}
const ANGLES = [
  { id: 'motivational', title: 'تحفيزي عملي', desc: 'عادات وأفكار سهلة التطبيق — نبرة ملهمة وعملية' },
  { id: 'educational', title: 'تعليمي مبسّط', desc: 'أثر الفكرة على التعلم والفهم — نبرة هادئة وواضحة' },
  { id: 'formal', title: 'رسمي تنفيذي', desc: 'أرقام وقرارات — نبرة مهنية موجزة لصناع القرار' },
]
const RESEARCH_LINES = [
  'فهم الطلب وتفكيكه إلى نوع محتوى وجمهور وهدف…',
  'البحث في الويب عن مصادر موثوقة ذات صلة…',
  'استخراج الوقائع والأرقام القابلة للاستخدام في البطاقات…',
  'Opened setup form — جاهز لاختيار الزاوية.',
]
const PHASES: { id: Phase; label: string }[] = [
  { id: 'prompt', label: '1 · البرومبت' },
  { id: 'research', label: '2 · البحث' },
  { id: 'setup', label: '3 · الزاوية Setup' },
  { id: 'outline', label: '4 · المخطط Plan' },
]

export default function CreateFlow({ ctl }: { ctl: AppCtl }) {
  const draft = useMemo(readDraft, [])
  const [phase, setPhase] = useState<Phase>('prompt')
  const [prompt, setPrompt] = useState(draft.prompt ?? '')
  const [format, setFormat] = useState<ProjectFormat>((draft.format as ProjectFormat) ?? 'presentation')
  const [numCards, setNumCards] = useState(draft.numCards ?? 6)
  const [themeId, setThemeId] = useState(draft.themeId ?? 'midnight')
  const [themeTouched, setThemeTouched] = useState(false)
  const [quality, setQuality] = useState<Quality>('متوازن')
  const [angle, setAngle] = useState(ANGLES[0])
  const [outline, setOutline] = useState<OutlineItem[]>([])
  const [sources, setSources] = useState<SourceRef[]>([])
  const [log, setLog] = useState<string[]>([])
  const [error, setError] = useState('')
  const [showStory, setShowStory] = useState(false)
  const [busy, setBusy] = useState(false)
  const timers = useRef<number[]>([])

  useEffect(() => () => { timers.current.forEach(clearTimeout) }, [])
  useEffect(() => { if (draft.prompt) clearDraft() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)) }
  const pushLog = (line: string) => setLog(prev => [...prev.slice(-14), line])

  const startResearch = () => {
    if (!prompt.trim()) { setError('اكتب البرومبت أولًا — مثل: «عرض عن فوائد القراءة اليومية للطلاب»'); return }
    setError('')
    const found = researchSources(prompt)
    setSources(found)
    setPhase('research'); setLog([])
    RESEARCH_LINES.forEach((line, i) => later(() => pushLog(line), 650 * (i + 1)))
    later(() => setPhase('setup'), 650 * RESEARCH_LINES.length + 700)
  }

  const buildPlan = () => {
    setOutline(buildOutline(prompt, numCards))
    setPhase('outline')
  }

  const startGeneration = async () => {
    if (!outline.length) return
    setBusy(true); setError('')
    const tpl = selectTemplate(prompt, format)
    const effectiveTheme = themeTouched ? themeId : tpl.themeId
    let cards: Card[]
    if (isAiConfigured(ctl.settings)) {
      try {
        cards = await generateWithAi(prompt, outline.length, ctl.settings, outline.map(o => o.title))
        try { localStorage.setItem('gamclone.aiUsed', providerById(ctl.settings.providerId).nameAr) } catch { /* ignore */ }
      } catch (e) {
        cards = cardsFromOutline(outline, prompt)
        try { localStorage.setItem('gamclone.aiError', String(e instanceof Error ? e.message : e)) } catch { /* ignore */ }
      }
    } else {
      cards = cardsFromOutline(outline, prompt)
    }
    if (cards[0]) cards[0].subtitle = `${angle.title} — ${cards[0].subtitle ?? ''}`.trim()
    const project = {
      id: uid(), title: outline[0]?.title ?? prompt.slice(0, 60),
      prompt, format, themeId: effectiveTheme, cards,
      status: 'generating' as const,
      createdAt: Date.now(), updatedAt: Date.now(),
    }
    try {
      localStorage.setItem('gamclone.livegen', project.id)
      localStorage.setItem('gamclone.quality', quality === 'سريع' ? 'fast' : quality === 'أقصى جودة' ? 'max' : 'balanced')
    } catch { /* ignore */ }
    ctl.createProject(project)
    go(`#/editor/${project.id}`)
  }

  const phaseIdx = PHASES.findIndex(p => p.id === phase)
  const tplPreview = selectTemplate(prompt, format)

  const move = (i: number, dir: -1 | 1) => setOutline(prev => {
    const next = [...prev]; const j = i + dir
    if (j < 0 || j >= next.length) return prev
    ;[next[i], next[j]] = [next[j], next[i]]; return next
  })
  const mergeWithNext = (i: number) => setOutline(prev => {
    if (i >= prev.length - 1) return prev
    const next = [...prev]
    next[i] = { ...next[i], title: `${next[i].title} + ${next[i + 1].title}` }
    next.splice(i + 1, 1); return next
  })

  return (
    <main className="create-wrap" style={{ maxWidth: 1180 }}>
      <h1 style={{ marginTop: '.4rem' }}><WandSparkles size={26} style={{ verticalAlign: 'middle', color: 'var(--accent)' }} /> إنشاء مستند جديد</h1>
      <p className="muted">نفس رحلة وكيل Gamma المرصودة: برومبت في محادثة ← بحث مصادر ← زاوية ← مخطط ← «إنشاء» فينبني المستند أمامك داخل المحرّر خطوة بخطوة.</p>
      <p><span className="free-badge"><InfinityIcon size={14} /> مجاني بالكامل — بلا خطط أو أرصدة أو حدود</span></p>

      <div className="phase-steps">
        {PHASES.map((p, i) => (
          <span key={p.id} className={`phase-step ${i === phaseIdx ? 'active' : i < phaseIdx ? 'done' : ''}`}>
            {i < phaseIdx ? <Check size={13} /> : null}{p.label}
          </span>
        ))}
        <span className="phase-step">5 · التوليد الحي في المحرّر</span>
      </div>

      {error && <div className="error-box" style={{ marginBottom: '1rem' }}>{error}</div>}

      {phase === 'prompt' && (
        <section style={{ maxWidth: 860 }}>
          <div className="field">
            <label>برومبتك للوكيل</label>
            <textarea className="textarea" value={prompt} onChange={e => setPrompt(e.target.value)}
              placeholder="مثال: أنشئ عرضاً تقديمياً من 5 شرائح عن فوائد القراءة اليومية للطلاب، بشرائح قصيرة ونقاط واضحة" />
          </div>
          <div className="field">
            <label>الصيغة</label>
            <div className="chip-row" style={{ marginTop: 0 }}>
              {(Object.keys(FORMAT_LABEL) as ProjectFormat[]).map(f => (
                <button key={f} className={`chip ${format === f ? 'active' : ''}`} onClick={() => setFormat(f)}>{FORMAT_LABEL[f]}</button>
              ))}
            </div>
          </div>
          <div className="field">
            <label>عدد البطاقات — مفتوح بلا أي حد أقصى</label>
            <div className="row">
              <input className="input" type="number" min={1} step={1} style={{ width: 140 }} value={numCards} aria-label="عدد البطاقات"
                onChange={e => { const v = parseInt(e.target.value, 10); setNumCards(Number.isNaN(v) ? 0 : v) }}
                onBlur={() => setNumCards(n => Math.max(1, Math.floor(n) || 1))} />
              <span className="badge">{Math.max(1, numCards)} بطاقات · بلا سقف</span>
              {[3, 5, 8, 12, 20, 50].map(n => (
                <button key={n} className={`chip ${numCards === n ? 'active' : ''}`} onClick={() => setNumCards(n)}>{n}</button>
              ))}
            </div>
            <p className="muted" style={{ fontSize: '.85rem' }}>اكتب أي عدد تريده — ١٠٠ أو ٥٠٠ — بلا حد أقصى وبلا أرصدة.</p>
          </div>
          <div className="field">
            <label>جودة التوليد</label>
            <div className="chip-row" style={{ marginTop: 0 }}>
              {(Object.keys(QUALITY_HINT) as Quality[]).map(q => (
                <button key={q} className={`chip ${quality === q ? 'active' : ''}`} onClick={() => setQuality(q)}>{q}</button>
              ))}
            </div>
            <p className="muted" style={{ fontSize: '.85rem' }}>{QUALITY_HINT[quality]}</p>
          </div>
          <div className="field">
            <label>الثيم (Look and feel) — أو اترك الوكيل يختاره لك ببحث القوالب</label>
            <div className="theme-row">
              {THEMES.map(t => (
                <button key={t.id} className={`theme-swatch ${themeId === t.id && themeTouched ? 'active' : ''}`}
                  title={`${t.nameAr} · ${t.nameEn}`} style={{ background: t.gradient }}
                  onClick={() => { setThemeId(t.id); setThemeTouched(true) }} />
              ))}
            </div>
            <p className="muted" style={{ fontSize: '.85rem' }}>
              {themeTouched
                ? `${THEMES.find(t => t.id === themeId)?.nameAr} — ${THEMES.find(t => t.id === themeId)?.nameEn}`
                : `الوكيل سيرشّح: ${tplPreview.themeId} — ${tplPreview.reasonAr}`}
            </p>
          </div>
          <div className="row">
            <span className="spacer" />
            <button className="btn primary" onClick={startResearch}>إرسال إلى الوكيل <ArrowLeft size={15} /></button>
          </div>
        </section>
      )}

      {phase === 'research' && (
        <section style={{ maxWidth: 860 }}>
          <div className="gen-log" aria-live="polite">
            {log.map((l, i) => <div key={i} className={i === log.length - 1 ? 'ok' : ''}>{l}</div>)}
            <div className="dim"><Loader2 size={14} className="spin" style={{ verticalAlign: 'middle' }} /> يعمل الوكيل…</div>
          </div>
          {sources.length > 0 && (
            <div style={{ marginTop: '1rem' }}>
              <h3><Globe size={16} style={{ verticalAlign: 'middle' }} /> المصادر التي وجدها الوكيل</h3>
              <div className="outline-list">
                {sources.map(s => (
                  <div key={s.url} className="source-item">
                    <b>{s.title}</b>
                    <div className="url">{s.url}</div>
                    <span className="muted">{s.snippet}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="row" style={{ marginTop: '1rem' }}>
            <span className="spacer" />
            <button className="btn" onClick={() => { timers.current.forEach(clearTimeout); setPhase('setup') }}>تخطي إلى الزاوية</button>
          </div>
        </section>
      )}

      {phase === 'setup' && (
        <section style={{ maxWidth: 860 }}>
          <h2>تحديد زاوية العرض · Setup</h2>
          <p className="muted">اختر النبرة التي تريد أن يقود بها العرض رسالته — تمامًا كما سألنا وكيل Gamma في التجربة الحية.</p>
          <div className="angle-grid">
            {ANGLES.map(a => (
              <button key={a.id} className={`angle-card ${angle.id === a.id ? 'active' : ''}`} onClick={() => setAngle(a)}>
                <b>{a.title}</b>
                <p>{a.desc}</p>
              </button>
            ))}
          </div>
          <div className="chat-bubble agent" style={{ marginBottom: '1rem' }}>
            <Bot size={14} style={{ verticalAlign: 'middle' }} /> سأبني {FORMAT_LABEL[format].toLowerCase()}ًا من {numCards} بطاقات بزاوية «{angle.title}»،
            بنقاط قصيرة ومباشرة، مع عناصر بصرية داعمة لا تزاحم المحتوى — وأعرض الخطة لك قبل الإنشاء.
          </div>
          <div className="row">
            <button className="btn" onClick={() => setPhase('prompt')}><ArrowRight size={15} /> تعديل البرومبت</button>
            <span className="spacer" />
            <button className="btn primary" onClick={buildPlan}><Sparkles size={15} /> إنشاء المخطط</button>
          </div>
        </section>
      )}

      {phase === 'outline' && (
        <section>
          <div className="two-pane">
            <aside className="editor-panel agent-panel">
              <h4><Bot size={16} style={{ verticalAlign: 'middle' }} /> الوكيل</h4>
              <div className="chat-bubble agent">
                جهّزتُ المخطط من {outline.length} شرائح بزاوية «{angle.title}» مستندًا إلى {sources.length || 3} مصادر.
                راجعه وعدّل ما تشاء، ثم اضغط «إنشاء» لأبني المستند أمامك داخل المحرّر: كتابة، تصميم، صور، ثم مراجعة ذاتية أُصلح فيها ما لاحظته.
              </div>
              <h4 style={{ marginTop: '1rem' }}>المصادر</h4>
              <div className="outline-list">
                {(sources.length ? sources : researchSources(prompt)).map(s => (
                  <div key={s.url} className="source-item"><b>{s.title}</b><div className="url">{s.url}</div></div>
                ))}
              </div>
              <h4 style={{ marginTop: '1rem' }}>خطة الأدوات</h4>
              <div className="tool-list">
                {TOOL_CATALOG.map((t, i) => (
                  <div key={t.id} className="tool-item">
                    {i < 4 ? <Check size={14} style={{ color: '#57cc99' }} /> : <span className="badge" style={{ padding: '.05rem .45rem' }}>التالي</span>}
                    <span>{t.nameAr}</span><span className="tname">{t.nameEn}</span>
                  </div>
                ))}
              </div>
              <p className="muted" style={{ fontSize: '.82rem', marginTop: '.8rem' }}>
                الصيغة: {FORMAT_LABEL[format]} · الثيم: {themeTouched ? THEMES.find(t => t.id === themeId)?.nameEn : tplPreview.themeId} · الجودة: {quality}
              </p>
            </aside>

            <div>
              <div className="row">
                <h2 style={{ margin: 0 }}>الخطة · Plan</h2>
                <span className="badge">{outline.length} بطاقة</span>
                <span className="spacer" />
                <button className="btn small" onClick={() => setShowStory(s => !s)}><Map size={14} /> Story Map</button>
                <button className="btn small" onClick={() => setOutline(prev => [...prev, { title: 'شريحة جديدة', type: 'bullets', brief: 'محتوى تكميلي' }])}>
                  <Plus size={14} /> إضافة شريحة
                </button>
              </div>

              {showStory && (
                <div className="row" style={{ margin: '1rem 0' }}>
                  {outline.map((o, i) => (
                    <span key={i} className="badge" style={{ padding: '.5rem .8rem', color: 'var(--text)' }}>
                      {i + 1}. {o.title}{i < outline.length - 1 ? ' ←' : ''}
                    </span>
                  ))}
                </div>
              )}

              <div className="outline-list" style={{ marginTop: '1rem' }}>
                {outline.map((o, i) => (
                  <div key={i} className="outline-item">
                    <span className="badge">{i + 1}</span>
                    <input className="input" value={o.title} aria-label={`عنوان البطاقة ${i + 1}`}
                      onChange={e => setOutline(prev => prev.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
                    <select className="select" value={o.type} aria-label="نوع البطاقة"
                      onChange={e => setOutline(prev => prev.map((x, j) => (j === i ? { ...x, type: e.target.value as CardType } : x)))}>
                      {(Object.keys(CARD_TYPE_LABELS) as CardType[]).map(t => <option key={t} value={t}>{CARD_TYPE_LABELS[t]}</option>)}
                    </select>
                    <button className="mini-btn" title="دمج مع التالية" onClick={() => mergeWithNext(i)}><GitMerge size={15} /></button>
                    <button className="mini-btn" title="لأعلى" onClick={() => move(i, -1)}><ChevronUp size={15} /></button>
                    <button className="mini-btn" title="لأسفل" onClick={() => move(i, 1)}><ChevronDown size={15} /></button>
                    <button className="mini-btn danger" title="حذف الشريحة" onClick={() => setOutline(prev => prev.filter((_, j) => j !== i))}><Trash2 size={15} /></button>
                  </div>
                ))}
              </div>

              <div className="row" style={{ marginTop: '1.4rem' }}>
                <button className="btn" onClick={() => setPhase('setup')}><ArrowRight size={15} /> رجوع</button>
                <span className="spacer" />
                <button className="btn primary" style={{ padding: '.8rem 2rem', fontSize: '1.05rem' }} disabled={!outline.length || busy} onClick={() => void startGeneration()}>
                  {busy ? <><Loader2 size={17} className="spin" /> الوكيل يكتب بنموذجك…</> : <><Sparkles size={17} /> إنشاء</>}
                </button>
              </div>
              <p className="muted" style={{ fontSize: '.85rem' }}>
                عند الضغط على «إنشاء» يفتح المحرّر وتبدأ كل الأدوات بالعمل أمامك: بحث القوالب، كتابة كل بطاقة، تصميمها، توليد صورها، ثم مراجعة ذاتية — ويمكنك التوقف أو التعديل في أي لحظة دون إعادة كل شيء.
              </p>
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
