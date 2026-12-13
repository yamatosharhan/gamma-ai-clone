import type { AiSettings } from './model'
import { kindOf, providerById } from './aiProviders'

// ─────────────────────────────────────────────────────────────────────────────
// Multi-provider AI client: OpenAI-compatible Chat Completions (most
// providers), Anthropic Messages, and Azure OpenAI deployments. Used by the
// generator; keys stay in the user's browser (localStorage) only.
// Robustness: per-request timeout (AbortController), one automatic retry on
// transient failures (network error / 429 / 5xx), and a real chat ping in
// testConnection so "success" means the selected model actually answered.
// ─────────────────────────────────────────────────────────────────────────────

export interface AiMessage { role: 'system' | 'user' | 'assistant'; content: string }

export interface ChatOptions {
  maxTokens?: number
  timeoutMs?: number
  retries?: number
}

const trimSlash = (u: string) => u.replace(/\/+$/, '')
const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms))

async function errorText(res: Response): Promise<string> {
  let detail = ''
  try {
    const t = await res.text()
    try {
      const j = JSON.parse(t)
      detail = j?.error?.message || j?.message || j?.detail || t.slice(0, 300)
    } catch { detail = t.slice(0, 300) }
  } catch { /* ignore */ }
  return `AI request failed (${res.status})${detail ? ': ' + detail : ''}`
}

