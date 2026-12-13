import { useMemo, useRef, useState } from 'react'
import { Sparkles, Check, Lock, Send, RotateCcw, KeyRound, Share2, Infinity as InfinityIcon, PlugZap, ListChecks, Loader2, Upload, Globe, Search, Eye, X } from 'lucide-react'
import { TEMPLATE_SOURCES, TEMPLATE_GALLERY, GALLERY_CATS, sourceById, type GalleryTemplate } from '../lib/templateSources'
import { buildOutline, cardsFromOutline } from '../lib/generator'
import { parsePptxToCards } from '../lib/pptxImport'
import { uid } from '../lib/model'
import { AI_PROVIDERS, providerById, providerKeyUrl, isFreeOrLocal } from '../lib/aiProviders'
import { listModels, testConnection } from '../lib/ai'
import type { AppCtl } from '../App'
import { go, setDraft } from '../lib/router'
import { THEMES, themeById, ProjectFormat } from '../lib/model'
import { decodeShare } from '../lib/store'
import CardView from '../components/CardView'

const sectionHead = (title: string, sub: string) => (
  <div className="section-head">
    <h1>{title}</h1>
    <p>{sub}</p>
  </div>
)

/* ───────────────────────── Templates (all free) ───────────────────────── */
interface Tpl { name: string; cat: string; prompt: string; format: ProjectFormat; themeId: string; numCards: number }
const TEMPLATES: Tpl[] = [
  { name: 'Sorbet Sprint', cat: 'Pitch deck', prompt: 'Pitch deck لشركة ناشئة في التقنية الصحية تطلب تمويلًا أوليًا', format: 'presentation', themeId: 'sorbet', numCards: 9 },
  { name: 'Liquid Glass', cat: 'Business planning', prompt: 'خطة عمل لمتجر إلكتروني ناشئ في المنتجات المنزلية', format: 'presentation', themeId: 'liquid', numCards: 7 },
  { name: 'Midnight Garden', cat: 'Report', prompt: 'تقرير تحليلي عن اتجاهات سوق الذكاء الاصطناعي 2026', format: 'document', themeId: 'midnight', numCards: 8 },
  { name: 'Quiet Forest', cat: 'Lesson', prompt: 'درس تعليمي مبسط حول أساسيات البرمجة للطلاب', format: 'presentation', themeId: 'forest', numCards: 7 },
  { name: 'Chronicle Paper', cat: 'Proposal', prompt: 'مقترح مشروع لتطوير مكتبة رقمية للمدرسة', format: 'document', themeId: 'paper', numCards: 6 },
  { name: 'Neon Urban', cat: 'Marketing materials', prompt: 'إطلاق منتج جديد: سماعات لاسلكية بأسلوب عصري', format: 'social', themeId: 'neon', numCards: 5 },
  { name: 'Iridescent Glass', cat: 'Meeting', prompt: 'عرض نتائج اجتماع ربع سنوي لفريق المبيعات', format: 'presentation', themeId: 'liquid', numCards: 6 },
  { name: 'The Quiet Deck', cat: 'Training', prompt: 'تدريب الموظفين الجدد على أدوات العمل التعاونية', format: 'presentation', themeId: 'forest', numCards: 8 },
]

