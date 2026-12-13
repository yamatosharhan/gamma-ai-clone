// Local OpenAI-compatible stub for testing the AI-provider wiring without a
// real API key. Run: node server/openai-stub.mjs  →  http://127.0.0.1:8790/v1
// In Settings pick “Custom endpoint”, set Base URL to the line above, any key
// (e.g. test), model “stub-1”. Generation then returns cards stamped
// STUB-MODEL-OK so you can prove the platform really called this endpoint.
import http from 'node:http'

const PORT = 8790

function sendJson(res, code, obj) {
  const body = JSON.stringify(obj)
  res.writeHead(code, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-API-Key, api-key',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  })
  res.end(body)
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') return sendJson(res, 204, {})
  const url = new URL(req.url || '/', 'http://127.0.0.1')

  if (url.pathname.endsWith('/models') && req.method === 'GET') {
    return sendJson(res, 200, {
      object: 'list',
      data: [
        { id: 'stub-1', object: 'model', owned_by: 'gamma-clone-stub' },
        { id: 'stub-2', object: 'model', owned_by: 'gamma-clone-stub' },
      ],
    })
  }

  if (url.pathname.endsWith('/chat/completions') && req.method === 'POST') {
    let raw = ''
    req.on('data', c => { raw += c })
    req.on('end', () => {
      let parsed = {}
      try { parsed = JSON.parse(raw || '{}') } catch { /* ignore */ }
      const messages = Array.isArray(parsed.messages) ? parsed.messages : []
      const allText = messages.map(m => String(m.content ?? '')).join('\n')
      const isPing = messages.some(m => String(m.content ?? '').trim().toLowerCase().startsWith('ping'))
      if (isPing) {
        return sendJson(res, 200, { choices: [{ message: { role: 'assistant', content: 'ok' } }] })
      }
      const m = allText.match(/exactly\s+(\d+)\s+cards/i)
      const n = Math.max(1, Math.min(50, Number(m?.[1] || 3)))
      // Honor an approved plan if present: "1) Title; 2) Title; …"
      const planMatch = allText.match(/keeping each title:\s*([^\n]+)/i)
      const planTitles = planMatch
        ? planMatch[1].split(';').map(s => s.replace(/^\s*\d+\)\s*/, '').trim()).filter(Boolean)
        : []
      const cards = Array.from({ length: n }, (_, i) => ({
        type: i === 0 ? 'title' : 'bullets',
        title: planTitles[i] ? `STUB-MODEL-OK: ${planTitles[i]}` : `STUB-MODEL-OK بطاقة ${i + 1}`,
        subtitle: i === 0 ? 'وُلّدت عبر خادم Stub المحلي — تحقق حي من ربط API' : undefined,
        body: [
          'هذه البطاقة أتت فعليًا من نقطة النهاية المتصلة عبر API.',
          'غيّر Base URL إلى مزوّدك الحقيقي لتوليد المحتوى بنموذجك.',
        ],
      }))
      return sendJson(res, 200, {
        choices: [{ message: { role: 'assistant', content: JSON.stringify({ cards }) } }],
      })
    })
    return
  }

  if (url.pathname === '/health') return sendJson(res, 200, { ok: true, service: 'openai-stub' })
  return sendJson(res, 404, { error: { message: 'not found: ' + url.pathname } })
})

server.listen(PORT, '127.0.0.1', () => {
  console.log(`openai-stub listening on http://127.0.0.1:${PORT}/v1 (models: stub-1, stub-2)`)
})
