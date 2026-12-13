import {
  Card,
  ChartItem,
  ChartKind,
  DiagramEdge,
  DiagramKind,
  DiagramNode,
  VisualScene,
} from './model'

// ─────────────────────────────────────────────────────────────────────────────
// Visual generation engine — deterministic illustrative images (SVG scenes),
// chart data, and geometric/interactive diagram data. Everything is created
// locally in the browser with no network dependency and no usage limits.
// ─────────────────────────────────────────────────────────────────────────────

export type VisualMode = 'auto' | 'rich' | 'text'
export type VisualCardKind = 'image' | 'chart' | 'diagram'

const mulberry32 = (seed: number) => {
  let s = (seed >>> 0) || 1
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const isArabicText = (t: string) => /[\u0600-\u06FF]/.test(t)

export function detectVisualScene(text: string): Exclude<VisualScene, 'auto'> {
  const t = text.toLowerCase()
  if (/ذكاء اصطناعي|تقنية|برمجة|بيانات|شبكة|software|tech|ai\b|data|network/.test(t)) return 'network'
  if (/قراءة|كتاب|تعليم|درس|مدرسة|طلاب|جامعة|education|reading|lesson|school|book/.test(t)) return 'education'
  if (/رياضة|صحة|جري|مشي|ماء|غذاء|health|sport|fitness|water|run/.test(t)) return 'health'
  if (/طبيعة|بيئة|غابة|جبل|شجرة|climate|nature|environment|forest|mountain/.test(t)) return 'nature'
  if (/سوق|مال|استثمار|شركة|أعمال|تسويق|market|business|finance|startup/.test(t)) return 'business'
  if (/مدينة|عمارة|مبنى|حي|city|urban|architecture|building/.test(t)) return 'city'
  return 'abstract'
}

function sceneMarkup(scene: Exclude<VisualScene, 'auto'>, rnd: () => number, a: string, b: string): string {
  const soft = 'rgba(255,255,255,.82)'
  if (scene === 'network') {
    const pts = Array.from({ length: 11 }, () => [90 + rnd() * 620, 55 + rnd() * 300])
    const links = pts.slice(1).map(([x2, y2], i) => `<line x1="${pts[i][0].toFixed(0)}" y1="${pts[i][1].toFixed(0)}" x2="${x2.toFixed(0)}" y2="${y2.toFixed(0)}" stroke="${soft}" stroke-width="3" opacity=".65"/>`).join('')
    const nodes = pts.map(([x, y], i) => `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${i % 4 === 0 ? 18 : 10}" fill="${i % 2 ? a : b}" stroke="#fff" stroke-width="4"/>`).join('')
    return `<g>${links}${nodes}<circle cx="400" cy="205" r="48" fill="none" stroke="#fff" stroke-width="4" opacity=".7"/><circle cx="400" cy="205" r="25" fill="#fff" opacity=".9"/></g>`
  }
  if (scene === 'education') {
    const lines = [0, 1, 2].map(i => `<path d="M ${190 + i * 8} ${205 + i * 42} q 85 -22 170 0" fill="none" stroke="${a}" stroke-width="7" stroke-linecap="round" opacity=".65"/><path d="M ${640 - i * 8} ${205 + i * 42} q -85 -22 -170 0" fill="none" stroke="${b}" stroke-width="7" stroke-linecap="round" opacity=".65"/>`).join('')
    return `<g><path d="M400 150 C330 105 230 105 145 145 L145 345 C230 305 330 305 400 350 C470 305 570 305 655 345 L655 145 C570 105 470 105 400 150 Z" fill="#fff" opacity=".94"/><path d="M400 150 L400 350" stroke="${a}" stroke-width="6"/>${lines}<circle cx="400" cy="92" r="27" fill="#fff" opacity=".85"/><path d="M382 92 l13 13 24-28" fill="none" stroke="${a}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></g>`
  }
  if (scene === 'business' || scene === 'city') {
    let x = 82
    const bars: string[] = []
    for (let i = 0; i < 8; i++) {
      const h = 105 + rnd() * 190
      const w = 58 + rnd() * 34
      const windows = Array.from({ length: 6 }, (_, k) => `<rect x="${(x + 10 + (k % 3) * 20).toFixed(0)}" y="${(365 - h + 24 + Math.floor(k / 3) * 52).toFixed(0)}" width="10" height="15" rx="2" fill="#fff" opacity="${0.45 + rnd() * 0.45}"/>`).join('')
      bars.push(`<rect x="${x.toFixed(0)}" y="${(365 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="7" fill="${i % 2 ? a : b}" opacity=".88"/>${windows}`)
      x += w + 16
    }
    return `<g>${bars.join('')}<rect x="55" y="360" width="690" height="8" rx="4" fill="#fff" opacity=".8"/><path d="M95 105 L190 55 L285 105" fill="none" stroke="${soft}" stroke-width="7" stroke-linecap="round"/><path d="M600 115 L690 65 L760 115" fill="none" stroke="${soft}" stroke-width="7" stroke-linecap="round"/></g>`
  }
  if (scene === 'nature') {
    return `<g><circle cx="${150 + rnd() * 80}" cy="105" r="48" fill="#fff" opacity=".9"/><path d="M0 330 L175 170 L315 330 Z" fill="${a}" opacity=".8"/><path d="M245 330 L430 135 L620 330 Z" fill="${b}" opacity=".85"/><path d="M380 185 L430 135 L480 185 L450 175 L430 200 L410 175 Z" fill="#fff" opacity=".9"/><path d="M0 365 Q230 300 430 355 T800 340 L800 450 L0 450 Z" fill="#fff" opacity=".22"/>${Array.from({ length: 7 }, (_, i) => `<g transform="translate(${80 + i * 96 + rnd() * 24} 345)"><path d="M0 -58 L24 0 L-24 0 Z" fill="#fff" opacity=".72"/><rect x="-4" y="0" width="8" height="22" fill="#fff" opacity=".7"/></g>`).join('')}</g>`
  }
  if (scene === 'health') {
    const pts = [90, 205, 320, 435, 550, 665].map((x, i) => `${x},${255 - Math.sin(i * 1.15) * 75 - rnd() * 18}`)
    return `<g><path d="M55 330 Q260 230 420 285 T760 205" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="2 22" stroke-linecap="round" opacity=".8"/><polyline points="${pts.join(' ')}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><circle cx="150" cy="125" r="34" fill="#fff" opacity=".9"/><circle cx="585" cy="110" r="24" fill="${b}" opacity=".9"/><path d="M640 300 c44-42 96-20 96 24 0 34-42 58-96 78-54-20-96-44-96-78 0-44 52-66 96-24Z" fill="#fff" opacity=".88" transform="translate(-35 -45) scale(.82)"/></g>`
  }
  const dots = Array.from({ length: 48 }, (_, i) => `<circle cx="${55 + (i % 8) * 98}" cy="${55 + Math.floor(i / 8) * 62}" r="5" fill="#fff" opacity=".45"/>`).join('')
  const shapes = Array.from({ length: 6 }, (_, i) => {
    const x = 105 + rnd() * 550, y = 75 + rnd() * 250, r = 32 + rnd() * 62
    return i % 3 === 0
      ? `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${(r * 1.5).toFixed(0)}" height="${r.toFixed(0)}" rx="14" fill="${i % 2 ? a : b}" opacity=".62" transform="rotate(${Math.round(rnd() * 50 - 25)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`
      : `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(0)}" fill="none" stroke="${i % 2 ? a : b}" stroke-width="16" opacity=".55"/>`
  }).join('')
  return `<g>${dots}${shapes}<path d="M90 355 Q400 235 710 355" fill="none" stroke="#fff" stroke-width="7" opacity=".75"/></g>`
}

/** A locally generated illustrative image (SVG data URI) — never needs a network call. */
export function illustrationURI(seed: number, accent: string, accent2: string, text = '', scene?: VisualScene): string {
  const rnd = mulberry32(seed * 9973 + 12345)
  const chosen = !scene || scene === 'auto' ? detectVisualScene(text) : scene
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${accent}"/><stop offset="1" stop-color="${accent2}"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/>${sceneMarkup(chosen, rnd, accent, accent2)}<rect x="36" y="404" width="728" height="4" rx="2" fill="#fff" opacity=".55"/></svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

export const inferChartKind = (text: string): ChartKind => {
  const t = text.toLowerCase()
  if (/حصة|توزيع|تركيبة|نسب|دائري|share|distribution|composition|percent/.test(t)) return 'donut'
  if (/اتجاه|تطو[رّ]|عبر الزمن|نمو|توقع|trend|growth|forecast|over time/.test(t)) return 'line'
  if (/تراكم|مساحة|cumulative|area/.test(t)) return 'area'
  return 'bar'
}

export function defaultChartData(seed: number, ar: boolean, text = '', kind?: ChartKind): ChartItem[] {
  const chartKind = kind ?? inferChartKind(text)
  const rnd = mulberry32(seed * 7919 + 104729)
  if (chartKind === 'donut') {
    const labels = ar ? ['الفئة الأولى', 'الفئة الثانية', 'الفئة الثالثة', 'أخرى'] : ['Category 1', 'Category 2', 'Category 3', 'Other']
    const weights = labels.map(() => 18 + rnd() * 42)
    const total = weights.reduce((a, b) => a + b, 0)
    return labels.map((label, i) => ({ label, value: Math.max(4, Math.round((weights[i] / total) * 100)) }))
  }
  const years = ar ? ['٢٠٢٣', '٢٠٢٤', '٢٠٢٥', '٢٠٢٦', '٢٠٢٧'] : ['2023', '2024', '2025', '2026', '2027']
  const labels = chartKind === 'bar' && ar ? ['الربع الأول', 'الربع الثاني', 'الربع الثالث', 'الربع الرابع'] : years
  let base = 34 + rnd() * 18
  return labels.map(label => {
    base += chartKind === 'bar' ? (rnd() * 22 - 5) : 9 + rnd() * 16
    return { label, value: Math.max(8, Math.round(base + rnd() * 9)) }
  })
}

export const inferDiagramKind = (text: string): DiagramKind => {
  const t = text.toLowerCase()
  if (/دورة|مستمر|حلقة|cycle|circular|continuous/.test(t)) return 'cycle'
  if (/هرم|طبقات|أولويات|pyramid|layers|priority/.test(t)) return 'pyramid'
  if (/مصفوفة|تحليل رباعي|swot|matrix|2×2|قوى|فرص/.test(t)) return 'matrix'
  if (/تقاطع|فين|venn|مشترك|overlap/.test(t)) return 'venn'
  if (/هيكل|شجرة|تنظيمي|فريق|tree|org chart|hierarchy/.test(t)) return 'tree'
  if (/محور|منظومة|مركزي|نظام بيئي|hub|ecosystem|center/.test(t)) return 'hub'
  return 'flow'
}

const node = (id: string, label: string, detail = ''): DiagramNode => ({ id, label, detail: detail || undefined })

export function defaultDiagramEdges(kind: DiagramKind, nodes: DiagramNode[]): DiagramEdge[] {
  if (nodes.length < 2) return []
  if (kind === 'flow' || kind === 'pyramid') return nodes.slice(0, -1).map((n, i) => ({ from: n.id, to: nodes[i + 1].id }))
  if (kind === 'cycle') return nodes.map((n, i) => ({ from: n.id, to: nodes[(i + 1) % nodes.length].id }))
  if (kind === 'hub' || kind === 'tree') return nodes.slice(1).map(n => ({ from: nodes[0].id, to: n.id }))
  if (kind === 'venn') return [{ from: nodes[0].id, to: nodes[1]?.id ?? nodes[0].id }, { from: nodes[1]?.id ?? nodes[0].id, to: nodes[2]?.id ?? nodes[0].id }, { from: nodes[2]?.id ?? nodes[0].id, to: nodes[0].id }]
  return []
}

export function defaultDiagramData(kind: DiagramKind, ar: boolean, title = '', brief = ''): { nodes: DiagramNode[]; edges: DiagramEdge[] } {
  const t = `${title} ${brief}`
  let nodes: DiagramNode[]
  if (kind === 'cycle') nodes = ar ? [
    node('n1', 'رصد الواقع', 'اجمع المعلومات والمؤشرات الحالية'),
    node('n2', 'التخطيط', 'حدّد الهدف والخطوات والمسؤوليات'),
    node('n3', 'التنفيذ', 'طبّق الخطة وراقب التقدم'),
    node('n4', 'القياس', 'قارن النتائج بالمؤشرات'),
    node('n5', 'التحسين', 'عدّل وابدأ دورة جديدة'),
  ] : [
    node('n1', 'Observe', 'Gather current data and signals'),
    node('n2', 'Plan', 'Set the goal, steps and owners'),
    node('n3', 'Execute', 'Apply the plan and track progress'),
    node('n4', 'Measure', 'Compare results with indicators'),
    node('n5', 'Improve', 'Adjust and start the next cycle'),
  ]
  else if (kind === 'pyramid') nodes = ar ? [
    node('n1', 'الرؤية', 'الوجهة النهائية التي نتحرك نحوها'),
    node('n2', 'الأهداف', 'نتائج قابلة للقياس'),
    node('n3', 'الخطط', 'مبادرات ومشاريع داعمة'),
    node('n4', 'التنفيذ', 'مهام يومية ومسؤوليات واضحة'),
  ] : [
    node('n1', 'Vision', 'The destination we move toward'),
    node('n2', 'Goals', 'Measurable outcomes'),
    node('n3', 'Plans', 'Supporting initiatives'),
    node('n4', 'Execution', 'Daily tasks and clear owners'),
  ]
  else if (kind === 'matrix') nodes = /swot|تحليل رباعي|قوة|ضعف/i.test(t) ? (ar ? [
    node('n1', 'نقاط القوة', 'مزايا داخلية يمكن البناء عليها'),
    node('n2', 'الفرص', 'عوامل خارجية قابلة للاستثمار'),
    node('n3', 'نقاط الضعف', 'فجوات داخلية تحتاج معالجة'),
    node('n4', 'التهديدات', 'مخاطر خارجية تستدعي استعدادًا'),
  ] : [
    node('n1', 'Strengths', 'Internal advantages to build on'),
    node('n2', 'Opportunities', 'External factors to invest in'),
    node('n3', 'Weaknesses', 'Internal gaps to address'),
    node('n4', 'Threats', 'External risks to prepare for'),
  ]) : (ar ? [
    node('n1', 'أثر مرتفع · جهد منخفض', 'ابدأ بها فورًا'),
    node('n2', 'أثر مرتفع · جهد مرتفع', 'خطط لها على مراحل'),
    node('n3', 'أثر منخفض · جهد منخفض', 'نفّذها عند توفر الوقت'),
    node('n4', 'أثر منخفض · جهد مرتفع', 'راجع أولويتها'),
  ] : [
    node('n1', 'High impact · Low effort', 'Start immediately'),
    node('n2', 'High impact · High effort', 'Plan in phases'),
    node('n3', 'Low impact · Low effort', 'Do when time allows'),
    node('n4', 'Low impact · High effort', 'Reconsider priority'),
  ])
  else if (kind === 'venn') nodes = ar ? [
    node('n1', 'الجمهور', 'احتياجات من نخاطبهم'),
    node('n2', 'المحتوى', 'القيمة التي نقدمها'),
    node('n3', 'الأثر', 'النتيجة التي نريد تغييرها'),
  ] : [
    node('n1', 'Audience', 'The people we serve'),
    node('n2', 'Content', 'The value we offer'),
    node('n3', 'Impact', 'The outcome we want to change'),
  ]
  else if (kind === 'tree') nodes = ar ? [
    node('n1', title ? title.slice(0, 34) : 'القيادة', 'المسؤولية العامة والقرارات'),
    node('n2', 'المنتج', 'التطوير والجودة'),
    node('n3', 'التسويق', 'النمو والجمهور'),
    node('n4', 'العمليات', 'التنفيذ والمتابعة'),
    node('n5', 'التمويل', 'الموارد والاستدامة'),
  ] : [
    node('n1', title ? title.slice(0, 34) : 'Leadership', 'Overall ownership and decisions'),
    node('n2', 'Product', 'Development and quality'),
    node('n3', 'Marketing', 'Growth and audience'),
    node('n4', 'Operations', 'Delivery and follow-up'),
    node('n5', 'Finance', 'Resources and sustainability'),
  ]
  else if (kind === 'hub') nodes = ar ? [
    node('n1', title ? title.slice(0, 30) : 'الفكرة المركزية', 'النواة التي تربط كل العناصر'),
    node('n2', 'الجمهور', 'لمن صُمم الحل؟'),
    node('n3', 'المحتوى', 'ماذا نقدم؟'),
    node('n4', 'التقنية', 'كيف ننفّذه؟'),
    node('n5', 'القياس', 'كيف نعرف أنه نجح؟'),
  ] : [
    node('n1', title ? title.slice(0, 30) : 'Core idea', 'The center connecting everything'),
    node('n2', 'Audience', 'Who is this for?'),
    node('n3', 'Content', 'What do we offer?'),
    node('n4', 'Technology', 'How do we deliver it?'),
    node('n5', 'Measurement', 'How do we know it works?'),
  ]
  else nodes = ar ? [
    node('n1', 'البداية', 'حدّد الهدف والسياق'),
    node('n2', 'التحليل', 'اجمع الأدلة والخيارات'),
    node('n3', 'التصميم', 'رتّب الحل والخطوات'),
    node('n4', 'التنفيذ', 'طبّق وتابع بمرونة'),
    node('n5', 'التقييم', 'قِس النتيجة وحسّن'),
  ] : [
    node('n1', 'Start', 'Define goal and context'),
    node('n2', 'Analyze', 'Gather evidence and options'),
    node('n3', 'Design', 'Structure the solution'),
    node('n4', 'Execute', 'Apply and monitor'),
    node('n5', 'Evaluate', 'Measure and improve'),
  ]
  return { nodes, edges: defaultDiagramEdges(kind, nodes) }
}

const shorten = (s: string, max = 46) => {
  const clean = s.replace(/\s+/g, ' ').trim()
  return clean.length > max ? clean.slice(0, max - 1).trim() + '…' : clean
}

export function diagramForCard(card: Card, prompt = ''): { kind: DiagramKind; nodes: DiagramNode[]; edges: DiagramEdge[] } {
  const text = [prompt, card.title, card.subtitle ?? '', ...card.body].join(' ')
  const kind = card.diagramKind ?? inferDiagramKind(text)
  const existing = (card.diagramNodes ?? []).filter(n => n.label?.trim())
  if (existing.length >= 2) {
    const nodes = existing.map((n, i) => ({ ...n, id: n.id || `n${i + 1}`, label: n.label.trim() }))
    const validEdges = (card.diagramEdges ?? []).filter(e => nodes.some(n => n.id === e.from) && nodes.some(n => n.id === e.to))
    return { kind, nodes, edges: validEdges.length ? validEdges : defaultDiagramEdges(kind, nodes) }
  }
  if (card.body.length >= 3 && (kind === 'flow' || kind === 'hub' || kind === 'tree')) {
    const nodes = card.body.slice(0, 5).map((b, i) => node(`n${i + 1}`, shorten(b.split(/[:：—-]/)[0] || b, 38), shorten(b, 90)))
    if (nodes.length >= 3) return { kind, nodes, edges: defaultDiagramEdges(kind, nodes) }
  }
  const generated = defaultDiagramData(kind, isArabicText(text), card.title, card.body[0] ?? '')
  return { kind, ...generated }
}

/** Fill any missing chart/diagram/image data so a visual card is always renderable. */
export function ensureVisualData(card: Card, prompt = ''): Card {
  const ar = isArabicText([prompt, card.title, ...card.body].join(' '))
  const next: Card = {
    ...card,
    body: [...card.body],
    stats: card.stats?.map(s => ({ ...s })),
    chart: card.chart?.map(c => ({ ...c })),
    diagramNodes: card.diagramNodes?.map(n => ({ ...n })),
    diagramEdges: card.diagramEdges?.map(e => ({ ...e })),
  }
  if (card.type === 'chart') {
    next.chartKind = card.chartKind ?? inferChartKind([card.title, ...card.body].join(' '))
    if (!next.chart || next.chart.length < 2 || next.chart.every(c => !Number.isFinite(c.value) || c.value === 0))
      next.chart = defaultChartData(card.seed, ar, card.title, next.chartKind)
  }
  if (card.type === 'diagram') {
    const d = diagramForCard(card, prompt)
    next.diagramKind = d.kind
    next.diagramNodes = d.nodes
    next.diagramEdges = d.edges
  }
  if (card.type === 'imageText' || card.type === 'title') {
    next.imagePrompt = card.imagePrompt?.trim() || [card.title, card.subtitle ?? '', card.body[0] ?? '', prompt].filter(Boolean).join(' — ')
    next.imageAlt = card.imageAlt?.trim() || next.imagePrompt
  }
  return next
}

export function applyVisualKind(card: Card, visualKind: VisualCardKind, prompt = ''): Card {
  const base = ensureVisualData(card, prompt)
  if (visualKind === 'image') {
    return {
      ...base,
      type: 'imageText',
      imagePrompt: base.imagePrompt || [base.title, base.body[0] ?? '', prompt].filter(Boolean).join(' — '),
      imageAlt: base.imageAlt || base.title,
      body: base.body.length ? base.body : [prompt ? `رسم توضيحي مستوحى من: ${prompt}` : 'رسم توضيحي يشرح البطاقة بصريًا.'],
    }
  }
  if (visualKind === 'chart') {
    const chartKind = base.chartKind ?? inferChartKind([base.title, ...base.body].join(' '))
    return {
      ...base,
      type: 'chart',
      chartKind,
      chart: base.chart && base.chart.length >= 2 ? base.chart : defaultChartData(base.seed, isArabicText([prompt, base.title].join(' ')), base.title, chartKind),
    }
  }
  const diagram = diagramForCard({ ...base, diagramNodes: base.diagramNodes?.length ? base.diagramNodes : undefined }, prompt)
  return { ...base, type: 'diagram', diagramKind: diagram.kind, diagramNodes: diagram.nodes, diagramEdges: diagram.edges }
}

export function visualDescription(card: Card): string {
  if (card.type === 'chart') return `رسم بياني تفاعلي (${card.chartKind ?? inferChartKind(card.title)}) ببيانات قابلة للتحرير`
  if (card.type === 'diagram') return `مخطط هندسي تفاعلي من نوع «${card.diagramKind ?? inferDiagramKind(card.title)}» بخطوات قابلة للتنقل`
  if (card.type === 'imageText' || card.type === 'title') return `صورة توضيحية مولّدة من وصف: ${card.imagePrompt || card.title}`
  if (card.type === 'stats') return 'بطاقة مؤشرات رقمية بصرية'
  return 'عنصر بصري داعم داخل التخطيط'
}

export function parseDiagramNodes(text: string, existing: DiagramNode[] = []): DiagramNode[] {
  return text.split('\n').map(line => line.trim()).filter(Boolean).map((line, i) => {
    const [label = '', detail = ''] = line.split(/\s+[—|]\s+|\s+-\s+/)
    return { id: existing[i]?.id ?? `n${i + 1}`, label: label.trim(), detail: detail.trim() || undefined }
  }).filter(n => n.label)
}

export function diagramNodesToText(nodes: DiagramNode[] = []): string {
  return nodes.map(n => (n.detail ? `${n.label} — ${n.detail}` : n.label)).join('\n')
}
