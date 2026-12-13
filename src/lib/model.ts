// ── Core data model (mirrors Gamma's "card" concept, clean-room) ──
export type CardType =
  | 'title' | 'bullets' | 'text' | 'twoColumn' | 'stats' | 'quote' | 'imageText' | 'chart' | 'timeline' | 'table' | 'diagram'

export interface StatItem { label: string; value: string }
export interface ChartItem { label: string; value: number }

export type ChartKind = 'bar' | 'line' | 'donut' | 'area'
export type DiagramKind = 'flow' | 'cycle' | 'venn' | 'pyramid' | 'matrix' | 'tree' | 'hub'
export type VisualScene = 'auto' | 'network' | 'education' | 'business' | 'nature' | 'health' | 'city' | 'abstract'

export interface DiagramNode {
  id: string
  label: string
  detail?: string
}

export interface DiagramEdge {
  from: string
  to: string
  label?: string
}

export interface Card {
  id: string
  type: CardType
  title: string
  subtitle?: string
  notes?: string
  body: string[]        // paragraphs or bullet lines
  stats?: StatItem[]
  chart?: ChartItem[]
  tableHead?: string[]
  tableRows?: string[][]
  quote?: string
  quoteAuthor?: string
  seed: number          // deterministic visual seed
  image?: string        // user-uploaded/generated image (data URI or URL); falls back to generated visual
  imagePrompt?: string  // text prompt used to generate the illustrative image for this card
  imageAlt?: string     // accessible description of the generated/uploaded illustration
  visualScene?: VisualScene
  chartKind?: ChartKind
  diagramKind?: DiagramKind
  diagramNodes?: DiagramNode[]
  diagramEdges?: DiagramEdge[]
}

export type ProjectFormat = 'presentation' | 'document' | 'website' | 'social'

export interface Theme {
  id: string
  nameAr: string
  nameEn: string
  bg: string
  surface: string
  text: string
  muted: string
  accent: string
  accent2: string
  gradient: string
  dark: boolean
}

export interface Project {
  id: string
  title: string
  prompt: string
  format: ProjectFormat
  themeId: string
  cards: Card[]
  status?: 'generating' | 'ready'   // live-generation studio state inside the editor
  createdAt: number
  updatedAt: number
}

// The platform is completely free: no plans, credits or limits — just a local profile.
export interface UserProfile { name: string; email: string }
export interface AiSettings { baseUrl: string; apiKey: string; model: string; providerId?: string }

export const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36)

export const THEMES: Theme[] = [
  { id: 'midnight', nameAr: 'منتصف الليل', nameEn: 'Midnight Garden', bg: '#0d0f1e', surface: '#171a2e', text: '#f4f4fb', muted: '#a6a9c4', accent: '#8b7bff', accent2: '#4cc9f0', gradient: 'linear-gradient(135deg,#8b7bff,#4cc9f0)', dark: true },
  { id: 'sorbet', nameAr: 'سوربيه', nameEn: 'Sorbet Sprint', bg: '#fff7f2', surface: '#ffffff', text: '#221a2e', muted: '#6f6478', accent: '#ff6b9d', accent2: '#ff9e57', gradient: 'linear-gradient(135deg,#ff6b9d,#ff9e57)', dark: false },
  { id: 'liquid', nameAr: 'الزجاج السائل', nameEn: 'Liquid Glass', bg: '#eef6ff', surface: '#ffffff', text: '#0e2438', muted: '#5a7186', accent: '#2f7cff', accent2: '#28d3c6', gradient: 'linear-gradient(135deg,#2f7cff,#28d3c6)', dark: false },
  { id: 'forest', nameAr: 'الغابة الهادئة', nameEn: 'Quiet Forest', bg: '#0f1f16', surface: '#17301f', text: '#eef7ef', muted: '#9db8a4', accent: '#57cc99', accent2: '#ffd166', gradient: 'linear-gradient(135deg,#57cc99,#ffd166)', dark: true },
  { id: 'paper', nameAr: 'الورق الكلاسيكي', nameEn: 'Chronicle Paper', bg: '#fbf6ec', surface: '#fffdf7', text: '#2b2118', muted: '#77654e', accent: '#b5502a', accent2: '#2a6f5e', gradient: 'linear-gradient(135deg,#b5502a,#d9a441)', dark: false },
  { id: 'neon', nameAr: 'النيون الحضري', nameEn: 'Neon Urban', bg: '#12071f', surface: '#1d0b33', text: '#fdf4ff', muted: '#c3a6e8', accent: '#f72585', accent2: '#7209b7', gradient: 'linear-gradient(135deg,#f72585,#4cc9f0)', dark: true },
]

export const themeById = (id: string): Theme => THEMES.find(t => t.id === id) ?? THEMES[0]

export const CARD_TYPE_LABELS: Record<CardType, string> = {
  title: 'عنوان رئيسي',
  bullets: 'نقاط',
  text: 'نص',
  twoColumn: 'عمودان',
  stats: 'أرقام ومؤشرات',
  quote: 'اقتباس',
  imageText: 'صورة توضيحية + نص',
  chart: 'رسم بياني تفاعلي',
  timeline: 'خط زمني',
  table: 'جدول',
  diagram: 'مخطط هندسي تفاعلي',
}

export const CHART_KIND_LABELS: Record<ChartKind, string> = {
  bar: 'أعمدة',
  line: 'خط بياني',
  donut: 'دائري مجوّف',
  area: 'مساحة',
}

export const DIAGRAM_KIND_LABELS: Record<DiagramKind, string> = {
  flow: 'تدفق / خطوات',
  cycle: 'دورة متصلة',
  venn: 'تقاطع فين',
  pyramid: 'هرم طبقات',
  matrix: 'مصفوفة 2×2',
  tree: 'شجرة / هيكل',
  hub: 'محور مركزي',
}

export const VISUAL_SCENE_LABELS: Record<VisualScene, string> = {
  auto: 'تلقائي من الموضوع',
  network: 'شبكة وتقنية',
  education: 'تعليم وكتاب',
  business: 'أعمال ومدينة',
  nature: 'طبيعة وجبال',
  health: 'صحة وحركة',
  city: 'مدينة معمارية',
  abstract: 'تجريدي هندسي',
}

// Deterministic pseudo-visual (SVG data URI) — no network dependency.
export function visualURI(seed: number, a: string, b: string): string {
  let s = seed * 9301 + 49297
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280 }
  const circles = Array.from({ length: 7 }, () => {
    const cx = Math.round(rnd() * 800), cy = Math.round(rnd() * 450), r = 40 + Math.round(rnd() * 150)
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${rnd() > 0.5 ? a : b}" opacity="0.35"/>`
  }).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/>${circles}<rect x="40" y="340" width="720" height="3" fill="#fff" opacity="0.5"/></svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}
