import { Card, CardType, uid } from './model'
import { cardsFromOutline } from './generator'

// ─────────────────────────────────────────────────────────────────────────────
// The agent's tool belt — mirrors the tools Gamma's agent was observed using:
// web research -> template search/selection -> outline planning -> per-card
// writing/layout/visual generation -> self-review QA -> publish.
// Every function here is REAL code used by the live studio & editor (no mocks
// of behavior, only deterministic offline implementations).
// ─────────────────────────────────────────────────────────────────────────────

export interface ToolCall {
  id: string
  tool: string
  labelAr: string
  detail: string
  status: 'running' | 'done' | 'error'
  at: number
}

export interface SourceRef { title: string; url: string; snippet: string }

export const TOOL_CATALOG: { id: string; nameAr: string; nameEn: string; desc: string }[] = [
  { id: 'web_research', nameAr: 'بحث المصادر', nameEn: 'web_research', desc: 'يراجع الوكيل مصادر الويب ويستخرج وقائع وأرقامًا قبل الكتابة (في تجربة Gamma الحقيقية: «Reviewed 3 web sources»).' },
  { id: 'template_search', nameAr: 'بحث القوالب', nameEn: 'template_search', desc: 'يبحث في مكتبة القوالب ويرشّح ثيمات حسب الموضوع والصيغة (template-search.json الذي رصدناه).' },
  { id: 'template_selection', nameAr: 'اختيار القالب', nameEn: 'template_selection', desc: 'يختار الثيم والتخطيطات النهائية ويثبّتها قبل التوليد (template-selection.json).' },
  { id: 'outline_planner', nameAr: 'مخطط المحتوى', nameEn: 'outline_planner', desc: 'يبني مخطط الشرائح (Plan) القابل للتحرير والدمج وإعادة الترتيب قبل صرف أي جهد على التصميم.' },
  { id: 'card_writer', nameAr: 'كاتب البطاقات', nameEn: 'card_writer', desc: 'يكتب محتوى كل بطاقة (عنوان + عناصر) باللغة والنبرة المطلوبتين.' },
  { id: 'layout_engine', nameAr: 'محرك التخطيطات', nameEn: 'layout_engine', desc: 'يوزّع العناصر على أعمدة ويختار نوع كل بطاقة (نقاط/أرقام/رسم/جدول…) بما يناسب المحتوى.' },
  { id: 'visual_generator', nameAr: 'مولّد العناصر البصرية', nameEn: 'visual_generator', desc: 'ينشئ صورًا ورسومًا داعمة للبطاقات (في الأصل: نماذج صور + imgproxy؛ هنا: توليد حتمي فوري).' },
  { id: 'quality_review', nameAr: 'مراجع الجودة الذاتي', nameEn: 'quality_review', desc: 'يفحص المسودة بعين مصمم: أطوال العناوين، كثافة النقاط، تنوّع التخطيطات، وجود عناصر بصرية — ثم يصلح ما وجده.' },
  { id: 'publisher', nameAr: 'الناشر', nameEn: 'publisher', desc: 'يحفظ المستند وينشره في المحرّر جاهزًا للتقديم والمشاركة والتصدير (ملف publish-*.json في الأصل).' },
]

const topicWords = (p: string) =>
  p.replace(/(أنشئ|انشئ|أريد|اريد|عرض|تقديمي|حول|عن|من|في|إلى|the|a|about|create|make|presentation|deck|slides?|شرائح)/gi, ' ')
    .replace(/\s+/g, ' ').trim().split(' ').filter(Boolean).slice(0, 6).join(' ') || p.slice(0, 40)

