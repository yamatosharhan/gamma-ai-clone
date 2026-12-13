import { useState } from 'react'
import {
  Sparkles, Lightbulb, Palette, WandSparkles, Share2, ArrowLeft, ChevronDown,
  Globe, Search, LayoutTemplate, ListOrdered, PenLine, LayoutGrid, ImagePlus, ClipboardCheck, Rocket, Infinity as InfinityIcon,
} from 'lucide-react'
import { TOOL_CATALOG } from '../lib/tools'
import type { AppCtl } from '../App'
import { go, setDraft } from '../lib/router'
import { ProjectFormat, THEMES, themeById } from '../lib/model'
import { generateOffline } from '../lib/generator'
import CardView from '../components/CardView'

const FORMATS: { id: ProjectFormat; label: string }[] = [
  { id: 'presentation', label: 'عرض تقديمي' },
  { id: 'document', label: 'مستند' },
  { id: 'website', label: 'صفحة ويب' },
  { id: 'social', label: 'منشور تواصل اجتماعي' },
]

const FEATURES = [
  { icon: Lightbulb, title: 'توليد الأفكار (Brainstorm)', text: 'ابحث عن مصادر، لخّصها، وحوّلها إلى مخطط منظم قبل كتابة أي كلمة — تمامًا كما يفعل وكيل Gamma الذي لاحظناه يراجع مصادر الويب أولًا.' },
  { icon: Palette, title: 'التصميم (Design)', text: 'بطاقات مرنة تتبدل تخطيطاتها وألوانها وخطوطها بثيمات جاهزة، دون لمس النواة البرمجية أو الحاجة لمصمم.' },
  { icon: WandSparkles, title: 'الصقل (Refine)', text: 'حرّر أي بطاقة بدردشة الوكيل أو مباشرة على القماشة: اختصار، إعادة صياغة، تخطيطات، صور — دون إعادة توليد العرض كله. نموذج البطاقة الحقيقي في Gamma: عناصر (Items) داخل أعمدة.' },
  { icon: Share2, title: 'النشر والتوصيل (Connect)', text: 'شارك برابط، قدّم مباشرة، أو صدّر إلى PPTX / PDF / Markdown — مع واجهة API عامة للوكلاء والأنظمة.' },
]

const STEPS = [
  { t: 'البرومبت', d: 'اكتب طلبك بلغتك، اختر الصيغة وعدد البطاقات ومستوى الجودة (سريع / متوازن / أقصى جودة) — كلها مجانية بلا حدود.' },
  { t: 'بحث وزاوية (Setup)', d: 'يراجع الوكيل المصادر ويقترح زاوية/نبرة للعرض، فتختار قبل توليد المخطط — كما حدث في التجربة الحية.' },
  { t: 'المخطط (Plan)', d: 'عناوين ونقاط قابلة للتحرير والحذف والدمج وإعادة الترتيب، قبل توليد أي تصميم فعلي.' },
  { t: 'التوليد', d: 'لكل بطاقة: كتابة ← تصميم ← صقل ← صور، ثم مراجعة ذاتية للمسودة تُصلح نفسها قبل التسليم.' },
  { t: 'الاستلام', d: 'يُفتح المستند في المحرّر فورًا: حرّر، غيّر الثيم، قدّم، شارك، أو صدّر.' },
]

const sampleCards = generateOffline('فوائد القراءة اليومية للطلاب', 2)

const TOOL_ICONS = [Globe, Search, LayoutTemplate, ListOrdered, PenLine, LayoutGrid, ImagePlus, ClipboardCheck, Rocket]