export function TemplatesPage({ ctl }: { ctl: AppCtl }) {
  const [tab, setTab] = useState<'ours' | 'external'>('external') // in-platform multi-source gallery first
  const [cat, setCat] = useState('الكل')
  const [importMsg, setImportMsg] = useState<string | null>(null)
  const [importBusy, setImportBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const cats = ['الكل', ...Array.from(new Set(TEMPLATES.map(t => t.cat)))]
  const shown = cat === 'الكل' ? TEMPLATES : TEMPLATES.filter(t => t.cat === cat)
  const use = (t: Tpl) => { setDraft({ prompt: t.prompt, numCards: t.numCards, format: t.format, themeId: t.themeId }); go('#/create') }

  // ── Multi-source gallery (everything renders & applies inside this platform) ──
  const [query, setQuery] = useState('')
  const [sourceFilter, setSourceFilter] = useState('الكل')
  const [galleryCat, setGalleryCat] = useState<string>('الكل')
  const [previewTpl, setPreviewTpl] = useState<GalleryTemplate | null>(null)
  const [previewIdx, setPreviewIdx] = useState(0)
  const galleryShown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return TEMPLATE_GALLERY.filter(t => {
      if (sourceFilter !== 'الكل' && t.sourceId !== sourceFilter) return false
      if (galleryCat !== 'الكل' && t.cat !== galleryCat) return false
      if (!q) return true
      const src = sourceById(t.sourceId)
      return `${t.nameAr} ${t.nameEn} ${t.prompt} ${t.cat} ${src.nameAr} ${src.nameEn}`.toLowerCase().includes(q)
    })
  }, [query, sourceFilter, galleryCat])
  const sourceCounts = useMemo(() => {
    const m = new Map<string, number>()
    TEMPLATE_GALLERY.forEach(t => m.set(t.sourceId, (m.get(t.sourceId) ?? 0) + 1))
    return m
  }, [])
  const useGallery = (t: GalleryTemplate) => { setDraft({ prompt: t.prompt, numCards: t.numCards, format: t.format, themeId: t.themeId }); go('#/create') }
  const openPreview = (t: GalleryTemplate) => { setPreviewTpl(t); setPreviewIdx(0) }
  const previewCards = useMemo(
    () => (previewTpl ? cardsFromOutline(buildOutline(previewTpl.prompt, previewTpl.numCards), previewTpl.prompt) : []),
    [previewTpl],
  )

  const importPptx = async (file: File | undefined) => {
    if (!file) return
    setImportBusy(true); setImportMsg(null)
    try {
      const cards = await parsePptxToCards(file)
      const title = file.name.replace(/\.pptx$/i, '').replace(/[-_]+/g, ' ').trim() || 'قالب مستورد'
      const project = {
        id: uid(), title: `قالب: ${title}`, prompt: `استُورد من ملف ${file.name} (قالب خارجي)`,
        format: 'presentation' as const, themeId: 'midnight', cards, status: 'ready' as const,
        createdAt: Date.now(), updatedAt: Date.now(),
      }
      ctl.createProject(project)
      go(`#/editor/${project.id}`)
    } catch (e) {
      setImportMsg(`تعذّر الاستيراد: ${e instanceof Error ? e.message : String(e)}`)
      setImportBusy(false)
    }
  }

  return (
    <main className="container">
      {sectionHead('القوالب', 'كل القوالب تظهر هنا داخل المنصة نفسها: معرض متعدد المصادر (Microsoft · Canva · Slidesgo · Freepik · Envato وغيرها) ببحث وفلاتر ومعاينة شرائح واستخدام فوري بالوكيل — دون مغادرة المنصة إلى أي موقع آخر. ويمكنك أيضًا استيراد ملف PPTX جاهز ليتحول إلى بطاقات قابلة للتحرير.')}
      <div className="chip-row" style={{ marginTop: 0 }}>
        <button className={`chip ${tab === 'external' ? 'active' : ''}`} onClick={() => setTab('external')}><Globe size={13} style={{ verticalAlign: 'middle' }} /> معرض المصادر داخل المنصة ({TEMPLATE_GALLERY.length} قالبًا)</button>
        <button className={`chip ${tab === 'ours' ? 'active' : ''}`} onClick={() => setTab('ours')}>قوالب المنصة الأصلية</button>
      </div>

      {tab === 'ours' && (
        <>
          <p><span className="free-badge"><InfinityIcon size={14} /> كل قوالب المنصة مجانية — بلا حدود</span></p>
          <div className="chip-row">
            {cats.map(c => <button key={c} className={`chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>{c}</button>)}
          </div>
          <div className="templates-grid">
            {shown.map(t => {
              const th = themeById(t.themeId)
              return (
                <article key={t.name} className="tpl-card">
                  <div className="tpl-hero" style={{ background: th.gradient }} />
                  <div className="row"><b>{t.name}</b><span className="spacer" /><span className="badge">{t.cat}</span></div>
                  <p>{t.prompt}</p>
                  <p className="muted">{t.numCards} بطاقات · {th.nameAr}</p>
                  <button className="btn small primary" onClick={() => use(t)}><Sparkles size={14} /> استخدام القالب</button>
                </article>
              )
            })}
          </div>
        </>
      )}

      {tab === 'external' && (
        <>
          <div className="agent-box" style={{ marginBottom: '1.2rem' }}>
            <div className="row"><b><Search size={16} style={{ verticalAlign: 'middle' }} /> ابحث في معرض القوالب داخل المنصة</b><span className="spacer" />
              <span className="badge">{galleryShown.length} من {TEMPLATE_GALLERY.length} قالبًا</span>
            </div>
            <input className="input" style={{ marginTop: '.7rem' }} value={query} aria-label="بحث في القوالب"
              onChange={e => setQuery(e.target.value)} placeholder="مثال: درس، تقرير، تسويق، Canva، Slidesgo…" />
            <div className="chip-row" aria-label="فلترة حسب المصدر">
              <button className={`chip ${sourceFilter === 'الكل' ? 'active' : ''}`} onClick={() => setSourceFilter('الكل')}>كل المصادر</button>
              {TEMPLATE_SOURCES.filter(s => sourceCounts.has(s.id)).map(s => (
                <button key={s.id} className={`chip ${sourceFilter === s.id ? 'active' : ''}`} onClick={() => setSourceFilter(s.id)}>
                  {s.nameAr} ({sourceCounts.get(s.id) ?? 0})
                </button>
              ))}
            </div>
            <div className="chip-row" aria-label="فلترة حسب النوع">
              {GALLERY_CATS.map(c => (
                <button key={c} className={`chip ${galleryCat === c ? 'active' : ''}`} onClick={() => setGalleryCat(c)}>{c}</button>
              ))}
            </div>
            <p className="muted" style={{ fontSize: '.85rem', marginBottom: 0 }}>
              تُعرض القوالب وتُعايَن وتُستخدَم هنا داخل المنصة — بلا خروج لأي موقع. كل قالب نسخة أصلية جاهزة
              (برومبت + ثيم + عدد بطاقات) مصنّفة باسم مصدرها الملهم، وتُبنى بالوكيل فور اختيارها.
            </p>
          </div>

          <div className="agent-box" style={{ marginBottom: '1.4rem' }}>
            <div className="row"><b><Upload size={16} style={{ verticalAlign: 'middle' }} /> استيراد قالب PPTX جاهز أيضًا</b><span className="spacer" />
              <button className="btn small primary" disabled={importBusy} onClick={() => fileRef.current?.click()}>
                {importBusy ? <Loader2 size={14} className="spin" /> : <Upload size={14} />} اختيار ملف .pptx
              </button>
            </div>
            <p className="muted" style={{ fontSize: '.88rem', marginBottom: 0 }}>
              لديك ملف PowerPoint من أي مصدر (Microsoft/Canva/Slidesgo/Envato…) وفق ترخيصه؟ استورده هنا دون مغادرة المنصة:
              تتحول شرائحه إلى بطاقات أصلية بعناوين ونقاط قابلة للتحرير فورًا، وتكمل عليها بثيماتنا والوكيل.
            </p>
            {importMsg && <div className="error-box" style={{ marginTop: '.8rem' }}>{importMsg}</div>}
            <input ref={fileRef} type="file" accept=".pptx" hidden onChange={e => { void importPptx(e.target.files?.[0]); e.target.value = '' }} />
          </div>

          {galleryShown.length === 0 ? (
            <div className="agent-box" style={{ textAlign: 'center' }}>
              <p style={{ margin: '.4rem 0' }}>لا قوالب مطابقة لبحثك الحالي.</p>
              <button className="btn small" onClick={() => { setQuery(''); setSourceFilter('الكل'); setGalleryCat('الكل') }}>مسح كل الفلاتر</button>
            </div>
          ) : (
            <div className="templates-grid">
              {galleryShown.map(t => {
                const th = themeById(t.themeId)
                const src = sourceById(t.sourceId)
                return (
                  <article key={t.id} className="tpl-card">
                    <div className="tpl-hero tpl-hero-mini" style={{ background: th.bg }}>
                      <span className="tpl-mini-badge" style={{ background: th.gradient }}>{t.cat}</span>
                      <div className="tpl-mini-body">
                        <b style={{ color: th.text }}>{t.nameAr}</b>
                        <span className="tpl-mini-line" style={{ background: th.accent }} />
                        <span className="tpl-mini-line short" style={{ background: th.muted }} />
                        <span className="tpl-mini-line shorter" style={{ background: th.muted }} />
                      </div>
                      <span className="badge" style={{ alignSelf: 'flex-start' }}>{src.nameAr}</span>
                    </div>
                    <div className="row"><b>{t.nameAr}</b><span className="spacer" /><span className="badge">{src.nameAr}</span></div>
                    <p className="muted" style={{ marginTop: '.1rem' }} dir="ltr">{t.nameEn}</p>
                    <p>{t.prompt}</p>
                    <p className="muted">{t.numCards} بطاقات · {th.nameAr} · {t.format === 'document' ? 'مستند' : t.format === 'social' ? 'منشورات' : 'عرض تقديمي'} · صيغ المصدر: {src.formats.join('، ')}</p>
                    <div className="row" style={{ marginTop: '.5rem' }}>
                      <button className="btn small" onClick={() => openPreview(t)}><Eye size={14} /> معاينة داخل المنصة</button>
                      <button className="btn small primary" onClick={() => useGallery(t)}><Sparkles size={14} /> استخدام في المنصة</button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
          <p className="muted" style={{ fontSize: '.85rem', marginTop: '1.2rem' }}>
            المنصة لا تستضيف ملفات الغير ولا تنسخ تصاميمها؛ المعرض نسخ أصلية مولّدة هنا ومصنّفة حسب المصدر الملهم (Microsoft وCanva وSlidesgo وFreepik وEnvato وغيرها)،
            ويمكنك إحضار أي ملف PPTX تملك ترخيصه من زر الاستيراد أعلاه.
          </p>

          {previewTpl && previewCards.length > 0 && (
            <div className="tpl-preview-overlay" role="dialog" aria-label={`معاينة قالب ${previewTpl.nameAr}`} onClick={() => setPreviewTpl(null)}>
              <div className="tpl-preview-panel" onClick={e => e.stopPropagation()}>
                <div className="row">
                  <b>{previewTpl.nameAr}</b>
                  <span className="badge">{sourceById(previewTpl.sourceId).nameAr}</span>
                  <span className="badge">{themeById(previewTpl.themeId).nameAr}</span>
                  <span className="spacer" />
                  <button className="btn small" onClick={() => setPreviewTpl(null)} aria-label="إغلاق المعاينة"><X size={15} /> إغلاق</button>
                </div>
                <p className="muted" style={{ fontSize: '.88rem' }}>{previewTpl.prompt} — معاينة حية لأول {Math.min(previewCards.length, 4)} شرائح كما ستُبنى داخل المنصة.</p>
                <CardView card={previewCards[Math.min(previewIdx, previewCards.length - 1)]} theme={themeById(previewTpl.themeId)} index={Math.min(previewIdx, previewCards.length - 1)} />
                <div className="row" style={{ marginTop: '.8rem' }}>
                  <button className="btn small" disabled={previewIdx <= 0} onClick={() => setPreviewIdx(i => Math.max(0, i - 1))}>السابق</button>
                  <span className="badge">شريحة {Math.min(previewIdx, previewCards.length - 1) + 1} من {previewCards.length}</span>
                  <button className="btn small" disabled={previewIdx >= previewCards.length - 1} onClick={() => setPreviewIdx(i => Math.min(previewCards.length - 1, i + 1))}>التالي</button>
                  <span className="spacer" />
                  <button className="btn small primary" onClick={() => useGallery(previewTpl)}><Sparkles size={14} /> استخدام هذا القالب في المنصة</button>
                </div>
                <div className="chip-row">
                  {previewCards.slice(0, 8).map((c, i) => (
                    <button key={c.id} className={`chip ${i === previewIdx ? 'active' : ''}`} onClick={() => setPreviewIdx(i)}>{i + 1}. {c.title}</button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </main>
  )
}

/* ───────────────────────── Sign in (local, free) ───────────────────────── */
export function SignInPage({ ctl }: { ctl: AppCtl }) {
  const [name, setName] = useState(ctl.user.name === 'زائر' ? '' : ctl.user.name)
  const [email, setEmail] = useState(ctl.user.email)
  const save = (n: string, e: string) => {
    ctl.setUser({ name: n || 'مستخدم', email: e })
    go('#/app')
  }
  return (
    <main className="container">
      <div className="signin-card">
        <div className="row" style={{ justifyContent: 'center' }}><span className="logo-mark"><Sparkles size={17} /></span></div>
        <h1 style={{ textAlign: 'center', margin: '.6rem 0 .2rem' }}>حسابك المحلي</h1>
        <p className="muted" style={{ textAlign: 'center' }}>
          مجاني بالكامل — بلا خطط أو أرصدة أو حدود. يُحفظ اسمك وبريدك في هذا المتصفح فقط.
        </p>
        <button className="btn" style={{ width: '100%', justifyContent: 'center' }} onClick={() => save('مستخدم Google', 'user@gmail.example')}>
          المتابعة مع Google
        </button>
        <div className="field" style={{ marginTop: '1rem' }}><label>الاسم</label>
          <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="اسمك" />
        </div>
        <div className="field"><label>البريد الإلكتروني</label>
          <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
        </div>
        <button className="btn primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => save(name.trim(), email.trim())}>
          <Send size={15} /> حفظ والدخول إلى المنصة
        </button>
        <button className="btn small" style={{ width: '100%', justifyContent: 'center', marginTop: '.6rem' }} onClick={() => go('#/app')}>متابعة كزائر</button>
      </div>
    </main>
  )
}

/* ───────────────────────── API docs (+ working playground) ───────────────────────── */
export function ApiDocsPage({ ctl }: { ctl: AppCtl }) {
  void ctl
  const [out, setOut] = useState('')
  const [genId, setGenId] = useState('')

  const simulate = (method: 'POST' | 'GET') => {
    // In-browser simulation so the playground always works, with or without the mock server.
    if (method === 'POST') {
      const id = 'gen_local_' + Math.random().toString(36).slice(2, 10)
      setGenId(id)
      setOut(JSON.stringify({
        generationId: id, status: 'completed', simulated: true,
        gamma: { gammaUrl: `http://127.0.0.1:5173/#/create (محاكاة محلية)` },
        cards: ['العنوان', 'نظرة عامة', 'النقاط الجوهرية', 'الخلاصة'],
        tools: ['web_research', 'template_selection', 'outline_planner', 'card_writer', 'quality_review', 'publisher'],
      }, null, 2))
    } else {
      setOut(JSON.stringify({ generationId: genId || '—', status: 'completed', simulated: true, note: 'لم يُعثر على وظيفة حقيقية بالمعرّف المدخَل — جرّب POST أولًا أو شغّل خادم Mock.' }, null, 2))
    }
  }

  const callMock = async (method: 'POST' | 'GET') => {
    setOut('جارٍ الاتصال بخادم Mock على 127.0.0.1:8787 … (إن لم يعمل سأحاكي محليًا)')
    try {
      const url = method === 'POST'
        ? 'http://127.0.0.1:8787/v1.0/agent/generations'
        : `http://127.0.0.1:8787/v1.0/agent/generations/${genId || 'demo'}`
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'X-API-KEY': 'sk-gamma-demo' },
        body: method === 'POST' ? JSON.stringify({ prompt: 'عرض عن فوائد القراءة اليومية للطلاب', format: 'presentation', numCards: 5 }) : undefined,
      })
      const data = await res.json()
      if (method === 'POST' && data.generationId) setGenId(data.generationId)
      setOut(JSON.stringify(data, null, 2))
    } catch {
      simulate(method)
      setOut(prev => prev + '\n\n(خادم Mock غير متصل — شغّله بـ npm run mock-api للتجربة الحقيقية؛ المحاكاة أعلاه داخل المتصفح.)')
    }
  }

  return (
    <main className="container">
      {sectionHead('واجهة المنصة العامة (Public API)', 'موثقة من developers.gamma.app: قاعدة https://public-api.gamma.app/v1.0 — وظيفة Agent توليد غير متزامنة: أنشئ ثم استطلع الحالة كل 5 ثوانٍ حتى completed/failed. منصتنا مجانية بالكامل، ولدينا خادم محاكاة محلي يقلّد الشكل نفسه.')}
      <p><span className="badge"><KeyRound size={13} /> X-API-KEY: sk-gamma-…</span>{' '}
        <span className="badge">OAuth Bearer (~ساعة وصول، 90 يوم تجديد)</span>{' '}
        <span className="badge">MCP مستضافة: mcp.gamma.app/mcp</span>{' '}
        <span className="free-badge"><InfinityIcon size={13} /> بلا حدود استخدام</span></p>

      <table className="docs-table">
        <thead><tr><th>المسار</th><th>الوصف</th><th>الحالة المُعادة</th></tr></thead>
        <tbody>
          <tr><td dir="ltr">POST /v1.0/agent/generations</td><td>إنشاء وظيفة توليد: prompt, format, numCards, exportAs</td><td dir="ltr">{`{generationId, status:"pending"}`}</td></tr>
          <tr><td dir="ltr">GET /v1.0/agent/generations/{'{id}'}</td><td>استطلاع الحالة حتى الاكتمال (قد تستغرق حتى ~20 دقيقة)</td><td dir="ltr">gamma.gammaUrl · exportUrl · tools</td></tr>
          <tr><td dir="ltr">POST /v1.0/agent/gammas/{'{id}'}/edits</td><td>طلب تعديل بالوكيل على مستند قائم</td><td dir="ltr">editId + status</td></tr>
          <tr><td dir="ltr">GET /v1.0/agent/edits/{'{id}'}</td><td>حالة التعديل</td><td dir="ltr">status</td></tr>
          <tr><td dir="ltr">GET /v1.0/workspace/me · /themes</td><td>بيانات مساحة العمل وقائمة الثيمات</td><td dir="ltr">JSON</td></tr>
        </tbody>
      </table>

      <h3>مثال cURL</h3>
      <pre className="docs-code">{`curl -X POST https://public-api.gamma.app/v1.0/agent/generations \\
  -H "X-API-KEY: sk-gamma-XXXX" -H "Content-Type: application/json" \\
  -d '{"prompt":"عرض عن فوائد القراءة اليومية","format":"presentation","numCards":5}'`}</pre>

      <h3>أكواد الخطأ المرصودة في الأصل</h3>
      <table className="docs-table">
        <thead><tr><th>الكود</th><th>المعنى</th></tr></thead>
        <tbody>
          <tr><td>400</td><td>طلب غير صالح (حقول ناقصة/قيم خارج النطاق)</td></tr>
          <tr><td>401</td><td>مفتاح API غير صالح</td></tr>
          <tr><td>404</td><td>generation not found</td></tr>
          <tr><td>409</td><td>edit_in_progress — تعديل جارٍ على المستند</td></tr>
          <tr><td>429</td><td>حد معدل مؤقت (Retry-After)</td></tr>
          <tr><td>503</td><td>الخدمة مشغولة مؤقتًا</td></tr>
        </tbody>
      </table>

      <h3>جرّب واجهة التوليد الآن (تعمل دائمًا)</h3>
      <div className="row">
        <button className="btn small primary" onClick={() => void callMock('POST')}><Send size={14} /> POST /generations</button>
        <input className="input" style={{ width: 270 }} value={genId} onChange={e => setGenId(e.target.value)} placeholder="generationId" dir="ltr" />
        <button className="btn small" onClick={() => void callMock('GET')}>GET استطلاع الحالة</button>
      </div>
      {out && <pre className="docs-code" style={{ marginTop: '1rem' }}>{out}</pre>}
      <p className="muted">التشغيل الحقيقي للخادم المحلي: <code dir="ltr">npm run mock-api</code> — التفاصيل في README.</p>
    </main>
  )
}

