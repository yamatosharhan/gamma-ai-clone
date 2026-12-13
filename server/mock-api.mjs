// Mock of Gamma's Public API (https://public-api.gamma.app/v1.0) for local demos.
// Shapes mirror the documented contract observed at developers.gamma.app:
//   POST /v1.0/agent/generations            -> { generationId, status: "pending" }
//   GET  /v1.0/agent/generations/{id}       -> pending -> processing -> completed|failed
//   completed payload: gamma.gammaUrl, exportUrl, tools[]
// This clone is entirely free: no credits, plans or usage limits anywhere.
// Run: npm run mock-api   (port 8787, override with MOCK_PORT)
import { createServer } from 'node:http'

const PORT = Number(process.env.MOCK_PORT || 8787)
const jobs = new Map()
let seq = 0

const json = (res, status, obj, extra = {}) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*', ...extra })
  res.end(JSON.stringify(obj, null, 2))
}
const err = (res, status, code, message, extra) =>
  json(res, status, { error: { code, message, status }, status }, extra)

// Minimal deterministic outline (server-side mirror of the client offline engine).
function outlineFor(prompt, n) {
  const ar = /[\u0600-\u06FF]/.test(prompt)
  const titles = ar
    ? [prompt.slice(0, 60), 'نظرة عامة', 'النقاط الجوهرية', 'أمثلة وأدلة', 'أرقام مهمة', 'الخلاصة', 'أسئلة ونقاش']
    : [prompt.slice(0, 60), 'Overview', 'Key Points', 'Evidence', 'Key Numbers', 'Conclusion', 'Q&A']
  const out = titles.slice(0, Math.max(1, n))
  while (out.length < n) out.push(ar ? 'نقطة إضافية' : 'Additional Point')
  return out
}

function jobView(job) {
  const elapsed = Date.now() - job.createdAt
  let status = 'completed'
  if (elapsed < 2500) status = 'pending'
  else if (elapsed < 5000) status = 'processing'
  const view = {
    generationId: job.id, status, prompt: job.prompt, format: job.format,
    numCards: job.numCards, createdAt: new Date(job.createdAt).toISOString(),
  }
  if (status === 'processing') {
    view.step = elapsed < 3200 ? 'Writing' : elapsed < 4000 ? 'Painting' : elapsed < 4600 ? 'Polishing' : 'Adding images'
    view.progress = Math.min(95, Math.round((elapsed / 5000) * 100))
  }
  if (status === 'completed') {
    view.gamma = { gammaUrl: `https://gamma.app/docs/${job.id}` }
    view.exportUrl = `http://127.0.0.1:${PORT}/exports/${job.id}.md`
    view.free = true
    view.tools = ['web_research', 'template_selection', 'outline_planner', 'card_writer', 'layout_engine', 'visual_generator', 'quality_review', 'publisher']
    view.cards = outlineFor(job.prompt, job.numCards).map((title, i) => ({ index: i + 1, title }))
  }
  return view
}

const server = createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, X-API-KEY, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    }); return res.end()
  }
  const url = new URL(req.url, 'http://localhost')
  const path = url.pathname

  if (path === '/health') return json(res, 200, { ok: true, service: 'gamma-mock-api', port: PORT })

  // Auth: X-API-KEY required (401 mirrors real API). Any non-empty key works in mock.
  const apiKey = req.headers['x-api-key'] || ''
  if (path.startsWith('/v1.0/') && !apiKey) {
    return err(res, 401, 'invalid_api_key', 'Missing or invalid X-API-KEY header (expected sk-gamma-…)')
  }
  // No maximum number of cards: the platform is free and open-ended.

  if (req.method === 'POST' && path === '/v1.0/agent/generations') {
    let raw = ''
    req.on('data', c => (raw += c))
    req.on('end', () => {
      let body = {}
      try { body = JSON.parse(raw || '{}') } catch { return err(res, 400, 'invalid_request', 'Body must be valid JSON') }
      const prompt = String(body.prompt || '').trim()
      if (!prompt) return err(res, 400, 'invalid_request', 'Field "prompt" is required')
      const numCards = Math.max(1, Math.floor(Number(body.numCards || 8)) || 8)
      const active = [...jobs.values()].filter(j => Date.now() - j.createdAt < 5000).length
      if (active >= 50) {
        return err(res, 429, 'too_many_inflight_jobs',
          'Too many in-flight jobs right now. Retry in a few seconds.', { 'Retry-After': '5' })
      }
      const id = 'gen_' + (++seq).toString(36) + Date.now().toString(36)
      const job = { id, prompt, format: String(body.format || 'presentation'), numCards, exportAs: body.exportAs || null, createdAt: Date.now() }
      jobs.set(id, job)
      json(res, 202, { generationId: id, status: 'pending' })
    })
    return
  }

  const genMatch = path.match(/^\/v1\.0\/agent\/generations\/([\w-]+)$/)
  if (req.method === 'GET' && genMatch) {
    const job = jobs.get(genMatch[1])
    if (!job) return err(res, 404, 'generation_not_found', `No generation with id ${genMatch[1]}`)
    return json(res, 200, jobView(job))
  }

  if (req.method === 'GET' && path === '/v1.0/agent/generations') {
    return json(res, 200, { generations: [...jobs.values()].map(jobView) })
  }

  if (req.method === 'GET' && path === '/v1.0/workspace/me') {
    return json(res, 200, { workspaceId: 'mock-ws-001', name: 'Mock Workspace', free: true, limits: 'none' })
  }

  if (req.method === 'GET' && path === '/v1.0/themes') {
    return json(res, 200, { themes: ['Midnight Garden', 'Sorbet Sprint', 'Liquid Glass', 'Quiet Forest', 'Chronicle Paper', 'Neon Urban'] })
  }

  const exportMatch = path.match(/^\/exports\/([\w-]+)\.md$/)
  if (req.method === 'GET' && exportMatch) {
    const job = jobs.get(exportMatch[1])
    if (!job) return err(res, 404, 'generation_not_found', 'Unknown generation id')
    const md = [`# ${job.prompt}`, '', ...outlineFor(job.prompt, job.numCards).map((t, i) => `## ${i + 1}. ${t}\n`)].join('\n')
    res.writeHead(200, { 'Content-Type': 'text/markdown; charset=utf-8', 'Access-Control-Allow-Origin': '*' })
    return res.end(md)
  }

  err(res, 404, 'not_found', `No route for ${req.method} ${path}`)
})

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Gamma Mock Public API listening on http://127.0.0.1:${PORT}/v1.0`)
  console.log('Try: POST /v1.0/agent/generations  with header  X-API-KEY: sk-gamma-demo  then poll GET /v1.0/agent/generations/<id>')
})
