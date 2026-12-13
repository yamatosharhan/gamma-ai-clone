import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight, Presentation, Share2, Download, Printer, FileText, Copy,
  Trash2, ChevronUp, ChevronDown, Bot, Send, Check, Scissors, PenLine,
  LayoutGrid, ImagePlus, Sparkles, Undo2, Redo2, Pencil, RefreshCw,
  ClipboardCheck, Square, ThumbsUp, ThumbsDown, Type, List, Heading1,
  BarChart3, Quote, Table2, Columns2, ListOrdered, Hash, Loader2, Wrench,
} from 'lucide-react'
import type { AppCtl } from '../App'
import { go } from '../lib/router'
import { Card, CARD_TYPE_LABELS, CardType, Project, THEMES, themeById, uid } from '../lib/model'
import { encodeShare, projectToMarkdown, downloadText } from '../lib/store'
import { exportPptx } from '../lib/exporters'
import {
  ToolCall, researchSources, selectTemplate, reviewDeck, fixIssue, fixAllIssues,
  shortenCard, improveWritingCard, optimizeLayouts, enrichVisuals, regenerateCard,
} from '../lib/tools'
import CardView from '../components/CardView'
import { parsePptxToCards } from '../lib/pptxImport'

interface ChatMsg { who: 'agent' | 'user' | 'tool'; text: string }

const BLOCKS: { type: CardType; label: string; icon: typeof Type }[] = [
  { type: 'title', label: 'عنوان', icon: Heading1 },
  { type: 'text', label: 'نص', icon: Type },
  { type: 'bullets', label: 'نقاط', icon: List },
  { type: 'imageText', label: 'صورة + نص', icon: ImagePlus },
  { type: 'stats', label: 'أرقام', icon: Hash },
  { type: 'chart', label: 'رسم بياني', icon: BarChart3 },
  { type: 'quote', label: 'اقتباس', icon: Quote },
  { type: 'table', label: 'جدول', icon: Table2 },
  { type: 'twoColumn', label: 'عمودان', icon: Columns2 },
  { type: 'timeline', label: 'خط زمني', icon: ListOrdered },
]

