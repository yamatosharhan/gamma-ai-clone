import pptxgenjs from 'pptxgenjs'
import { writeFileSync } from 'node:fs'

const pptx = new pptxgenjs()
pptx.defineLayout({ name: 'WIDE', width: 13.33, height: 7.5 })
pptx.layout = 'WIDE'

const s1 = pptx.addSlide()
s1.addText('قالب خارجي تجريبي للاستيراد', { x: 0.5, y: 2, w: 12, h: 1.2, fontSize: 40, bold: true })
s1.addText('نُزّل من مصدر قوالب خارجي', { x: 0.5, y: 3.4, w: 12, h: 0.8, fontSize: 20 })

const s2 = pptx.addSlide()
s2.addText('النقاط الجوهرية', { x: 0.5, y: 0.4, w: 12, h: 1, fontSize: 32, bold: true })
s2.addText(['أول نقطة مهمة في القالب المستورد', 'ثاني نقطة تدعم الفكرة الأساسية', 'ثالث نقطة ختامية قابلة للتطبيق'].map(t => ({ text: t })), { x: 0.5, y: 1.8, w: 12, h: 4, fontSize: 20, breakLine: true })

const s3 = pptx.addSlide()
s3.addText('الخلاصة وخطة العمل', { x: 0.5, y: 0.4, w: 12, h: 1, fontSize: 32, bold: true })
s3.addText('نلخص القالب ونحوّله إلى بطاقات قابلة للتحرير داخل المنصة.', { x: 0.5, y: 1.8, w: 12, h: 2, fontSize: 20 })

const buf = await pptx.write({ outputType: 'nodebuffer' })
writeFileSync(new URL('./public/sample-import.pptx', import.meta.url), buf)
console.log('wrote public/sample-import.pptx', buf.length)