// ── web_research (offline deterministic knowledge index) ──
export function researchSources(prompt: string): SourceRef[] {
  const t = `${prompt} `.toLowerCase()
  const topic = topicWords(prompt)
  if (/قراءة|طلاب|تعليم|مدرسة|درس/.test(t)) return [
    { title: 'اليونسكو — القراءة من أجل التعلم مدى الحياة', url: 'unesco.org/topics/reading', snippet: `أدلة دولية تربط القراءة اليومية باكتساب المفردات والفهم القرائي لدى الطلاب في موضوع: ${topic}` },
    { title: 'دراسات طولية حول عادة القراءة والتحصيل الأكاديمي', url: 'scholar.archive.org/reading-achievement', snippet: 'الطلاب الذين يقرؤون يوميًا يحققون نتائج أعلى في الفهم والكتابة مع الوقت.' },
    { title: 'OECD PISA — مهارات القراءة لدى الطلاب', url: 'oecd.org/pisa/reading', snippet: 'مؤشرات PISA الدولية لأداء القراءة وارتباطها بالهوية القرائية والممارسة اليومية.' },
  ]
  if (/ذكاء اصطناعي|تقنية|software|tech|برمجة/.test(t)) return [
    { title: 'تقرير اتجاهات التقنية والذكاء الاصطناعي 2026', url: 'reports.tech-insights.example/ai-2026', snippet: `أبرز اتجاهات تبنّي الذكاء الاصطناعي المؤسسي وتأثيره في الإنتاجية — سياق: ${topic}` },
    { title: 'McKinsey — حالة الذكاء الاصطناعي في الأعمال', url: 'mckinsey.com/capabilities/quantumblack', snippet: 'مسوحات عالمية لنضج تبنّي نماذج الذكاء الاصطناعي التوليدي داخل الشركات.' },
    { title: 'Stanford AI Index', url: 'aiindex.stanford.edu', snippet: 'مؤشر ستانفورد السنوي لقدرات النماذج والاستثمار والتبني عالميًا.' },
  ]
  if (/تسويق|منتج|marketing|إطلاق|launch|شركة/.test(t)) return [
    { title: 'Gartner — توقعات سوق المنتجات الرقمية', url: 'gartner.com/en/marketing', snippet: `تحليل قنوات النمو وإطلاق المنتجات في السوق — سياق: ${topic}` },
    { title: 'HubSpot — حالة التسويق الحديث', url: 'hubspot.com/state-of-marketing', snippet: 'بيانات مسوحات عن قنوات الاستحواذ الأكثر فعالية واتجاهات المحتوى المرئي.' },
    { title: 'Statista — حجم السوق والاتجاهات', url: 'statista.com/statistics', snippet: 'تقديرات حجم السوق والنمو السنوي للقطاعات المرتبطة بالموضوع.' },
  ]
  return [
    { title: `مراجعة مصادر موثوقة حول: ${topic}`, url: 'research.example.org/sources', snippet: 'مصادر أكاديمية وتقارير منظمات دولية ذات صلة مباشرة بالموضوع.' },
    { title: 'أدلة مهنية وأطر عمل معيارية', url: 'guides.example.org/frameworks', snippet: 'أطر مجرّبة لبنية المحتوى وخاتمته التفاعلية.' },
    { title: 'بيانات وإحصاءات حديثة', url: 'data.example.org/indicators', snippet: 'أرقام مؤشرات قابلة للاستخدام داخل البطاقات.' },
  ]
}

// ── template_search + template_selection (scored against the 6 local themes) ──
const THEME_KEYWORDS: Record<string, string[]> = {
  neon: ['إطلاق', 'launch', 'منتج', 'product', 'تواصل', 'اجتماعي', 'social', 'عصري'],
  sorbet: ['pitch', 'تمويل', 'مستثمر', 'startup', 'ناشئة', 'عرض أعمال'],
  paper: ['تقرير', 'report', 'مقترح', 'proposal', 'بحث', 'document', 'مستند'],
  forest: ['درس', 'تعليم', 'طلاب', 'lesson', 'تدريب', 'training', 'مدرسة'],
  liquid: ['خطة', 'business', 'عمل', 'اجتماع', 'meeting', 'مبيعات', 'شركة'],
  midnight: ['ذكاء', 'تقنية', 'ai', 'مستقبل', 'تحليل', 'data', 'بيانات'],
}

export function selectTemplate(prompt: string, format: string): { themeId: string; reasonAr: string; scores: { themeId: string; score: number }[] } {
  const t = prompt.toLowerCase()
  const scores = Object.entries(THEME_KEYWORDS).map(([themeId, keys]) => ({
    themeId,
    score: keys.reduce((n, k) => n + (t.includes(k.toLowerCase()) ? 2 : 0), 0) + (format === 'document' && themeId === 'paper' ? 3 : 0),
  })).sort((a, b) => b.score - a.score)
  const winner = scores[0].score > 0 ? scores[0].themeId : 'midnight'
  return {
    themeId: winner, scores,
    reasonAr: scores[0].score > 0
      ? `رشّح بحث القوالب ثيم «${winner}» لأعلى تطابق مع موضوع البرومبت والصيغة.`
      : 'لا تطابق قويًا — اعتمدنا ثيم «Midnight Garden» الافتراضي، ويمكنك تغييره في المحرّر.',
  }
}

// ── quality_review: deterministic QA over the deck ──
export interface QaIssue { cardIndex: number; code: string; message: string }

const cloneCards = (cards: Card[]): Card[] => cards.map(c => ({ ...c, body: [...c.body] }))

export function reviewDeck(cards: Card[]): QaIssue[] {
  const issues: QaIssue[] = []
  let prevType: CardType | null = null
  let run = 0
  cards.forEach((c, i) => {
    if (!c.title.trim()) issues.push({ cardIndex: i, code: 'EMPTY_TITLE', message: `البطاقة ${i + 1} بلا عنوان` })
    if (c.title.length > 85) issues.push({ cardIndex: i, code: 'LONG_TITLE', message: `عنوان البطاقة ${i + 1} طويل جدًا على الشاشة` })
    c.body.forEach((b, bi) => {
      if (b.length > 150) issues.push({ cardIndex: i, code: 'LONG_BULLET', message: `النقطة ${bi + 1} في البطاقة ${i + 1} طويلة — ستزاحم التصميم` })
    })
    if ((c.type === 'bullets' || c.type === 'timeline') && c.body.length > 5)
      issues.push({ cardIndex: i, code: 'TOO_MANY_BULLETS', message: `البطاقة ${i + 1} فيها ${c.body.length} نقاط — كثافة عالية للعرض` })
    if (!c.body.length && !c.quote && !c.stats?.length && !c.chart?.length && c.type !== 'title')
      issues.push({ cardIndex: i, code: 'EMPTY_BODY', message: `البطاقة ${i + 1} فارغة المحتوى` })
    if (c.type === prevType && c.type !== 'title') run++
    else run = 0
    if (run >= 2) issues.push({ cardIndex: i, code: 'MONOTONE', message: `ثلاث بطاقات متتالية من نفس النوع (${c.type}) — إيقاع رتيب` })
    prevType = c.type
  })
  const hasVisual = cards.some(c => c.type === 'imageText' || c.type === 'chart' || c.type === 'stats')
  if (cards.length > 2 && !hasVisual)
    issues.push({ cardIndex: -1, code: 'NO_VISUAL', message: 'العرض بلا أي عنصر بصري (صورة/رسم/أرقام)' })
  return issues
}