async function fetchRobust(url: string, init: RequestInit, timeoutMs = 90_000, retries = 1): Promise<Response> {
  let lastErr: unknown
  for (let attempt = 0; attempt <= retries; attempt++) {
    const ctl = new AbortController()
    const timer = setTimeout(() => ctl.abort(), timeoutMs)
    try {
      const res = await fetch(url, { ...init, signal: ctl.signal })
      clearTimeout(timer)
      if ((res.status === 429 || res.status >= 500) && attempt < retries) {
        await sleep(700 * (attempt + 1))
        continue
      }
      return res
    } catch (e) {
      clearTimeout(timer)
      lastErr = e
      if (attempt < retries) { await sleep(700 * (attempt + 1)); continue }
      if (e instanceof DOMException && e.name === 'AbortError')
        throw new Error('انتهت مهلة الطلب إلى المزوّد — تحقق من Base URL وحجم الطلب ثم حاول مجددًا')
      const msg = e instanceof Error ? e.message : String(e)
      throw new Error(`تعذّر الاتصال بالخادم (${msg}) — تأكد أن Base URL صحيح وأن المزود/الخادم المحلي يعمل، ثم أعد المحاولة`)
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('فشل الطلب بعد إعادة المحاولة')
}

function openAiHeaders(s: AiSettings): Record<string, string> {
  const h: Record<string, string> = { 'Content-Type': 'application/json' }
  if (s.apiKey.trim()) h.Authorization = `Bearer ${s.apiKey.trim()}`
  if (s.providerId === 'openrouter') {
    h['HTTP-Referer'] = location.origin
    h['X-Title'] = 'Gamma Clone'
  }
  return h
}

export async function chat(s: AiSettings, messages: AiMessage[], temperature = 0.7, opts: ChatOptions = {}): Promise<string> {
  const kind = kindOf(s)
  const base = trimSlash(s.baseUrl.trim())
  if (!base) throw new Error('لم تُضبط Base URL — اختر مزوّدًا من الإعدادات أولًا')
  const timeoutMs = opts.timeoutMs ?? 90_000
  const retries = opts.retries ?? 1

  if (kind === 'anthropic') {
    const url = base.endsWith('/messages') ? base : `${base}/messages`
    const system = messages.filter(m => m.role === 'system').map(m => m.content).join('\n\n')
    const rest = messages.filter(m => m.role !== 'system')
    const res = await fetchRobust(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': s.apiKey.trim(),
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({ model: s.model.trim(), max_tokens: opts.maxTokens ?? 4096, temperature, system, messages: rest }),
    }, timeoutMs, retries)
    if (!res.ok) throw new Error(await errorText(res))
    const data = await res.json()
    const blocks = Array.isArray(data?.content) ? data.content : []
    const text = blocks.filter((b: any) => b?.type === 'text').map((b: any) => String(b.text ?? '')).join('')
    if (!text) throw new Error('لم يُعد النموذج أي نص')
    return text
  }

  if (kind === 'azure') {
    const deployment = encodeURIComponent(s.model.trim())
    const url = `${base}/openai/deployments/${deployment}/chat/completions?api-version=2024-10-21`
    const res = await fetchRobust(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'api-key': s.apiKey.trim() },
      body: JSON.stringify({ messages, temperature, ...(opts.maxTokens ? { max_tokens: opts.maxTokens } : {}) }),
    }, timeoutMs, retries)
    if (!res.ok) throw new Error(await errorText(res))
    const data = await res.json()
    return String(data?.choices?.[0]?.message?.content ?? '')
  }

  // OpenAI-compatible
  const url = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`
  const res = await fetchRobust(url, {
    method: 'POST',
    headers: openAiHeaders(s),
    body: JSON.stringify({ model: s.model.trim(), messages, temperature, ...(opts.maxTokens ? { max_tokens: opts.maxTokens } : {}) }),
  }, timeoutMs, retries)
  if (!res.ok) throw new Error(await errorText(res))
  const data = await res.json()
  return String(data?.choices?.[0]?.message?.content ?? '')
}

export async function listModels(s: AiSettings): Promise<string[]> {
  const kind = kindOf(s)
  const base = trimSlash(s.baseUrl.trim())
  if (!base) throw new Error('لم تُضبط Base URL بعد')

  if (kind === 'anthropic') {
    const res = await fetchRobust(`${base}/models`, {
      headers: { 'x-api-key': s.apiKey.trim(), 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
    }, 30_000, 1)
    if (!res.ok) throw new Error(await errorText(res))
    const data = await res.json()
    return (Array.isArray(data?.data) ? data.data : []).map((m: any) => String(m.id)).filter(Boolean)
  }

  if (kind === 'azure') {
    const res = await fetchRobust(`${base}/openai/models?api-version=2024-10-21`, { headers: { 'api-key': s.apiKey.trim() } }, 30_000, 1)
    if (!res.ok) throw new Error(await errorText(res))
    const data = await res.json()
    return (Array.isArray(data?.data) ? data.data : []).map((m: any) => String(m.id)).filter(Boolean)
  }

  const url = base.endsWith('/models') ? base : `${base}/models`
  const res = await fetchRobust(url, { headers: openAiHeaders(s) }, 30_000, 1)
  if (!res.ok) throw new Error(await errorText(res))
  const data = await res.json()
  return (Array.isArray(data?.data) ? data.data : []).map((m: any) => String(m.id)).filter(Boolean)
}

/**
 * Verifies a real end-to-end connection: (1) key/provider present, (2) models
 * listing when available, and (3) a tiny live chat ping against the SELECTED
 * model — so success means generation will actually work, not just that a
 * public /models endpoint answered.
 */
export async function testConnection(s: AiSettings): Promise<string> {
  const provider = providerById(s.providerId)
  if (provider.requiresKey && !s.apiKey.trim())
    throw new Error(`ضع مفتاح API الخاص بـ ${provider.nameAr} أولًا ثم اختبر — بدونه لا يمكن التحقق من حسابك.`)
  if (!s.baseUrl.trim()) throw new Error('لم تُضبط Base URL — اختر مزوّدًا من الإعدادات أولًا')

  let models: string[] | null = null
  let modelsErr = ''
  try { models = await listModels(s) } catch (e) { modelsErr = e instanceof Error ? e.message : String(e) }

  try {
    await chat(s, [{ role: 'user', content: 'ping — رد بكلمة ok فقط' }], 0, { maxTokens: 16, timeoutMs: 45_000, retries: 1 })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    throw new Error(
      `${models ? 'قائمة النماذج تعمل، لكن' : 'تعذّر جلب قائمة النماذج، و'}رسالة الاختبار للنموذج «${s.model.trim() || '(غير مضبوط)'}» فشلت: ${msg}` +
      `${modelsErr && models ? ` (تفاصيل القائمة: ${modelsErr})` : ''} — تحقق من اسم النموذج والمفتاح وحساب المزود.`,
    )
  }

  const where = provider.requiresKey ? 'لمفتاحك' : 'على جهازك المحلي'
  const modelsPart = models
    ? `المزوّد يعرض ${models.length} نموذجًا متاحًا ${where}${models.length ? ` (منها: ${models.slice(0, 3).join('، ')})` : ''}.`
    : 'تعذّر جلب قائمة النماذج (لا يدعمها المزوّد غالبًا)، لكن الاختبار الحي نجح.'
  return `اتصلت بـ ${provider.nameAr} بنجاح وتحققت من النموذج «${s.model.trim()}» برسالة تجريبية قصيرة. ${modelsPart}`
}
