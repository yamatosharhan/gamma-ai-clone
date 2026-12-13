import pptxgenjs from 'pptxgenjs'
import { Project, themeById } from './model'

const hex = (css: string) => css.replace('#', '')

// Real .pptx export with pptxgenjs (one slide per card).
export async function exportPptx(p: Project): Promise<void> {
  const theme = themeById(p.themeId)
  const pptx = new pptxgenjs()
  pptx.defineLayout({ name: 'WIDE', width: 13.33, height: 7.5 })
  pptx.layout = 'WIDE'
  pptx.title = p.title

  for (const card of p.cards) {
    const slide = pptx.addSlide()
    slide.background = { color: hex(theme.bg) }
    const isTitle = card.type === 'title'
    slide.addText(card.title, {
      x: 0.6, y: isTitle ? 2.6 : 0.5, w: 12.1, h: isTitle ? 1.4 : 1.1,
      fontSize: isTitle ? 44 : 32, bold: true, color: hex(theme.text), align: 'left', fontFace: 'Calibri',
    })
    let y = isTitle ? 4.2 : 1.9
    if (card.subtitle) {
      slide.addText(card.subtitle, { x: 0.6, y, w: 12.1, h: 0.5, fontSize: 16, color: hex(theme.accent), align: 'left' })
      y += 0.7
    }
    const lines: string[] = []
    if (card.quote) lines.push(`“${card.quote}” ${card.quoteAuthor ? '— ' + card.quoteAuthor : ''}`)
    card.body.forEach(b => lines.push(`•  ${b}`))
    if (card.stats) card.stats.forEach(s => lines.push(`•  ${s.value} — ${s.label}`))
    if (card.chart) card.chart.forEach(c => lines.push(`•  ${c.label}: ${c.value}`))
    if (lines.length) {
      slide.addText(lines.join('\n'), {
        x: 0.6, y, w: 12.1, h: 4.6, fontSize: card.type === 'quote' ? 22 : 18,
        color: hex(theme.muted), align: 'left', lineSpacingMultiple: 1.35, fontFace: 'Calibri',
      })
    }
    if (card.tableHead && card.tableRows) {
      slide.addText(
        [card.tableHead.join('   |   '), ...card.tableRows.map(r => r.join('   |   '))].join('\n'),
        { x: 0.6, y: Math.min(y + 1.6, 5.2), w: 12.1, h: 1.8, fontSize: 14, color: hex(theme.text), align: 'left' },
      )
    }
  }
  await pptx.writeFile({ fileName: `${p.title.replace(/[\\/:*?"<>|]/g, '-').slice(0, 60) || 'presentation'}.pptx` })
}