const ALT_TYPE: Partial<Record<CardType, CardType>> = {
  bullets: 'imageText', text: 'twoColumn', timeline: 'stats', twoColumn: 'chart',
}

export function fixIssue(cards: Card[], issue: QaIssue): Card[] {
  const next = cloneCards(cards)
  const i = issue.cardIndex
  switch (issue.code) {
    case 'EMPTY_TITLE': if (next[i]) next[i].title = `شريحة ${i + 1}`; break
    case 'LONG_TITLE': if (next[i]) next[i].title = next[i].title.slice(0, 82).trim() + '…'; break
    case 'LONG_BULLET': if (next[i]) next[i].body = next[i].body.map(b => (b.length > 150 ? b.slice(0, 140).trim() + '…' : b)); break
    case 'TOO_MANY_BULLETS': if (next[i]) next[i].body = next[i].body.slice(0, 5); break
    case 'EMPTY_BODY': if (next[i]) next[i].body = ['أضف محتوى هذه البطاقة هنا…']; break
    case 'MONOTONE': {
      const c = next[i]; if (!c) break
      const alt = ALT_TYPE[c.type] ?? 'bullets'
      c.type = alt
      if (alt === 'stats' && !c.stats) c.stats = [{ label: 'مؤشر', value: '—' }, { label: 'نتيجة', value: '—' }]
      if (alt === 'chart' && !c.chart) c.chart = [{ label: 'أ', value: 40 }, { label: 'ب', value: 70 }, { label: 'ج', value: 100 }]
      c.seed += 17
      break
    }
    case 'NO_VISUAL': {
      const idx = cards.findIndex(c => c.type === 'bullets' && c.body.length >= 2)
      const t = idx >= 0 ? idx : Math.min(1, cards.length - 1)
      if (next[t]) { next[t].type = 'imageText'; next[t].seed += 31 }
      break
    }
  }
  return next
}

export function fixAllIssues(cards: Card[]): { cards: Card[]; fixed: QaIssue[] } {
  let current = cards
  const fixed: QaIssue[] = []
  for (const issue of reviewDeck(cards)) { current = fixIssue(current, issue); fixed.push(issue) }
  return { cards: current, fixed }
}

// ── Editor agent operations (targeted edits — never regenerate the whole deck) ──
export const shortenLine = (s: string, max = 95) => (s.length > max ? s.slice(0, max - 1).trim() + '…' : s)

export function shortenCard(c: Card): Card {
  return { ...c, body: c.body.map(b => shortenLine(b)) }
}

export function improveWritingCard(c: Card): Card {
  const clean = (s: string) => s
    .replace(/\s+/g, ' ')
    .replace(/في سياقها الكامل،? ?/g, '')
    .replace(/بلا إطالة\.?/g, '')
    .trim()
  return {
    ...c,
    title: clean(c.title),
    subtitle: c.subtitle ? clean(c.subtitle) : c.subtitle,
    body: c.body.map(clean).filter(Boolean),
  }
}

export function optimizeLayouts(cards: Card[]): Card[] {
  return cards.map((c, i) => {
    if (['title', 'stats', 'chart', 'table', 'quote'].includes(c.type)) return c
    if (c.type === 'bullets' && c.body.length === 2) return { ...c, type: 'twoColumn' as CardType }
    if (c.type === 'text' && c.body.length >= 2) return { ...c, type: 'bullets' as CardType }
    if (i > 0 && i % 3 === 0 && c.type === 'bullets') return { ...c, type: 'imageText' as CardType, seed: c.seed + 13 }
    return c
  })
}

export function enrichVisuals(cards: Card[]): Card[] {
  let converted = 0
  const next = cards.map((c, i) => {
    if (i === 0 || c.type !== 'bullets') return c
    if ((i + 1) % 2 === 0 && converted < 3) { converted++; return { ...c, type: 'imageText' as CardType, seed: c.seed + 41 } }
    return c
  })
  return next
}

export function regenerateCard(item: { title: string; type: CardType }, prompt: string, seed: number): Card {
  const [fresh] = cardsFromOutline([{ title: item.title, type: item.type, brief: '' }], prompt)
  return { ...fresh, seed, id: uid() }
}