/* ───────────────────────── Share ───────────────────────── */
export function SharePage({ code }: { code: string }) {
  const project = decodeShare(code)
  if (!project) {
    return (
      <main className="container" style={{ paddingTop: '3rem' }}>
        <div className="error-box">رابط المشاركة هذا غير صالح أو تالف.</div>
        <button className="btn primary" style={{ marginTop: '1rem' }} onClick={() => go('#/')}>الصفحة الرئيسية</button>
      </main>
    )
  }
  const theme = themeById(project.themeId)
  return (
    <main className="container" style={{ paddingTop: '1.4rem' }}>
      <div className="share-banner"><Share2 size={17} /> نسخة مشتركة للقراءة فقط — «{project.title}» بهوية {theme.nameAr} ({theme.nameEn})</div>
      {project.cards.map((c, i) => <CardView key={c.id} card={c} theme={theme} index={i} />)}
      <p className="muted" style={{ textAlign: 'center' }}>أُنشئت هذه النسخة بمستنسخ Gamma التعليمي — البيانات مدمجة في الرابط نفسه (Base64) دون خادم.</p>
    </main>
  )
}

/* ───────────────────────── Settings ───────────────────────── */
export function SettingsPage({ ctl }: { ctl: AppCtl }) {
  const [name, setName] = useState(ctl.user.name)
  const [email, setEmail] = useState(ctl.user.email)
  const [providerId, setProviderId] = useState(ctl.settings.providerId ?? 'custom')
  const [baseUrl, setBaseUrl] = useState(ctl.settings.baseUrl)
  const [apiKey, setApiKey] = useState(ctl.settings.apiKey)
  const [model, setModel] = useState(ctl.settings.model)
  const [saved, setSaved] = useState(false)
  const [testOut, setTestOut] = useState<{ ok: boolean; text: string } | null>(null)
  const [busyTest, setBusyTest] = useState('')
  const [availableModels, setAvailableModels] = useState<string[]>([])
  const [tierFilter, setTierFilter] = useState<'all' | 'free'>('all')
  const shownProviders = tierFilter === 'free' ? AI_PROVIDERS.filter(isFreeOrLocal) : AI_PROVIDERS
  const keyUrl = providerKeyUrl(providerId)

  const provider = providerById(providerId)
  const currentSettings = () => ({ baseUrl: baseUrl.trim(), apiKey: apiKey.trim(), model: model.trim(), providerId })

  const pickProvider = (id: string) => {
    const p = providerById(id)
    setProviderId(id)
    if (p.baseUrl) setBaseUrl(p.baseUrl)
    if (p.model) setModel(p.model)
    setAvailableModels([]); setTestOut(null)
  }

  const runTest = async () => {
    setBusyTest('test'); setTestOut(null)
    try { setTestOut({ ok: true, text: await testConnection(currentSettings()) }) }
    catch (e) { setTestOut({ ok: false, text: `فشل الاتصال: ${e instanceof Error ? e.message : String(e)}` }) }
    setBusyTest('')
  }
  const fetchModels = async () => {
    setBusyTest('models'); setTestOut(null)
    try {
      const ms = await listModels(currentSettings())
      setAvailableModels(ms)
      setTestOut({ ok: true, text: ms.length ? `وجدت ${ms.length} نموذجًا يعرضه المزوّد — اختر واحدًا من القائمة أدناه أو اكتبه يدويًا. (زر «اختبار الاتصال» وحده يتحقق من مفتاحك.)` : 'اتصلت بالمزوّد لكنه لم يُعد قائمة نماذج (بعض المزوّدين لا يدعم /models) — اكتب اسم النموذج يدويًا.' })
    } catch (e) { setTestOut({ ok: false, text: `تعذّر جلب النماذج: ${e instanceof Error ? e.message : String(e)}` }) }
    setBusyTest('')
  }

  const saveAll = () => {
    ctl.setUser({ name: name.trim() || ctl.user.name, email: email.trim() })
    ctl.setSettings(currentSettings())
    setSaved(true); setTimeout(() => setSaved(false), 2000)
  }
  const resetDemo = () => {
    if (!confirm('إعادة تعيين كل البيانات المحلية (المستندات والحساب والإعدادات)؟')) return
    ;['gamclone.projects.v1', 'gamclone.user.v1', 'gamclone.settings.v1', 'gamclone.draft', 'gamclone.livegen', 'gamclone.quality'].forEach(k => localStorage.removeItem(k))
    location.reload()
  }
  return (
    <main className="container" style={{ maxWidth: 760 }}>
      {sectionHead('الإعدادات', 'الحساب المحلي ونموذج الذكاء الاصطناعي الاختياري. المنصة مجانية بالكامل — كل شيء يُحفظ في متصفحك ولا يغادر جهازك.')}
      {saved && <div className="success-box" style={{ marginBottom: '1rem' }}><Check size={15} style={{ verticalAlign: 'middle' }} /> حُفظت الإعدادات.</div>}

      <div className="field"><label>الاسم</label><input className="input" value={name} onChange={e => setName(e.target.value)} /></div>
      <div className="field"><label>البريد الإلكتروني</label><input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} /></div>

      <h3 style={{ marginTop: '1.6rem' }}><KeyRound size={16} style={{ verticalAlign: 'middle' }} /> ربط نموذج ذكاء اصطناعي عبر API (اختياري)</h3>
      <p className="muted">
        المنصة تعمل فورًا بمحركها المحلي المجاني. وإن أردت نموذجًا حقيقيًا اختر مزوّدًا — مجانيًا أو محليًا أو مدفوعًا — وضع مفتاحك:
        الطلبات تخرج من متصفحك مباشرة إلى المزوّد المختار. المنصة نفسها لا تتقاضى شيئًا؛ وأي تكلفة تكون وفق تعرفة المزوّد على حسابه لديه.
      </p>
      <div className="field"><label>مزود الذكاء الاصطناعي ({AI_PROVIDERS.length} مزوّدًا — اختر ما يناسبك؛ المجاني والمحلي متاحان للجميع)</label>
        <div className="chip-row" style={{ marginTop: 0 }}>
          <button className={`chip ${tierFilter === 'all' ? 'active' : ''}`} onClick={() => setTierFilter('all')}>كل المزودين</button>
          <button className={`chip ${tierFilter === 'free' ? 'active' : ''}`} onClick={() => setTierFilter('free')}>مجاني ومحلي فقط ({AI_PROVIDERS.filter(isFreeOrLocal).length})</button>
        </div>
        <select className="select" value={providerId} aria-label="مزود الذكاء الاصطناعي" onChange={e => pickProvider(e.target.value)}>
          {!shownProviders.some(p => p.id === providerId) && <option value={providerId}>{provider.nameAr} — {provider.tier}</option>}
          {shownProviders.map(p => (
            <option key={p.id} value={p.id}>{p.nameAr} — {p.tier}</option>
          ))}
        </select>
        <p style={{ marginTop: '.5rem' }}>
          <span className="badge">{provider.nameEn}</span>{' '}
          <span className="badge" style={{ color: provider.tier.includes('مجاني') ? '#8fe3bb' : 'var(--muted)' }}>{provider.tier}</span>{' '}
          {keyUrl && <a className="badge" href={keyUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>احصل على مفتاح من الموقع الرسمي ↗</a>}
        </p>
        <p className="muted" style={{ fontSize: '.85rem' }}>{provider.noteAr}</p>
      </div>
      <div className="field"><label>Base URL</label><input className="input" dir="ltr" value={baseUrl} onChange={e => setBaseUrl(e.target.value)} placeholder="https://api.openai.com/v1" /></div>
      <div className="field"><label>API Key {provider.requiresKey ? '' : '(لا يحتاج المزوّد المحلي مفتاحًا)'}</label>
        <input className="input" dir="ltr" type="password" value={apiKey} disabled={!provider.requiresKey}
          onChange={e => setApiKey(e.target.value)} placeholder={provider.requiresKey ? 'sk-…' : '— بلا مفتاح —'} />
      </div>
      <div className="field"><label>Model</label><input className="input" dir="ltr" value={model} onChange={e => setModel(e.target.value)} placeholder={provider.model || 'اسم النموذج'} /></div>
      {availableModels.length > 0 && (
        <div className="field"><label>النماذج التي يعرضها المزوّد ({availableModels.length}) — اختر لتعبئته</label>
          <select className="select" dir="ltr" value="" onChange={e => { if (e.target.value) setModel(e.target.value) }}>
            <option value="">اختر نموذجًا…</option>
            {availableModels.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
      )}
      <div className="row" style={{ marginBottom: '1rem' }}>
        <button className="btn small" disabled={!!busyTest} onClick={() => void runTest()}>
          {busyTest === 'test' ? <Loader2 size={14} className="spin" /> : <PlugZap size={14} />} اختبار الاتصال
        </button>
        <button className="btn small" disabled={!!busyTest} onClick={() => void fetchModels()}>
          {busyTest === 'models' ? <Loader2 size={14} className="spin" /> : <ListChecks size={14} />} جلب النماذج المتاحة
        </button>
        <span className="muted" style={{ fontSize: '.82rem' }}>«اختبار الاتصال» يتحقق حيًّا: يجلب قائمة النماذج ثم يرسل رسالة قصيرة جدًا للنموذج المحدد (قد تستهلك رموزًا قليلة لدى المزود المدفوع) — بالقيم الحالية في الحقول دون حاجة للحفظ أولًا.</span>
      </div>
      {testOut && (testOut.ok
        ? <div className="success-box" style={{ marginBottom: '1rem' }}><Check size={15} style={{ verticalAlign: 'middle' }} /> {testOut.text}</div>
        : <div className="error-box" style={{ marginBottom: '1rem' }}>{testOut.text}</div>)}

      <div className="row">
        <button className="btn primary" onClick={saveAll}><Check size={15} /> حفظ الإعدادات</button>
        <span className="spacer" />
        <button className="btn danger" onClick={resetDemo}><RotateCcw size={14} /> إعادة تعيين البيانات المحلية</button>
      </div>
      <p className="muted" style={{ marginTop: '1.4rem', fontSize: '.85rem' }}>
        <Lock size={13} style={{ verticalAlign: 'middle' }} /> تنبيه: المفتاح يُحفظ نصيًا في localStorage — مناسب للاستخدام الشخصي على جهازك فقط.
      </p>
      <p className="muted" style={{ fontSize: '.85rem' }}>ثيمات متاحة: {THEMES.map(t => t.nameEn).join(' · ')}</p>
    </main>
  )
}