export default function Editor({ ctl, id }: { ctl: AppCtl; id: string }) {
  const project = ctl.projects.find(p => p.id === id)
  const [sel, setSel] = useState(0)
  const [chat, setChat] = useState<ChatMsg[]>([
    { who: 'agent', text: 'أنا وكيل المنصة. أبني المستند خطوة بخطوة أمامك، وبعدها أستطيع تعديل أي بطاقة بعينها — اختصر، حسّن الكتابة، بدّل التخطيط، أو صحّح ملاحظات الجودة دون إعادة توليد كل شيء.' },
  ])
  const [tools, setTools] = useState<ToolCall[]>([])
  const [agentText, setAgentText] = useState('')
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState('')
  const [inlineId, setInlineId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null)
  const [past, setPast] = useState<Project[]>([])
  const [future, setFuture] = useState<Project[]>([])
  const [livePct, setLivePct] = useState(0)
  const [liveLabel, setLiveLabel] = useState('')
  const [saveStatus, setSaveStatus] = useState<'saving' | 'saved'>('saved')

  const liveIdRef = useRef<string | null>(null)
  try { liveIdRef.current = localStorage.getItem('gamclone.livegen') } catch { /* ignore */ }
  const [playing, setPlaying] = useState(() => liveIdRef.current === id && project?.status === 'generating')
  const [revealed, setRevealed] = useState(() => (liveIdRef.current === id && project?.status === 'generating' ? 0 : (project?.cards.length ?? 0)))

  const ctlRef = useRef(ctl); ctlRef.current = ctl
  const projRef = useRef<Project | undefined>(project)
  if (project) projRef.current = project
  const timers = useRef<number[]>([])
  const liveBootRef = useRef(false)
  const lastPush = useRef(0)
  const fileRef = useRef<HTMLInputElement>(null)
  const importRef = useRef<HTMLInputElement>(null)

  const theme = themeById(project?.themeId ?? 'midnight')
  const card: Card | undefined = project?.cards[sel]
  const issues = useMemo(() => (project ? reviewDeck(project.cards) : []), [project])

  const chatPush = (who: ChatMsg['who'], text: string) => setChat(c => [...c.slice(-40), { who, text }])
  const toolAdd = (tool: string, labelAr: string, detail: string, status: ToolCall['status'] = 'done') =>
    setTools(t => [...t.slice(-24), { id: uid(), tool, labelAr, detail, status, at: Date.now() }])

  const pushHistory = (snap: Project) => {
    if (Date.now() - lastPush.current < 700) return
    lastPush.current = Date.now()
    setPast(p => [...p.slice(-29), JSON.parse(JSON.stringify(snap)) as Project])
    setFuture([])
  }
  const patch = (cards: Card[], extra: Partial<Project> = {}) => {
    if (!project) return
    pushHistory(project)
    ctl.updateProject({ ...project, ...extra, cards })
  }
  const patchCard = (i: number, c: Card) => {
    if (!project) return
    patch(project.cards.map((x, j) => (j === i ? c : x)))
  }
  const undo = () => {
    const prev = past[past.length - 1]
    if (!prev || !project) return
    setPast(p => p.slice(0, -1)); setFuture(f => [project, ...f].slice(0, 30))
    ctl.updateProject(prev)
    chatPush('tool', 'تراجعتُ عن آخر تعديل.')
  }
  const redo = () => {
    const nxt = future[0]
    if (!nxt || !project) return
    setFuture(f => f.slice(1)); setPast(p => [...p, project])
    ctl.updateProject(nxt)
    chatPush('tool', 'أعدتُ التعديل الذي تراجعتُ عنه.')
  }

  useEffect(() => {
    if (!project) return
    setSaveStatus('saving')
    const timer = window.setTimeout(() => setSaveStatus('saved'), 320)
    return () => window.clearTimeout(timer)
  }, [project?.updatedAt])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault()
        if (event.shiftKey) redo()
        else undo()
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault()
        setSaveStatus('saved')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const stopLive = () => {
    timers.current.forEach(clearTimeout); timers.current = []
    const latest = projRef.current
    if (latest) {
      ctlRef.current.updateProject({ ...latest, status: 'ready' })
      setRevealed(latest.cards.length)
    }
    setPlaying(false); setLiveLabel('')
    try { localStorage.removeItem('gamclone.livegen') } catch { /* ignore */ }
    chatPush('agent', 'أوقفتَ التوليد — المستند بين يديك الآن، عدّل أي بطاقة مباشرة أو اطلب مني تعديلًا موضعيًا.')
    toolAdd('publisher', 'الناشر', 'نُشرت النسخة الحالية كما هي بعد الإيقاف اليدوي.')
  }

  // Surface which external AI provider (if any) produced the cards, or its error.
  useEffect(() => {
    try {
      const used = localStorage.getItem('gamclone.aiUsed')
      const err = localStorage.getItem('gamclone.aiError')
      if (used) { localStorage.removeItem('gamclone.aiUsed'); chatPush('tool', `وُلّدت البطاقات بنموذجك المتصل عبر ${used} (من الإعدادات).`) }
      if (err) { localStorage.removeItem('gamclone.aiError'); chatPush('agent', `تعذّر الاتصال بنموذج الذكاء الاصطناعي (${err}) — فعّلتُ محرك المنصة المحلي بدلًا منه. يمكنك اختبار الاتصال من الإعدادات.`) }
    } catch { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Live studio playback: tools execute visibly, cards appear one by one ──
  useEffect(() => {
    if (!playing || !projRef.current) return
    if (liveBootRef.current) return // React StrictMode double-invokes effects in dev; boot the studio once
    liveBootRef.current = true
    const p0 = projRef.current
    const q = (() => { try { return localStorage.getItem('gamclone.quality') } catch { return 'balanced' } })()
    const stepMs = q === 'fast' ? 380 : q === 'max' ? 820 : 580
    const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)) }
    const sources = researchSources(p0.prompt)
    const tpl = selectTemplate(p0.prompt, p0.format)
    const total = Math.max(1, p0.cards.length)
    let delay = 350

    toolAdd('web_research', 'بحث المصادر', `راجعتُ ${sources.length} مصادر حول الموضوع قبل الكتابة.`)
    toolAdd('template_search', 'بحث القوالب', 'بحثتُ في مكتبة الثيمات والتخطيطات.')
    toolAdd('template_selection', 'اختيار القالب', `${tpl.reasonAr} الثيم الحالي: ${themeById(p0.themeId).nameEn}.`)
    toolAdd('outline_planner', 'مخطط المحتوى', `خطتك من ${p0.cards.length} بطاقات جاهزة للبناء.`)
    chatPush('agent', `بدأتُ الإنشاء: راجعتُ ${sources.length} مصادر، واخترتُ ثيم «${themeById(p0.themeId).nameAr}». سأبني كل بطاقة أمامك الآن (كتابة ← تصميم ← صور ← تدقيق).`)

    const cardSteps = (i: number, done: () => void) => {
      const c = p0.cards[i]
      if (!c) { done(); return }
      const base = (i / total) * 100
      setLiveLabel(`كتابة البطاقة ${i + 1}: ${c.title}`)
      setLivePct(Math.round(base + 4))
      toolAdd('card_writer', 'كاتب البطاقات', `يكتب البطاقة ${i + 1} «${c.title}»…`, 'running')
      later(() => {
        setTools(t => t.map(x => (x.tool === 'card_writer' && x.status === 'running' ? { ...x, status: 'done' as const, detail: `كتب البطاقة ${i + 1} (${CARD_TYPE_LABELS[c.type]})` } : x)))
        setRevealed(i + 1)
        setLivePct(Math.round(base + 45 / total))
        setLiveLabel(`تصميم تخطيط البطاقة ${i + 1}`)
        toolAdd('layout_engine', 'محرك التخطيطات', `يوزّع العناصر في تخطيط «${CARD_TYPE_LABELS[c.type]}»…`, 'running')
        later(() => {
          setTools(t => t.map(x => (x.tool === 'layout_engine' && x.status === 'running' ? { ...x, status: 'done' as const, detail: `ثُبّت تخطيط البطاقة ${i + 1}` } : x)))
          const visualTypes: CardType[] = ['imageText', 'chart', 'stats', 'title']
          if (visualTypes.includes(c.type)) {
            setLiveLabel(`توليد العنصر البصري للبطاقة ${i + 1}`)
            setLivePct(Math.round(base + 72 / total))
            toolAdd('visual_generator', 'مولّد العناصر البصرية', `يولّد صورة/رسم البطاقة ${i + 1}…`, 'running')
            later(() => {
              setTools(t => t.map(x => (x.tool === 'visual_generator' && x.status === 'running' ? { ...x, status: 'done' as const, detail: `اكتمل العنصر البصري للبطاقة ${i + 1}` } : x)))
              qualityStep(i, done, base)
            }, stepMs)
          } else qualityStep(i, done, base)
        }, Math.round(stepMs * 0.7))
      }, stepMs)
    }
    const qualityStep = (i: number, done: () => void, base: number) => {
      setLiveLabel(`تدقيق البطاقة ${i + 1}`)
      setLivePct(Math.round(base + 92 / total))
      toolAdd('quality_review', 'مراجع الجودة الذاتي', `يفحص البطاقة ${i + 1}…`, 'running')
      later(() => {
        setTools(t => t.map(x => (x.tool === 'quality_review' && x.status === 'running' ? { ...x, status: 'done' as const, detail: `فحص البطاقة ${i + 1}: ${reviewDeck([p0.cards[i]]).length ? 'وُجدت ملاحظات ستُعالج في المراجعة النهائية' : 'لا ملاحظات'}` } : x)))
        done()
      }, Math.round(stepMs * 0.6))
    }

    const runCards = (i: number) => {
      if (i >= p0.cards.length) { finishDeck(); return }
      cardSteps(i, () => later(() => runCards(i + 1), 220))
    }
    const finishDeck = () => {
      setLiveLabel('مراجعة ذاتية للعرض كاملًا'); setLivePct(96)
      toolAdd('quality_review', 'مراجع الجودة الذاتي', 'أفحص المسودة كاملة بعين مصمم…', 'running')
      later(() => {
        const latest = projRef.current ?? p0
        const found = reviewDeck(latest.cards)
        let finalCards = latest.cards
        if (found.length) {
          chatPush('agent', `لاحظتُ في المسودة ${found.length} ${found.length === 1 ? 'ملاحظة' : 'ملاحظات'} (${found.map(f => f.message).join('؛ ')}). أُصلحها الآن في مواضعها فقط دون لمس بقية الشرائح.`)
          finalCards = fixAllIssues(latest.cards).cards
        }
        setTools(t => t.map(x => (x.tool === 'quality_review' && x.status === 'running' ? { ...x, status: 'done' as const, detail: found.length ? `راجعتُ وأصلحتُ ${found.length} ملاحظات موضعيًا` : 'المسودة نظيفة — لا ملاحظات' } : x)))
        toolAdd('publisher', 'الناشر', 'ينشر المستند في المحرّر جاهزًا للتقديم والمشاركة والتصدير.')
        setLivePct(100); setLiveLabel('اكتمل الإنشاء')
        ctlRef.current.updateProject({ ...latest, cards: finalCards, status: 'ready' })
        try { localStorage.removeItem('gamclone.livegen') } catch { /* ignore */ }
        later(() => {
          setPlaying(false); setLiveLabel('')
          chatPush('agent', `اكتمل المستند من ${finalCards.length} بطاقات${found.length ? ` بعد إصلاح ${found.length} ملاحظات جودة` : ''}. جرّب الآن: حدّد بطاقة واطلب «اختصر النص» أو «حسّن التخطيط» — سأعدّلها وحدها.`)
        }, 500)
      }, stepMs)
    }
    void delay
    later(() => runCards(0), delay)
    // No cleanup clearing timers: StrictMode's simulated unmount must not cancel
    // the boot sequence (liveBootRef guards re-entry instead). stopLive clears explicitly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Targeted agent actions (edit single cards, never regenerate everything) ──
  const applyToCards = (label: string, fn: (cards: Card[]) => Card[], tool: string, detail: string) => {
    if (!project) return
    chatPush('user', label)
    patch(fn(project.cards))
    toolAdd(tool, 'الوكيل', detail)
    chatPush('agent', detail)
  }
  const runChip = (action: string) => {
    if (!project || playing) return
    const hasSel = !!card
    if (action === 'shorten') applyToCards('اختصر النص', cs => cs.map((c, i) => (hasSel && i !== sel ? c : shortenCard(c))), 'card_writer', hasSel ? `اختصرتُ نص البطاقة ${sel + 1} فقط — بقية الشرائح كما هي.` : 'اختصرتُ الأسطر الطويلة عبر العرض كله.')
    else if (action === 'improve') applyToCards('حسّن الكتابة', cs => cs.map((c, i) => (hasSel && i !== sel ? c : improveWritingCard(c))), 'card_writer', hasSel ? `حسّنتُ صياغة البطاقة ${sel + 1} (تنظيف وحذف حشو) دون تغيير معناها.` : 'حسّنتُ صياغة النصوص عبر العرض.')
    else if (action === 'layouts') applyToCards('حسّن التخطيطات', cs => optimizeLayouts(cs), 'layout_engine', 'أعدتُ توزيع العناصر وبدّلت التخطيطات الرتيبة بما يناسب طول كل محتوى.')
    else if (action === 'visuals') applyToCards('اجعله أكثر ثراءً بالعناصر المرئية', cs => enrichVisuals(cs), 'visual_generator', 'حوّلتُ بعض البطاقات النصية إلى بطاقات مصوّرة وولّدت عناصرها البصرية.')
    else if (action === 'rewrite' && card) {
      chatPush('user', 'أعد كتابة هذه الشريحة فقط')
      const fresh = regenerateCard({ title: card.title, type: card.type }, project.prompt, Date.now() % 100000)
      patchCard(sel, { ...fresh, id: card.id, image: undefined })
      toolAdd('card_writer', 'كاتب البطاقات', `أعدتُ كتابة البطاقة ${sel + 1} «${card.title}» بصياغة جديدة.`)
      chatPush('agent', `أعدتُ كتابة البطاقة ${sel + 1} وحدها — يمكنك التراجع (Ctrl+Z في الأصل / زر التراجع هنا) إن لم تعجبك.`)
    } else if (action === 'fixqa') {
      if (!issues.length) { chatPush('agent', 'فحصتُ العرض: لا ملاحظات جودة حاليًا.'); return }
      applyToCards('صحّح أخطاء الجودة', cs => fixAllIssues(cs).cards, 'quality_review', `أصلحتُ ${issues.length} ملاحظات جودة في مواضعها فقط.`)
    }
  }
  const runAgentText = () => {
    const t = agentText.trim()
    if (!t || !project) return
    setAgentText('')
    if (playing) { chatPush('agent', 'اصبر حتى يكتمل الإنشاء الحالي — سأستقبل تعديلك بعده فورًا.'); return }
    if (/اختصر|قصّر/.test(t)) return runChip('shorten')
    if (/تخطيط|layout/.test(t)) return runChip('layouts')
    if (/صورة|بصرية|صور/.test(t)) return runChip('visuals')
    if (/أخطاء|صحح|جودة/.test(t)) return runChip('fixqa')
    if (/أعد كتابة|غيّر هذه|بدل هذه/.test(t)) return runChip('rewrite')
    if (/حسّن|تحسين|اكتب/.test(t)) return runChip('improve')
    if (/ثيم|لون|ألوان/.test(t)) {
      const idx = THEMES.findIndex(x => x.id === project.themeId)
      const next = THEMES[(idx + 1) % THEMES.length]
      patch(project.cards, { themeId: next.id })
      chatPush('user', t)
      toolAdd('template_selection', 'اختيار القالب', `بدّلتُ الثيم إلى «${next.nameAr}» على كل البطاقات.`)
      chatPush('agent', `بدّلتُ الثيم إلى «${next.nameAr} (${next.nameEn})» — الألوان والخطوط على كل البطاقات تغيّرت فورًا.`)
      return
    }
    if (/أضف شريحة|شريحة خاتمة|خاتمة/.test(t)) {
      const c: Card = { id: uid(), type: 'quote', title: 'الخلاصة', body: [], quote: 'الفكرة القوية تُبنى مرة واحدة… ثم تُروى مرات.', quoteAuthor: 'رسالة ختامية', seed: 4242 }
      patch([...project.cards, c])
      chatPush('user', t)
      toolAdd('outline_planner', 'مخطط المحتوى', 'أضفتُ شريحة خاتمة في نهاية العرض.')
      chatPush('agent', 'أضفتُ شريحة خاتمة باقتباس ختامي. حرّر نصها من لوحة البطاقة أو مباشرة على القماشة.')
      return
    }
    if (card) {
      patchCard(sel, { ...card, body: [...card.body, `ملاحظة: ${t}`] })
      chatPush('user', t)
      toolAdd('card_writer', 'كاتب البطاقات', `أضفتُ ملاحظتك إلى البطاقة ${sel + 1}.`)
      chatPush('agent', `أضفتُ «${t}» إلى البطاقة ${sel + 1} المحددة. حدّد بطاقة أخرى لأضيف إليها.`)
    }
  }
  const insertBlock = (type: CardType) => {
    if (!project || playing) return
    const fresh = regenerateCard({ title: 'بطاقة جديدة', type }, project.prompt, (Date.now() % 90000) + 5000)
    const at = Math.min(sel + 1, project.cards.length)
    const next = [...project.cards.slice(0, at), fresh, ...project.cards.slice(at)]
    patch(next); setSel(at)
    chatPush('tool', `أُدرجت بطاقة «${CARD_TYPE_LABELS[type]}» بعد البطاقة ${sel + 1} مباشرة.`)
    toolAdd('layout_engine', 'محرك التخطيطات', `أدرجتُ كتلة ${CARD_TYPE_LABELS[type]} جديدة.`)
  }
  const moveCard = (i: number, dir: -1 | 1) => {
    if (!project) return
    const next = [...project.cards]; const j = i + dir
    if (j < 0 || j >= next.length) return
    ;[next[i], next[j]] = [next[j], next[i]]
    patch(next); setSel(j)
  }
  const onImportTemplate = async (file: File | undefined) => {
    if (!file || !project) return
    try {
      const imported = await parsePptxToCards(file)
      patch([...project.cards, ...imported])
      toolAdd('layout_engine', 'محرك التخطيطات', `استوردتُ قالب «${file.name}»: أُضيفت ${imported.length} شرائح كبطاقات قابلة للتحرير.`)
      chatPush('agent', `استوردتُ القالب الخارجي: أُضيفت ${imported.length} بطاقات في نهاية المستند. أعد صياغتها أو ثيمها أو اختصرها من هنا — والتراجع متاح.`)
    } catch (e) {
      chatPush('agent', `تعذّر استيراد القالب: ${e instanceof Error ? e.message : String(e)}`)
    }
  }
  const onUploadImage = (file: File | undefined) => {
    if (!file || !card) return
    const reader = new FileReader()
    reader.onload = () => {
      const data = String(reader.result || '')
      patchCard(sel, { ...card, image: data, type: card.type === 'title' ? 'title' : 'imageText' })
      chatPush('tool', 'رُفعت صورتك إلى البطاقة المحددة وحُفظت داخل المستند محليًا.')
      toolAdd('visual_generator', 'مولّد العناصر البصرية', 'استخدمتُ الصورة التي رفعها المستخدم بدل المولّدة.')
    }
    reader.readAsDataURL(file)
  }
  const doExportPptx = async () => {
    if (!project) return
    setBusy('pptx')
    try { await exportPptx(project) } catch (e) { chatPush('agent', 'تعذّر تصدير PPTX: ' + String(e)) }
    setBusy('')
  }
  const copyShare = async () => {
    if (!project) return
    try { await navigator.clipboard.writeText(shareLinkOf(project)); setCopied(true); setTimeout(() => setCopied(false), 2000) }
    catch { chatPush('tool', 'انسخ الرابط يدويًا من حقل المشاركة أسفل اللوحة.') }
  }
  const shareLinkOf = (p: Project) => `${location.origin}${location.pathname}#/share/${encodeShare(p)}`

  if (!project) {
    return (
      <main className="container" style={{ paddingTop: '3rem' }}>
        <div className="empty">
          <p>هذا المستند غير موجود في بياناتك المحلية.</p>
          <button className="btn primary" onClick={() => go('#/app')}>العودة إلى لوحة التحكم</button>
        </div>
      </main>
    )
  }

  const safeSel = Math.max(0, Math.min(sel, project.cards.length - 1))
  const selCard: Card | undefined = project.cards[safeSel]
  const deleteCardAt = (i: number) => {
    if (project.cards.length <= 1) { chatPush('agent', 'لا يمكن حذف البطاقة الوحيدة — أضف بطاقة أخرى أولًا أو ابدأ مستندًا جديدًا.'); return }
    patch(project.cards.filter((_, j) => j !== i))
    setSel(Math.max(0, Math.min(safeSel, project.cards.length - 2)))
    chatPush('tool', `حُذفت البطاقة ${i + 1}. يمكنك التراجع بالزر أعلاه.`)
  }
  const duplicateCardAt = (i: number) => {
    const src = project.cards[i]
    if (!src) return
    const copy: Card = { ...src, id: uid(), title: `${src.title} (نسخة)`, body: [...src.body] }
    patch([...project.cards.slice(0, i + 1), copy, ...project.cards.slice(i + 1)])
    setSel(i + 1)
    chatPush('tool', `كرّرتُ البطاقة ${i + 1} بعدها مباشرة.`)
  }

  return (
    <main>
      <div className="editor-head no-print">
        <button className="btn small" onClick={() => go('#/app')}><ArrowRight size={15} /> المستندات</button>
        <input className="editor-title" value={project.title} aria-label="عنوان المستند"
          onChange={e => patch(project.cards, { title: e.target.value })} />
        <span className={`save-status ${saveStatus}`} role="status">
          {saveStatus === 'saving' ? 'جارٍ الحفظ…' : 'حُفظ محليًا'}
        </span>
        <button className="mini-btn" title="تراجع" disabled={!past.length} onClick={undo}><Undo2 size={16} /></button>
        <button className="mini-btn" title="إعادة" disabled={!future.length} onClick={redo}><Redo2 size={16} /></button>
        <span className="spacer" />
        <button className="btn small" disabled={playing} onClick={() => go(`#/present/${project.id}`)}><Presentation size={15} /> تقديم</button>
        <button className="btn small" onClick={() => void copyShare()}>{copied ? <Check size={15} /> : <Share2 size={15} />} {copied ? 'نُسخ الرابط' : 'مشاركة'}</button>
        <button className="btn small" onClick={() => downloadText(`${project.title.replace(/[\\/:*?"<>|]/g, '-').slice(0, 60) || 'deck'}.md`, projectToMarkdown(project), 'text/markdown;charset=utf-8')}><FileText size={15} /> Markdown</button>
        <button className="btn small" disabled={busy === 'pptx' || playing} onClick={() => void doExportPptx()}><Download size={15} /> {busy === 'pptx' ? 'يصدّر…' : 'PPTX'}</button>
        <button className="btn small" onClick={() => window.print()}><Printer size={15} /> طباعة / PDF</button>
        <button className="btn small" disabled={playing} onClick={() => importRef.current?.click()}><Download size={15} style={{ transform: 'rotate(180deg)' }} /> استيراد قالب PPTX</button>
      </div>

      <div className="editor-grid">
        <section>
          <div className="palette no-print" style={{ marginBottom: '1rem' }}>
            <span className="muted" style={{ fontWeight: 700, fontSize: '.85rem' }}>إضافة كتلة بعد المحددة:</span>
            {BLOCKS.map(b => {
              const Icon = b.icon
              return (
                <button key={b.type} className="palette-btn" disabled={playing} onClick={() => insertBlock(b.type)}>
                  <Icon size={14} /> {b.label}
                </button>
              )
            })}
          </div>

          {playing && (
            <>
              <div className="live-pill no-print" role="status" aria-live="polite">
                <Loader2 size={16} className="spin" />
                <span>{liveLabel || 'جارٍ الإنشاء'} — {livePct}%</span>
                <button className="btn small" onClick={stopLive}><Square size={13} /> إيقاف والاحتفاظ بما بُني</button>
              </div>
              <div className="progress-bar no-print"><div className="progress-fill" style={{ width: `${livePct}%` }} /></div>
            </>
          )}

          {project.cards.length === 0 && (
            <div className="empty">
              <p>لا بطاقات بعد. أضف أول كتلة من الشريط أعلاه.</p>
            </div>
          )}

          {project.cards.map((c, i) => {
            const isSel = i === safeSel
            const hidden = playing && i >= revealed
            return (
              <div key={c.id}>
                {!hidden && isSel && !playing && (
                  <div className="card-tools no-print">
                    <span className="badge">البطاقة {i + 1} · {CARD_TYPE_LABELS[c.type]}</span>
                    <button className="mini-btn" title="تحرير سريع على القماشة" onClick={() => setInlineId(inlineId === c.id ? null : c.id)}><Pencil size={15} /></button>
                    <button className="mini-btn" title="لأعلى" disabled={i === 0} onClick={() => moveCard(i, -1)}><ChevronUp size={15} /></button>
                    <button className="mini-btn" title="لأسفل" disabled={i === project.cards.length - 1} onClick={() => moveCard(i, 1)}><ChevronDown size={15} /></button>
                    <button className="mini-btn" title="تكرار البطاقة" onClick={() => duplicateCardAt(i)}><Copy size={15} /></button>
                    <button className="mini-btn" title="إعادة كتابة هذه البطاقة فقط" onClick={() => runChip('rewrite')}><RefreshCw size={15} /></button>
                    <button className="mini-btn danger" title="حذف البطاقة" onClick={() => deleteCardAt(i)}><Trash2 size={15} /></button>
                  </div>
                )}
                {hidden ? (
                  <div className="live-placeholder" aria-label={`في انتظار بناء البطاقة ${i + 1}`}>
                    <Loader2 size={22} className="spin" />
                    <b>البطاقة {i + 1} في الانتظار</b>
                    <span>سيكتبها الوكيل ويصمّمها ويولّد صورتها ثم يدقّقها هنا أمامك: «{c.title}»</span>
                    <div className="skeleton-line" />
                    <div className="skeleton-line" style={{ width: 'min(50%, 300px)' }} />
                    <div className="skeleton-line" style={{ width: 'min(62%, 360px)' }} />
                  </div>
                ) : (
                  <div
                    onClick={() => setSel(i)}
                    style={{ cursor: playing ? 'default' : 'pointer', outline: isSel && !playing ? '3px solid var(--accent)' : '3px solid transparent', outlineOffset: 3, borderRadius: 20 }}
                  >
                    <div className={playing && i === revealed - 1 ? 'live-new' : ''}>
                      <CardView card={c} theme={theme} index={i} />
                    </div>
                  </div>
                )}
                {inlineId === c.id && selCard && !hidden && (
                  <div className="inline-edit-box no-print">
                    <div className="row"><b>تحرير سريع — البطاقة {i + 1}</b><span className="spacer" /><button className="btn small primary" onClick={() => setInlineId(null)}><Check size={14} /> تم</button></div>
                    <div className="field" style={{ marginTop: '.7rem' }}><label>العنوان</label>
                      <input className="input" value={c.title} onChange={e => patchCard(i, { ...c, title: e.target.value })} />
                    </div>
                    <div className="field"><label>العنوان الفرعي</label>
                      <input className="input" value={c.subtitle ?? ''} onChange={e => patchCard(i, { ...c, subtitle: e.target.value })} />
                    </div>
                    <div className="field"><label>ملاحظات المتحدث</label>
                      <textarea className="textarea" value={c.notes ?? ''} onChange={e => patchCard(i, { ...c, notes: e.target.value })} />
                    </div>
                    <div className="field"><label>النقاط / النص (كل سطر عنصر)</label>
                      <textarea className="textarea" value={c.body.join('\n')} onChange={e => patchCard(i, { ...c, body: e.target.value.split('\n') })} />
                    </div>
                    <p className="muted" style={{ fontSize: '.82rem', margin: 0 }}>التغييرات تُحفظ فورًا في المستند — بلا إعادة توليد. التراجع متاح من الشريط العلوي.</p>
                  </div>
                )}
              </div>
            )
          })}

          {!playing && project.cards.length > 0 && (
            <div className="feedback-row no-print" style={{ justifyContent: 'center', marginTop: '1.2rem' }}>
              <span className="muted">رضاك عن هذا المستند؟</span>
              <button className={`mini-btn ${feedback === 'up' ? 'on' : ''}`} title="أعجبني" onClick={() => { setFeedback('up'); chatPush('tool', 'سُجّل: أعجبك المستند. سأحافظ على هذا الأسلوب في التعديلات القادمة.') }}><ThumbsUp size={15} /></button>
              <button className={`mini-btn ${feedback === 'down' ? 'on' : ''}`} title="لم يعجبني" onClick={() => { setFeedback('down'); chatPush('agent', 'سُجّل ملاحظتك. جرّب الآن إصلاحات الجودة أو «حسّن التخطيطات» من لوحة الوكيل، أو اكتب لي ما تريد تغييره بالتحديد.') }}><ThumbsDown size={15} /></button>
            </div>
          )}
        </section>

        <aside className="editor-panel agent-panel no-print">
          <h4><Bot size={17} style={{ verticalAlign: 'middle' }} /> وكيل المنصة <span className="badge" style={{ marginInlineStart: '.3rem' }}>مجاني بالكامل</span></h4>
          <div className="chat-log" aria-live="polite">
            {chat.map((m, i) => <div key={i} className={`chat-bubble ${m.who}`}>{m.text}</div>)}
          </div>

          <div className="chip-row no-print">
            <button className="chip-action" disabled={playing} onClick={() => runChip('shorten')}><Scissors size={13} /> اختصر النص</button>
            <button className="chip-action" disabled={playing} onClick={() => runChip('improve')}><PenLine size={13} /> تحسين الكتابة</button>
            <button className="chip-action" disabled={playing} onClick={() => runChip('layouts')}><LayoutGrid size={13} /> حسّن التخطيطات</button>
            <button className="chip-action" disabled={playing} onClick={() => runChip('visuals')}><ImagePlus size={13} /> إثراء بصري</button>
            <button className="chip-action" disabled={playing || !card} onClick={() => runChip('rewrite')}><RefreshCw size={13} /> إعادة كتابة المحددة</button>
            <button className="chip-action" disabled={playing} onClick={() => runChip('fixqa')}><ClipboardCheck size={13} /> صحّح الجودة ({issues.length})</button>
          </div>

          <div className="row" style={{ marginTop: '.8rem' }}>
            <input className="input" style={{ flex: 1 }} value={agentText} aria-label="رسالة إلى الوكيل"
              placeholder="مثال: اختصر هذه الشريحة · بدّل الثيم · أضف شريحة خاتمة"
              onChange={e => setAgentText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') runAgentText() }} />
            <button className="btn primary small" onClick={runAgentText}><Send size={15} /> إرسال</button>
          </div>

          {tools.length > 0 && (
            <>
              <h4 style={{ marginTop: '1.2rem' }}><Wrench size={15} style={{ verticalAlign: 'middle' }} /> سجلّ الأدوات الحي</h4>
              <div className="tool-list">
                {tools.map(t => (
                  <div key={t.id} className={`tool-item ${t.status === 'running' ? 'running' : ''}`}>
                    {t.status === 'running' ? <Loader2 size={14} className="spin" /> : <Check size={14} style={{ color: '#57cc99', flex: 'none' }} />}
                    <span><b>{t.labelAr}</b> <span className="muted">— {t.detail}</span></span>
                    <span className="tname">{t.tool}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          <h4 style={{ marginTop: '1.2rem' }}><ClipboardCheck size={15} style={{ verticalAlign: 'middle' }} /> فحص الجودة {issues.length > 0 && <span className="badge">{issues.length} ملاحظة</span>}</h4>
          {issues.length === 0 ? (
            <div className="success-box"><Check size={14} style={{ verticalAlign: 'middle' }} /> لا ملاحظات — العرض نظيف بمعايير المراجع الذاتي.</div>
          ) : (
            <>
              <div className="outline-list">
                {issues.map((iss, i) => (
                  <div key={i} className="qa-item">
                    <span style={{ flex: 1 }}>{iss.message}</span>
                    <button className="btn small" onClick={() => { patch(fixIssue(project.cards, iss)); toolAdd('quality_review', 'مراجع الجودة الذاتي', `أصلحتُ: ${iss.message}`); chatPush('agent', `أصلحتُ موضعيًا: ${iss.message}`) }}>إصلاح</button>
                  </div>
                ))}
              </div>
              <button className="btn small primary" style={{ marginTop: '.6rem' }} disabled={playing} onClick={() => runChip('fixqa')}><Sparkles size={14} /> إصلاح كل الملاحظات ({issues.length})</button>
            </>
          )}

          <h4 style={{ marginTop: '1.2rem' }}>مصادر البحث</h4>
          <div className="outline-list">
            {researchSources(project.prompt).map(s => (
              <div key={s.url} className="source-item"><b>{s.title}</b><div className="url">{s.url}</div><span className="muted">{s.snippet}</span></div>
            ))}
          </div>

          <h4 style={{ marginTop: '1.2rem' }}>تحرير البطاقة المحددة {selCard && <span className="badge">{safeSel + 1} من {project.cards.length}</span>}</h4>
          {selCard ? (
            <>
              <div className="field"><label>نوع البطاقة</label>
                <select className="select" value={selCard.type} onChange={e => {
                  const type = e.target.value as CardType
                  const next: Card = { ...selCard, type }
                  if (type === 'stats' && !next.stats) next.stats = [{ label: 'مؤشر رئيسي', value: '—' }, { label: 'نتيجة', value: '—' }, { label: 'أثر', value: '—' }]
                  if (type === 'chart' && !next.chart) next.chart = [{ label: 'أ', value: 40 }, { label: 'ب', value: 70 }, { label: 'ج', value: 100 }]
                  if (type === 'quote' && !next.quote) next.quote = selCard.body[0] ?? 'اكتب الاقتباس هنا…'
                  if (type === 'table' && !next.tableHead) { next.tableHead = ['العنصر', 'القيمة', 'الملاحظة']; next.tableRows = [['—', '—', '—']] }
                  if (type === 'imageText') next.seed += 7
                  patchCard(safeSel, next)
                  toolAdd('layout_engine', 'محرك التخطيطات', `حوّلتُ البطاقة ${safeSel + 1} إلى تخطيط «${CARD_TYPE_LABELS[type]}».`)
                }}>
                  {(Object.keys(CARD_TYPE_LABELS) as CardType[]).map(t => <option key={t} value={t}>{CARD_TYPE_LABELS[t]}</option>)}
                </select>
              </div>
              <div className="field"><label>العنوان</label><input className="input" value={selCard.title} onChange={e => patchCard(safeSel, { ...selCard, title: e.target.value })} /></div>
              <div className="field"><label>العنوان الفرعي</label><input className="input" value={selCard.subtitle ?? ''} onChange={e => patchCard(safeSel, { ...selCard, subtitle: e.target.value })} /></div>
              <div className="field"><label>ملاحظات المتحدث</label>
                <textarea className="textarea" value={selCard.notes ?? ''} onChange={e => patchCard(safeSel, { ...selCard, notes: e.target.value })} />
              </div>
              {selCard.type === 'quote' && (
                <>
                  <div className="field"><label>نص الاقتباس</label><textarea className="textarea" value={selCard.quote ?? ''} onChange={e => patchCard(safeSel, { ...selCard, quote: e.target.value })} /></div>
                  <div className="field"><label>القائل</label><input className="input" value={selCard.quoteAuthor ?? ''} onChange={e => patchCard(safeSel, { ...selCard, quoteAuthor: e.target.value })} /></div>
                </>
              )}
              <div className="field"><label>النقاط / النص (كل سطر عنصر)</label>
                <textarea className="textarea" value={selCard.body.join('\n')} onChange={e => patchCard(safeSel, { ...selCard, body: e.target.value.split('\n') })} />
              </div>
              {selCard.stats && (
                <div className="field"><label>الأرقام والمؤشرات (قيمة — عنوان)</label>
                  {selCard.stats.map((s, si) => (
                    <div className="row" key={si} style={{ marginBottom: '.4rem' }}>
                      <input className="input" style={{ width: 110 }} value={s.value} aria-label="القيمة" onChange={e => patchCard(safeSel, { ...selCard, stats: selCard.stats!.map((x, j) => (j === si ? { ...x, value: e.target.value } : x)) })} />
                      <input className="input" style={{ flex: 1 }} value={s.label} aria-label="العنوان" onChange={e => patchCard(safeSel, { ...selCard, stats: selCard.stats!.map((x, j) => (j === si ? { ...x, label: e.target.value } : x)) })} />
                    </div>
                  ))}
                </div>
              )}
              {selCard.chart && (
                <div className="field"><label>بيانات الرسم (عنوان — قيمة)</label>
                  {selCard.chart.map((ch, ci) => (
                    <div className="row" key={ci} style={{ marginBottom: '.4rem' }}>
                      <input className="input" style={{ flex: 1 }} value={ch.label} aria-label="عنوان العمود" onChange={e => patchCard(safeSel, { ...selCard, chart: selCard.chart!.map((x, j) => (j === ci ? { ...x, label: e.target.value } : x)) })} />
                      <input className="input" style={{ width: 100 }} type="number" value={ch.value} aria-label="القيمة" onChange={e => patchCard(safeSel, { ...selCard, chart: selCard.chart!.map((x, j) => (j === ci ? { ...x, value: Number(e.target.value) || 0 } : x)) })} />
                    </div>
                  ))}
                </div>
              )}
              {selCard.tableHead && (
                <>
                  <div className="field"><label>رأس الجدول (افصل بفاصلة ،)</label>
                    <input className="input" value={selCard.tableHead.join('، ')} onChange={e => patchCard(safeSel, { ...selCard, tableHead: e.target.value.split(/،|,/).map(x => x.trim()) })} />
                  </div>
                  <div className="field"><label>صفوف الجدول (كل سطر صف، والخلايا بفاصل |)</label>
                    <textarea className="textarea" value={(selCard.tableRows ?? []).map(r => r.join(' | ')).join('\n')} onChange={e => patchCard(safeSel, { ...selCard, tableRows: e.target.value.split('\n').map(line => line.split('|').map(x => x.trim())) })} />
                  </div>
                </>
              )}
              <div className="row" style={{ marginBottom: '1rem' }}>
                <button className="btn small" onClick={() => fileRef.current?.click()}><ImagePlus size={14} /> رفع صورة</button>
                <button className="btn small" onClick={() => { patchCard(safeSel, { ...selCard, seed: selCard.seed + 97, image: undefined }); toolAdd('visual_generator', 'مولّد العناصر البصرية', `ولّدتُ عنصرًا بصريًا جديدًا للبطاقة ${safeSel + 1}.`) }}><Sparkles size={14} /> صورة جديدة</button>
                {selCard.image && <button className="btn small danger" onClick={() => patchCard(safeSel, { ...selCard, image: undefined })}>إزالة الصورة المرفوعة</button>}
              </div>
              <div className="row">
                <button className="mini-btn" title="لأعلى" disabled={safeSel === 0} onClick={() => moveCard(safeSel, -1)}><ChevronUp size={15} /></button>
                <button className="mini-btn" title="لأسفل" disabled={safeSel === project.cards.length - 1} onClick={() => moveCard(safeSel, 1)}><ChevronDown size={15} /></button>
                <button className="btn small" onClick={() => duplicateCardAt(safeSel)}><Copy size={14} /> تكرار</button>
                <button className="btn small danger" onClick={() => deleteCardAt(safeSel)}><Trash2 size={14} /> حذف</button>
              </div>
            </>
          ) : <p className="muted">لا بطاقة محددة.</p>}

          <h4 style={{ marginTop: '1.2rem' }}>ثيم المستند — {theme.nameAr} ({theme.nameEn})</h4>
          <div className="theme-row">
            {THEMES.map(t => (
              <button key={t.id} className={`theme-swatch ${t.id === project.themeId ? 'active' : ''}`} title={`${t.nameAr} · ${t.nameEn}`} style={{ background: t.gradient }}
                onClick={() => { patch(project.cards, { themeId: t.id }); toolAdd('template_selection', 'اختيار القالب', `بدّلتُ الثيم إلى «${t.nameAr}» على كل البطاقات.`); chatPush('agent', `الثيم الآن «${t.nameAr} (${t.nameEn})» — تغيّرت الألوان والتدرجات على كل البطاقات فورًا.`) }} />
            ))}
          </div>

          <h4 style={{ marginTop: '1.2rem' }}>مشاركة وتصدير</h4>
          <div className="field"><label>رابط مشاركة (القراءة فقط — البيانات داخل الرابط)</label>
            <input className="input" dir="ltr" readOnly value={shareLinkOf(project)} onFocus={e => e.target.select()} />
          </div>
          <div className="row">
            <button className="btn small" onClick={() => void copyShare()}>{copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'نُسخ!' : 'نسخ الرابط'}</button>
            <button className="btn small" onClick={() => downloadText(`${project.title.replace(/[\\/:*?"<>|]/g, '-').slice(0, 60) || 'deck'}.md`, projectToMarkdown(project), 'text/markdown;charset=utf-8')}><FileText size={14} /> Markdown</button>
            <button className="btn small" disabled={busy === 'pptx'} onClick={() => void doExportPptx()}><Download size={14} /> PPTX</button>
            <button className="btn small" onClick={() => window.print()}><Printer size={14} /> PDF / طباعة</button>
            <button className="btn small primary" onClick={() => go(`#/present/${project.id}`)}><Presentation size={14} /> تقديم</button>
          </div>
          <p className="muted" style={{ fontSize: '.8rem', marginTop: '.8rem' }}>كل شيء يُحفظ محليًا في متصفحك (localStorage) ويُحدَّث تلقائيًا مع كل تعديل.</p>

          <input ref={fileRef} type="file" accept="image/*" hidden onChange={e => { onUploadImage(e.target.files?.[0]); e.target.value = '' }} />
          <input ref={importRef} type="file" accept=".pptx" hidden onChange={e => { void onImportTemplate(e.target.files?.[0]); e.target.value = '' }} />
        </aside>
      </div>
    </main>
  )
}
