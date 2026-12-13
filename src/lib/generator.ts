import { AiSettings, Card, ChartKind, DiagramKind, uid } from './model'
import { chat } from './ai'
import {
  VisualMode,
  applyVisualKind,
  defaultChartData,
  defaultDiagramData,
  ensureVisualData,
  inferChartKind,
  inferDiagramKind,
  isArabicText,
} from './visuals'

// ─────────────────────────────────────────────────────────────────────────────
// Offline generation engine (deterministic, no API key needed).
// Mirrors Gamma's documented flow: prompt -> outline (cards) -> design -> build.
// If the user configures an OpenAI-compatible endpoint, `generateWithAi` is used
// instead and this engine remains the fallback.
// ─────────────────────────────────────────────────────────────────────────────

export interface OutlineItem { title: string; type: Card['type']; brief: string }
export type AiSettingsLike = AiSettings

const isArabic = (t: string) => /[\u0600-\u06FF]/.test(t)

function topicOf(prompt: string): string {
  const cleaned = prompt
    .replace(/(أريد|اريد|اصنع|أنشئ|انشئ|اعرض|عرض تقديمي عن|عرض عن|حول|about|create|make|generate|presentation on|deck on)/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return (cleaned || prompt).slice(0, 90)
}

type Intent = 'pitch' | 'lesson' | 'report' | 'launch' | 'business' | 'generic'

function intentOf(p: string): Intent {
  const t = p.toLowerCase()
  if (/مستثمر|pitch|تمويل|استثمار|شركة ناشئة|startup/.test(t)) return 'pitch'
  if (/درس|تعليم|معلم|طلاب|lesson|education|شرح/.test(t)) return 'lesson'
  if (/تقرير|تحليل|report|analysis|بحث|دراسة/.test(t)) return 'report'
  if (/إطلاق|launch|منتج جديد|product/.test(t)) return 'launch'
  if (/خطة (عمل|أعمال|تسويق)|business plan|marketing/.test(t)) return 'business'
  return 'generic'
}

function outlineAr(intent: Intent, topic: string): OutlineItem[] {
  const T = topic
  switch (intent) {
    case 'pitch': return [
      { title: T, type: 'title', brief: 'عنوان العرض وملخص من سطر واحد' },
      { title: 'المشكلة التي نحلّها', type: 'twoColumn', brief: 'ألم العميل وحجم السوق' },
      { title: 'الحل', type: 'imageText', brief: 'المنتج وكيف يعمل' },
      { title: 'السوق والفرصة', type: 'stats', brief: 'حجم السوق TAM/SAM/SOM' },
      { title: 'نموذج العمل والتدفق', type: 'diagram', brief: 'كيف تتحول القيمة إلى إيرادات في خطوات' },
      { title: 'خطة الوصول إلى السوق', type: 'timeline', brief: 'قنوات النمو' },
      { title: 'الفريق', type: 'bullets', brief: 'المؤسسون والخبرات' },
      { title: 'التوقعات المالية', type: 'chart', brief: 'اتجاه نمو الإيرادات ٣ سنوات' },
      { title: 'الطلب', type: 'quote', brief: 'ما الذي نطلبه من المستثمر' },
    ]
    case 'lesson': return [
      { title: T, type: 'title', brief: 'عنوان الدرس والصف المستهدف' },
      { title: 'أهداف التعلم', type: 'bullets', brief: 'ماذا سيعرف الطالب بعد الدرس' },
      { title: 'مقدمة وتمهيد', type: 'text', brief: 'ربط الدرس بالحياة اليومية' },
      { title: 'المفهوم الأساسي — مخطط توضيحي', type: 'diagram', brief: 'تفكيك المفهوم إلى خطوات مترابطة' },
      { title: 'نشاط تطبيقي', type: 'imageText', brief: 'تمرين جماعي أو فردي مع صورة توضيحية' },
      { title: 'تقويم الدرس', type: 'table', brief: 'أسئلة وملاحظات تقويمية' },
      { title: 'الواجب والتلخيص', type: 'bullets', brief: 'خلاصة وواجب منزلي' },
    ]
    case 'report': return [
      { title: `تقرير: ${T}`, type: 'title', brief: 'عنوان التقرير والفترة' },
      { title: 'الملخص التنفيذي', type: 'text', brief: 'أهم النتائج في فقرة' },
      { title: 'المنهجية — مخطط التدفق', type: 'diagram', brief: 'مصادر البيانات وخطوات التحليل بالتسلسل' },
      { title: 'النتائج الرئيسية', type: 'stats', brief: 'أرقام جوهرية' },
      { title: 'تحليل الاتجاهات', type: 'chart', brief: 'تطور المؤشرات عبر الزمن في رسم خطي تفاعلي' },
      { title: 'التوصيات', type: 'bullets', brief: 'خطوات عملية مقترحة' },
      { title: 'الخطوات القادمة', type: 'timeline', brief: 'جدول التنفيذ' },
    ]
    case 'launch': return [
      { title: `إطلاق: ${T}`, type: 'title', brief: 'اسم المنتج وشعاره' },
      { title: 'لماذا الآن؟', type: 'twoColumn', brief: 'فجوة السوق والتوقيت' },
      { title: 'مزايا المنتج', type: 'stats', brief: '٣ مزايا بأرقام' },
      { title: 'رحلة الجمهور المستهدف', type: 'diagram', brief: 'خطوات رحلة العميل من الاكتشاف إلى الولاء' },
      { title: 'تجربة المستخدم', type: 'imageText', brief: 'صورة توضيحية لرحلة العميل داخل المنتج' },
      { title: 'الأسعار والباقات', type: 'table', brief: 'مقارنة الباقات' },
      { title: 'خطة الإطلاق', type: 'timeline', brief: 'قبل/أثناء/بعد الإطلاق' },
    ]
    case 'business': return [
      { title: `خطة عمل: ${T}`, type: 'title', brief: 'نظرة عامة على المشروع' },
      { title: 'الرؤية والرسالة', type: 'quote', brief: 'بيان الرؤية' },
      { title: 'تحليل السوق', type: 'twoColumn', brief: 'المنافسون والفرص' },
      { title: 'المنتج والخدمات', type: 'bullets', brief: 'العرض الأساسي' },
      { title: 'تحليل SWOT — مصفوفة تفاعلية', type: 'diagram', brief: 'مصفوفة القوى والضعف والفرص والتهديدات' },
      { title: 'التسويق والمبيعات', type: 'timeline', brief: 'قنوات الوصول' },
      { title: 'المالية', type: 'chart', brief: 'التكاليف والإيرادات المتوقعة عبر الزمن' },
      { title: 'المخاطر والتخفيف', type: 'table', brief: 'مصفوفة المخاطر' },
    ]
    default: return [
      { title: T, type: 'title', brief: 'عنوان العرض' },
      { title: 'نظرة عامة', type: 'text', brief: 'ما سنتحدث عنه ولماذا' },
      { title: 'النقاط الجوهرية', type: 'bullets', brief: 'أهم ثلاث أفكار' },
      { title: 'أمثلة وأدلة', type: 'twoColumn', brief: 'أمثلة واقعية' },
      { title: 'أرقام مهمة', type: 'stats', brief: 'مؤشرات داعمة' },
      { title: 'الخلاصة', type: 'quote', brief: 'رسالة ختامية' },
      { title: 'أسئلة ونقاش', type: 'bullets', brief: 'دعوة للتفاعل' },
    ]
  }
}

function outlineEn(intent: Intent, topic: string): OutlineItem[] {
  const T = topic
  const map: Record<Intent, OutlineItem[]> = {
    pitch: [
      { title: T, type: 'title', brief: 'Deck title' }, { title: 'The Problem', type: 'twoColumn', brief: 'Customer pain' },
      { title: 'Our Solution', type: 'imageText', brief: 'Product overview' }, { title: 'Market Opportunity', type: 'stats', brief: 'TAM/SAM/SOM' },
      { title: 'Business Model', type: 'bullets', brief: 'Revenue model' }, { title: 'Go-To-Market', type: 'timeline', brief: 'Growth plan' },
      { title: 'Team', type: 'bullets', brief: 'Founders' }, { title: 'Financials', type: 'chart', brief: '3-year forecast' },
      { title: 'The Ask', type: 'quote', brief: 'Funding request' },
    ],
    lesson: [
      { title: T, type: 'title', brief: 'Lesson title' }, { title: 'Learning Goals', type: 'bullets', brief: 'Objectives' },
      { title: 'Introduction', type: 'text', brief: 'Hook' }, { title: 'Core Concept', type: 'twoColumn', brief: 'Explanation + example' },
      { title: 'Class Activity', type: 'imageText', brief: 'Practice' }, { title: 'Assessment', type: 'table', brief: 'Checks' },
      { title: 'Homework & Wrap-up', type: 'bullets', brief: 'Summary' },
    ],
    report: [
      { title: `Report: ${T}`, type: 'title', brief: 'Title & period' }, { title: 'Executive Summary', type: 'text', brief: 'Key findings' },
      { title: 'Methodology', type: 'bullets', brief: 'Data & method' }, { title: 'Key Results', type: 'stats', brief: 'Headline numbers' },
      { title: 'Trend Analysis', type: 'chart', brief: 'Trends over time' }, { title: 'Recommendations', type: 'bullets', brief: 'Next steps' },
    ],
    launch: [
      { title: `Launch: ${T}`, type: 'title', brief: 'Product name' }, { title: 'Why Now?', type: 'twoColumn', brief: 'Market gap' },
      { title: 'Product Highlights', type: 'stats', brief: 'Top benefits' }, { title: 'Who Is It For?', type: 'bullets', brief: 'Audience' },
      { title: 'Pricing', type: 'table', brief: 'Tiers' }, { title: 'Launch Plan', type: 'timeline', brief: 'Roadmap' },
    ],
    business: [
      { title: `Business Plan: ${T}`, type: 'title', brief: 'Overview' }, { title: 'Vision', type: 'quote', brief: 'Vision statement' },
      { title: 'Market Analysis', type: 'twoColumn', brief: 'SWOT' }, { title: 'Offer', type: 'bullets', brief: 'Product & services' },
      { title: 'Marketing', type: 'timeline', brief: 'Channels' }, { title: 'Financials', type: 'chart', brief: 'Forecast' },
    ],
    generic: [
      { title: T, type: 'title', brief: 'Title' }, { title: 'Overview', type: 'text', brief: 'Introduction' },
      { title: 'Key Points', type: 'bullets', brief: 'Main ideas' }, { title: 'Evidence', type: 'twoColumn', brief: 'Examples' },
      { title: 'Key Numbers', type: 'stats', brief: 'Metrics' }, { title: 'Conclusion', type: 'quote', brief: 'Closing message' },
      { title: 'Q&A', type: 'bullets', brief: 'Discussion' },
    ],
  }
  return map[intent]
}

export function buildOutline(prompt: string, numCards = 8): OutlineItem[] {
  const ar = isArabic(prompt)
  const topic = topicOf(prompt)
  const intent = intentOf(prompt)
  const base = ar ? outlineAr(intent, topic) : outlineEn(intent, topic)
  const n = Math.max(1, Math.floor(numCards) || base.length) // open-ended: no maximum number of cards
  const out = base.slice(0, n)
  // pad with a closing card if needed
  while (out.length < n) out.splice(out.length - 1, 0, ar
    ? { title: 'نقطة إضافية', type: 'bullets', brief: 'محتوى تكميلي' }
    : { title: 'Additional Point', type: 'bullets', brief: 'Supporting detail' })
  return out
}

function bulletsFor(title: string, ar: boolean, seed: number): string[] {
  if (ar) return [
    `${title}: نبدأ بتحديد الفكرة الأساسية بوضوح ثم نبني عليها خطوة بخطوة.`,
    'ندعم كل نقطة بدليل أو مثال عملي قصير يوضح الفكرة للقارئ.',
    'نختم بخلاصة عملية قابلة للتطبيق مباشرة.',
  ]
  void seed
  return [
    `${title}: start with the core idea, stated clearly in one line.`,
    'Support each point with a short, concrete example or data point.',
    'Close with an actionable takeaway the audience can use today.',
  ]
}

export function cardsFromOutline(outline: OutlineItem[], prompt: string): Card[] {
  const ar = isArabic(prompt)
  return outline.map((o, i) => {
    const seed = 1000 + i * 137 + prompt.length * 31
    const c: Card = { id: uid(), type: o.type, title: o.title, body: [], seed }
    switch (o.type) {
      case 'title':
        c.subtitle = ar ? 'عرض تقديمي مُولّد بالذكاء الاصطناعي — عدّل أي بطاقة بحرية' : 'AI-generated presentation — edit any card freely'
        c.body = [o.brief]
        break
      case 'bullets':
        c.body = bulletsFor(o.title, ar, seed)
        break
      case 'text':
        c.body = ar
          ? [`يقدّم هذا القسم فكرة «${o.title}» في سياقها الكامل، مع ربطها بالهدف الرئيسي من العرض.`, `نركّز هنا على ${o.brief} بلغة واضحة وأمثلة قريبة من الجمهور.`]
          : [`This section frames “${o.title}” in full context and ties it back to the deck's goal.`, `Focus: ${o.brief} — in clear language with audience-relevant examples.`]
        break
      case 'twoColumn':
        c.body = ar
          ? ['الجانب الأيسر: الوضع الحالي والتحديات التي تواجه الجمهور.', 'الجانب الأيمن: الحل المقترح والنتائج المتوقعة.']
          : ["Left: today's situation and the audience's challenges.", 'Right: the proposed solution and expected outcomes.']
        break
      case 'stats':
        c.stats = ar
          ? [{ label: 'نمو السوق', value: '+٣٢٪' }, { label: 'رضا العملاء', value: '٩٤٪' }, { label: 'توفير الوقت', value: '٦ ساعات' }, { label: 'عائد الاستثمار', value: '٣.٥×' }]
          : [{ label: 'Market growth', value: '+32%' }, { label: 'Customer satisfaction', value: '94%' }, { label: 'Hours saved', value: '6h' }, { label: 'ROI', value: '3.5×' }]
        c.body = [o.brief]
        break
      case 'quote':
        c.quote = ar ? 'أفضل طريقة لعرض فكرة هي أن تجعلها بسيطة، وصادقة، ولا تُنسى.' : 'The best way to present an idea is to make it simple, honest, and unforgettable.'
        c.quoteAuthor = ar ? 'رسالة ختامية' : 'Closing message'
        c.body = [o.brief]
        break
      case 'imageText':
        c.body = ar
          ? ['صورة أو رسم يوضّح الفكرة بصريًا قبل قراءة النص.', 'يشرح النص المرافق كيف تتحول الفكرة إلى خطوة عملية.']
          : ['A visual that shows the idea before the text does.', 'The caption explains how the idea becomes a concrete next step.']
        break
      case 'chart':
        c.chart = [{ label: '2023', value: 40 }, { label: '2024', value: 62 }, { label: '2025', value: 81 }, { label: '2026', value: 100 }]
        c.body = [o.brief]
        break
      case 'timeline':
        c.body = ar
          ? ['المرحلة ٠١ — الإعداد وجمع المعلومات', 'المرحلة ٠٢ — التنفيذ والمتابعة', 'المرحلة ٠٣ — التقييم والتحسين المستمر']
          : ['Phase 01 — Prepare & gather inputs', 'Phase 02 — Execute & monitor', 'Phase 03 — Review & improve']
        break
      case 'table':
        c.tableHead = ar ? ['البند', 'الوصف', 'الحالة'] : ['Item', 'Description', 'Status']
        c.tableRows = ar
          ? [['البند الأول', 'وصف مختصر للبند الأول', 'مكتمل'], ['البند الثاني', 'وصف مختصر للبند الثاني', 'قيد التنفيذ'], ['البند الثالث', 'وصف مختصر للبند الثالث', 'مخطط']]
          : [['Item one', 'Short description of item one', 'Done'], ['Item two', 'Short description of item two', 'In progress'], ['Item three', 'Short description of item three', 'Planned']]
        c.body = [o.brief]
        break
      case 'diagram': {
        const d = defaultDiagramData(inferDiagramKind(o.brief), ar, o.title, o.brief)
        c.diagramKind = d.nodes.length >= 4 && /قوي|ضعف|فرص|تهديدات|swot/i.test(o.brief) ? 'matrix' : d.nodes.length >= 4 && /هرم|طبقات/i.test(o.brief) ? 'pyramid' : d.nodes.length >= 4 && /دورة|مستمر/i.test(o.brief) ? 'cycle' : 'flow'
        c.diagramNodes = d.nodes
        c.diagramEdges = d.edges
        c.body = [o.brief]
        break
      }
    }
    return c
  })
}

export function generateOffline(prompt: string, numCards = 8): Card[] {
  return cardsFromOutline(buildOutline(prompt, numCards), prompt)
}

// ── Optional real AI via any connected provider (see lib/ai.ts + aiProviders.ts) ──
export async function generateWithAi(prompt: string, numCards: number, s: AiSettings, outlineTitles?: string[]): Promise<Card[]> {
  const plan = outlineTitles && outlineTitles.length
    ? ` Follow this approved plan in order, one card per title, keeping each title: ${outlineTitles.map((t, i) => `${i + 1}) ${t}`).join('; ')}.`
    : ''
  const text = await chat(s, [
    { role: 'system', content: 'Return ONLY a JSON object (no markdown fences): {"cards":[{"type":"title|bullets|text|twoColumn|stats|quote|imageText|chart|timeline|table","title":"...","subtitle":"...","body":["..."],"stats":[{"label":"...","value":"..."}],"chart":[{"label":"...","value":10}],"quote":"...","quoteAuthor":"...","tableHead":["..."],"tableRows":[["..."]]}]}. ' + (isArabic(prompt) ? 'Write all content in Arabic, concise bullets.' : 'Write all content in English, concise bullets.') + plan },
    { role: 'user', content: `Create exactly ${numCards} cards for a presentation about: ${prompt}.${plan}` },
  ])
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start < 0 || end <= start) throw new Error('النموذج لم يُعد JSON صالحًا')
  const json = JSON.parse(text.slice(start, end + 1))
  const raw: any[] = Array.isArray(json.cards) ? json.cards : []
  if (!raw.length) throw new Error('النموذج لم يُعد أي بطاقات')
  const VALID: Card['type'][] = ['title', 'bullets', 'text', 'twoColumn', 'stats', 'quote', 'imageText', 'chart', 'timeline', 'table']
  return raw.map((r, i) => ({
    id: uid(),
    type: (VALID.includes(r.type) ? r.type : 'bullets') as Card['type'],
    title: String(r.title ?? `Slide ${i + 1}`),
    subtitle: r.subtitle ? String(r.subtitle) : undefined,
    body: Array.isArray(r.body) ? r.body.map(String) : [],
    stats: Array.isArray(r.stats) ? r.stats.map((x: any) => ({ label: String(x.label ?? ''), value: String(x.value ?? '') })) : undefined,
    chart: Array.isArray(r.chart) ? r.chart.map((x: any) => ({ label: String(x.label ?? ''), value: Number(x.value) || 0 })) : undefined,
    tableHead: Array.isArray(r.tableHead) ? r.tableHead.map(String) : undefined,
    tableRows: Array.isArray(r.tableRows) ? r.tableRows.map((row: any) => (Array.isArray(row) ? row.map(String) : [String(row)])) : undefined,
    quote: r.quote ? String(r.quote) : undefined,
    quoteAuthor: r.quoteAuthor ? String(r.quoteAuthor) : undefined,
    seed: 7000 + i * 211,
  }))
}

// (No credits/limits: the platform is entirely free.)