export default function Landing({ ctl }: { ctl: AppCtl }) {
  const [prompt, setPrompt] = useState('')
  const [format, setFormat] = useState<ProjectFormat>('presentation')
  const [numCards, setNumCards] = useState(6)

  const start = () => {
    setDraft({ prompt: prompt.trim(), numCards, format, themeId: 'midnight' })
    go('#/create')
  }

  return (
    <main className="container">
      <section className="hero">
        <span className="badge"><Sparkles size={14} /> استنساخ نظيف (Clean-room) لوورك فلو Gamma.app</span>
        <h1>من برومبت واحد…<br />إلى عرضٍ تقديميٍّ جاهز للإقناع</h1>
        <p className="lead">
          هذا المشروع ثمرة دراسة ميدانية حية لمنصة gamma.app ثم إعادة بناء سير عملها من الصفر:
          وكيل يبحث ويراجع المصادر، مخطط أولًا، بطاقات تتولد ذاتيًا، ثيمات، تقديم، تصدير ومشاركة.
        </p>

        <div className="prompt-box">
          <textarea
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="جرّب: «أنشئ عرضاً من 5 شرائح عن فوائد القراءة اليومية للطلاب» — أو «Pitch deck لشركة ناشئة في التقنية الصحية»"
            aria-label="رسالتك إلى الوكيل"
          />
          <div className="row">
            <div className="chip-row" style={{ marginTop: 0 }}>
              {FORMATS.map(f => (
                <button key={f.id} className={`chip ${format === f.id ? 'active' : ''}`} onClick={() => setFormat(f.id)}>{f.label}</button>
              ))}
            </div>
            <span className="spacer" />
            <label className="row muted" style={{ fontSize: '.85rem' }}>
              البطاقات (بلا حد أقصى)
              <input className="input" type="number" min={1} step={1} style={{ width: 86, padding: '.3rem .5rem' }} value={numCards} aria-label="عدد البطاقات"
                onChange={e => { const v = parseInt(e.target.value, 10); setNumCards(Number.isNaN(v) ? 0 : v) }}
                onBlur={() => setNumCards(n => Math.max(1, Math.floor(n) || 1))} />
            </label>
            <button className="btn primary" onClick={start}><Sparkles size={16} /> توليد <ArrowLeft size={15} /></button>
          </div>
        </div>
        <p style={{ marginTop: '.9rem' }}>
          <span className="free-badge"><InfinityIcon size={15} /> مجاني بالكامل — بلا خطط أو أرصدة أو حدود استخدام</span>
          <span className="muted" style={{ fontSize: '.85rem', marginInlineStart: '.6rem' }}>يعمل فورًا دون أي مفتاح API.</span>
        </p>
      </section>

      <section className="section">
        <h2>كيف يعمل؟ — سير العمل المرصود حيًّا</h2>
        <p className="sub">خمس مراحل، مطابقة لما وثّقناه في التجربة الحية على gamma.app (انظر STUDY.md).</p>
        <div className="steps">
          {STEPS.map((s, i) => (
            <div key={s.t} className="step-card">
              <div className="step-num">{i + 1}</div>
              <b>{s.t}</b>
              <p>{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>أركان المنتج الأربعة</h2>
        <p className="sub">كما يقدّمها Gamma: Brainstorm / Design / Refine / Connect.</p>
        <div className="grid-cards">
          {FEATURES.map(f => (
            <div key={f.title} className="feature-card">
              <f.icon size={26} style={{ color: 'var(--accent)' }} />
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section" id="tools">
        <h2>الأدوات التي يعمل بها الوكيل</h2>
        <p className="sub">درسناها من سير عمل Gamma الحقيقي (بحث، قوالب، تخطيط، كتابة، صور، مراجعة ذاتية، نشر) ونفّذناها أدوات فعلية داخل المنصة — تراها تعمل حيًّا أثناء إنشاء مستندك خطوة بخطوة.</p>
        <div className="grid-cards">
          {TOOL_CATALOG.map((t, i) => {
            const Icon = TOOL_ICONS[i] ?? Sparkles
            return (
              <div key={t.id} className="feature-card">
                <Icon size={24} style={{ color: 'var(--accent)' }} />
                <h3>{t.nameAr} <span className="muted" style={{ fontSize: '.72rem', direction: 'ltr' }}>{t.nameEn}</span></h3>
                <p>{t.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      <section className="section">
        <h2>ثيمات «بطاقات» حقيقية</h2>
        <p className="sub">نفس المحتوى بست هويات بصرية — بدّل الثيم في المحرّر وستتغير كل البطاقات فورًا.</p>
        <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))' }}>
          {THEMES.map(t => (
            <div key={t.id}>
              <CardView card={sampleCards[1]} theme={t} index={1} />
              <p className="muted" style={{ fontSize: '.85rem', marginTop: '-.4rem' }}>{t.nameAr} · {t.nameEn}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ margin: 0 }}>أحدث مستنداتك</h2>
            <p className="muted" style={{ margin: '.3rem 0 0' }}>{themeById(ctl.projects[0]?.themeId ?? 'midnight').nameAr} — جرّب فتح المحرّر من لوحة التحكم.</p>
          </div>
          <button className="btn" onClick={() => go('#/app')}>فتح لوحة التحكم <ChevronDown size={15} style={{ transform: 'rotate(-90deg)' }} /></button>
        </div>
      </section>

      <footer className="footer section">
        <div className="row">
          <span>Gamma Clone — إعادة بناء تعليمية نظيفة من دراسة ميدانية. ليست منتج Gamma الرسمي.</span>
          <span className="row">
            <a href="#/templates">القوالب</a> · <a href="#/api-docs">API</a> · <a href="#/app">لوحة التحكم</a>
          </span>
        </div>
      </footer>
    </main>
  )
}
