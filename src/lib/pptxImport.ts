import JSZip from 'jszip'
import { Card, uid } from './model'

// ─────────────────────────────────────────────────────────────────────────────
// Import a real .pptx template (downloaded from Microsoft Create, Canva,
// Slidesgo, Envato, …) into editable cards. We unzip the package and read
// slide XML: paragraphs become bullet lines, the first text becomes the title.
// (Visual design of the source template is not carried over — text/layout
// become native cards you can restyle with our themes. Respect the source
// template's license for the content you import.)
// ─────────────────────────────────────────────────────────────────────────────

const decodeXml = (s: string) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&')

function slideParagraphs(xml: string): string[] {
  const paras: string[] = []
  const paraRe = /<a:p[\s>]([\s\S]*?)<\/a:p>/g
  let m: RegExpExecArray | null
  while ((m = paraRe.exec(xml))) {
    const texts = [...m[1].matchAll(/<a:t>([\s\S]*?)<\/a:t>/g)].map(t => decodeXml(t[1]))
    const line = texts.join('').replace(/\s+/g, ' ').trim()
    if (line) paras.push(line)
  }
  return paras
}

export async function parsePptxToCards(file: File): Promise<Card[]> {
  const zip = await JSZip.loadAsync(file)
  const slidePaths = Object.keys(zip.files)
    .filter(p => /^ppt\/slides\/slide\d+\.xml$/.test(p))
    .sort((a, b) => {
      const na = Number(a.match(/slide(\d+)\.xml/)![1])
      const nb = Number(b.match(/slide(\d+)\.xml/)![1])
      return na - nb
    })
  if (!slidePaths.length) throw new Error('لم أجد شرائح داخل الملف — تأكد أنه قالب PowerPoint صالح (.pptx).')

  const cards: Card[] = []
  for (let i = 0; i < slidePaths.length; i++) {
    const xml = await zip.files[slidePaths[i]].async('string')
    const lines = slideParagraphs(xml)
    const title = lines[0] ?? `شريحة ${i + 1}`
    const body = lines.slice(1)
    const card: Card = {
      id: uid(),
      type: i === 0 ? 'title' : body.length >= 3 ? 'bullets' : body.length === 2 ? 'twoColumn' : body.length === 1 ? 'text' : 'text',
      title,
      body: i === 0 ? body.slice(0, 1) : body.length ? body : ['(شريحة فارغة في القالب الأصلي — حرّرها هنا)'],
      seed: 31000 + i * 173,
    }
    if (i === 0 && lines.length > 1) card.subtitle = lines[1]
    if (i === 0) card.body = lines.slice(2, 3)
    cards.push(card)
  }
  return cards
}
