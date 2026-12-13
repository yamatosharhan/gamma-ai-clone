import type { AiSettings } from './model'

// ─────────────────────────────────────────────────────────────────────────────
// Provider presets for popular developer AI APIs — free tiers, paid APIs and
// local runtimes. The platform itself stays free; any charges are the user's
// own account with the provider they choose to connect.
// ─────────────────────────────────────────────────────────────────────────────

export type AiKind = 'openai' | 'anthropic' | 'azure'

export interface AiProvider {
  id: string
  nameAr: string
  nameEn: string
  kind: AiKind
  baseUrl: string
  model: string
  tier: 'مجاني' | 'مدفوع' | 'مجاني ومدفوع' | 'محلي مجاني'
  requiresKey: boolean
  noteAr: string
}

export const AI_PROVIDERS: AiProvider[] = [
  {
    id: 'openrouter', nameAr: 'OpenRouter', nameEn: 'OpenRouter', kind: 'openai',
    baseUrl: 'https://openrouter.ai/api/v1', model: 'deepseek/deepseek-chat-v3-0324:free',
    tier: 'مجاني ومدفوع', requiresKey: true,
    noteAr: 'بوابة واحدة لمئات النماذج: نماذج مجانية بلاحقة :free إضافة إلى مدفوعة. المفتاح من openrouter.ai/keys.',
  },
  {
    id: 'gemini', nameAr: 'Google Gemini', nameEn: 'Google Gemini (OpenAI-compatible)', kind: 'openai',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai', model: 'gemini-2.0-flash',
    tier: 'مجاني ومدفوع', requiresKey: true,
    noteAr: 'طبقة مجانية من Google AI Studio (aistudio.google.com) بمفتاح API، ونقطة نهاية متوافقة مع OpenAI.',
  },
  {
    id: 'groq', nameAr: 'Groq', nameEn: 'Groq', kind: 'openai',
    baseUrl: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile',
    tier: 'مجاني ومدفوع', requiresKey: true,
    noteAr: 'استدلال فائق السرعة على Llama وغيره، وطبقة مجانية سخية من console.groq.com.',
  },
  {
    id: 'cerebras', nameAr: 'Cerebras', nameEn: 'Cerebras', kind: 'openai',
    baseUrl: 'https://api.cerebras.ai/v1', model: 'llama-3.3-70b',
    tier: 'مجاني ومدفوع', requiresKey: true,
    noteAr: 'استدلال سريع جدًا على نماذج مفتوحة مع طبقة مجانية للمطورين من cloud.cerebras.ai.',
  },
  {
    id: 'sambanova', nameAr: 'SambaNova', nameEn: 'SambaNova Cloud', kind: 'openai',
    baseUrl: 'https://api.sambanova.ai/v1', model: 'Meta-Llama-3.3-70B-Instruct',
    tier: 'مجاني ومدفوع', requiresKey: true,
    noteAr: 'سحابة SambaNova بنماذج مفتوحة سريعة وطبقة مجانية محدودة المعدل للمطورين.',
  },
  {
    id: 'github', nameAr: 'GitHub Models', nameEn: 'GitHub Models', kind: 'openai',
    baseUrl: 'https://models.github.ai/inference', model: 'openai/gpt-4o-mini',
    tier: 'مجاني ومدفوع', requiresKey: true,
    noteAr: 'نماذج OpenAI وغيرها عبر GitHub للمطورين بحدود مجانية؛ المفتاح Personal Access Token من GitHub (إعدادات Tokens) مع صلاحية النماذج.',
  },
  {
    id: 'nvidia', nameAr: 'NVIDIA NIM', nameEn: 'NVIDIA NIM / build.nvidia.com', kind: 'openai',
    baseUrl: 'https://integrate.api.nvidia.com/v1', model: 'meta/llama-3.3-70b-instruct',
    tier: 'مجاني ومدفوع', requiresKey: true,
    noteAr: 'نماذج مفتوحة مستضافة من NVIDIA مع رصيد/تجربة مجانية من build.nvidia.com؛ تحقق من اسم النموذج في كتالوجهم.',
  },
  {
    id: 'openai', nameAr: 'OpenAI', nameEn: 'OpenAI', kind: 'openai',
    baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini',
    tier: 'مدفوع', requiresKey: true,
    noteAr: 'نماذج GPT الرسمية عبر Chat Completions. التكلفة على حسابك لدى OpenAI وفق تعرفتها لكل مليون رمز.',
  },
  {
    id: 'anthropic', nameAr: 'Anthropic Claude', nameEn: 'Anthropic', kind: 'anthropic',
    baseUrl: 'https://api.anthropic.com/v1', model: 'claude-sonnet-4-5',
    tier: 'مدفوع', requiresKey: true,
    noteAr: 'واجهة Messages الرسمية (مكيّف مدمج). فعّل «direct browser access» لمفتاحك من وحدة تحكم Anthropic كي يعمل من المتصفح.',
  },
  {
    id: 'deepseek', nameAr: 'DeepSeek', nameEn: 'DeepSeek', kind: 'openai',
    baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat',
    tier: 'مدفوع', requiresKey: true,
    noteAr: 'نماذج DeepSeek بسعر منخفض جدًا مقابل الرمز (platform.deepseek.com).',
  },
  {
    id: 'mistral', nameAr: 'Mistral AI', nameEn: 'Mistral', kind: 'openai',
    baseUrl: 'https://api.mistral.ai/v1', model: 'mistral-small-latest',
    tier: 'مجاني ومدفوع', requiresKey: true,
    noteAr: 'نماذج Mistral عبر La Plateforme، مع تجربة مجانية محدودة المعدل.',
  },
  {
    id: 'qwen', nameAr: 'Alibaba Qwen', nameEn: 'DashScope (Qwen)', kind: 'openai',
    baseUrl: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus',
    tier: 'مجاني ومدفوع', requiresKey: true,
    noteAr: 'وضع التوافق مع OpenAI في DashScope (قد تحتاج النقطة الصينية dashscope.aliyuncs.com حسب منطقتك)، مع نقاط تجريبية مجانية.',
  },
  {
    id: 'together', nameAr: 'Together AI', nameEn: 'Together', kind: 'openai',
    baseUrl: 'https://api.together.xyz/v1', model: 'meta-llama/Llama-3.3-70B-Instruct-Turbo',
    tier: 'مدفوع', requiresKey: true,
    noteAr: 'استضافة مفتوحة المصدر (Llama وMistral وQwen…) بأسعار تنافسية.',
  },
  {
    id: 'fireworks', nameAr: 'Fireworks AI', nameEn: 'Fireworks', kind: 'openai',
    baseUrl: 'https://api.fireworks.ai/inference/v1', model: 'accounts/fireworks/models/llama-v3p3-70b-instruct',
    tier: 'مدفوع', requiresKey: true,
    noteAr: 'استدلال سريع للنماذج المفتوحة، وبنية متوافقة مع OpenAI.',
  },
  {
    id: 'xai', nameAr: 'xAI Grok', nameEn: 'xAI', kind: 'openai',
    baseUrl: 'https://api.x.ai/v1', model: 'grok-3-mini',
    tier: 'مدفوع', requiresKey: true,
    noteAr: 'نماذج Grok عبر واجهة xAI (تحقق من اسم النموذج الحالي في وثائقهم).',
  },
  {
    id: 'moonshot', nameAr: 'Moonshot Kimi', nameEn: 'Moonshot (Kimi)', kind: 'openai',
    baseUrl: 'https://api.moonshot.ai/v1', model: 'moonshot-v1-8k',
    tier: 'مدفوع', requiresKey: true,
    noteAr: 'نماذج Kimi من Moonshot AI الدولية (تحقق من أحدث اسم نموذج في وثائق platform.moonshot.ai).',
  },
  {
    id: 'azure', nameAr: 'Azure OpenAI', nameEn: 'Azure OpenAI', kind: 'azure',
    baseUrl: 'https://YOUR-RESOURCE.openai.azure.com', model: 'YOUR-DEPLOYMENT-NAME',
    tier: 'مدفوع', requiresKey: true,
    noteAr: 'ضع عنوان مورد Azure في Base URL واسم الـ deployment في حقل النموذج، والمفتاح في ترويسة api-key تلقائيًا.',
  },
  {
    id: 'ollama', nameAr: 'Ollama (محلي)', nameEn: 'Ollama', kind: 'openai',
    baseUrl: 'http://localhost:11434/v1', model: 'llama3.1',
    tier: 'محلي مجاني', requiresKey: false,
    noteAr: 'شغّل Ollama على جهازك (ollama run llama3.1) واسمح للأصول: OLLAMA_ORIGINS=* — بلا مفتاح وبلا تكلفة إطلاقًا.',
  },
  {
    id: 'lmstudio', nameAr: 'LM Studio (محلي)', nameEn: 'LM Studio', kind: 'openai',
    baseUrl: 'http://localhost:1234/v1', model: 'local-model',
    tier: 'محلي مجاني', requiresKey: false,
    noteAr: 'فعّل خادم LM Studio المحلي ثم املأ اسم النموذج المحمّل — مجاني بالكامل على جهازك.',
  },
  {
    id: 'llamacpp', nameAr: 'llama.cpp (محلي)', nameEn: 'llama.cpp server', kind: 'openai',
    baseUrl: 'http://localhost:8080/v1', model: 'local-model',
    tier: 'محلي مجاني', requiresKey: false,
    noteAr: 'شغّل llama-server على جهازك: llama-server -m your-model.gguf --host 0.0.0.0 --port 8080 — بلا مفتاح وبلا إنترنت.',
  },
  {
    id: 'vllm', nameAr: 'vLLM (محلي/خادمك)', nameEn: 'vLLM OpenAI Server', kind: 'openai',
    baseUrl: 'http://localhost:8000/v1', model: 'meta-llama/Llama-3.3-70B-Instruct',
    tier: 'محلي مجاني', requiresKey: false,
    noteAr: 'شغّل vllm serve على جهازك أو خادمك — ضع اسم النموذج المنشور حرفيًا، وأضف مفتاحًا اختياريًا إن فعلت --api-key في الخادم.',
  },
  {
    id: 'localai', nameAr: 'LocalAI (محلي)', nameEn: 'LocalAI', kind: 'openai',
    baseUrl: 'http://localhost:8080/v1', model: 'local-model',
    tier: 'محلي مجاني', requiresKey: false,
    noteAr: 'بديل محلي متكامل (LocalAI) بنفس صيغة OpenAI على المنفذ 8080؛ املأ اسم النموذج المضبوط في خادمك.',
  },
  {
    id: 'custom', nameAr: 'مخصص (أي متوافق مع OpenAI)', nameEn: 'Custom endpoint', kind: 'openai',
    baseUrl: '', model: '',
    tier: 'مجاني ومدفوع', requiresKey: true,
    noteAr: 'أي نقطة نهاية تطبّق Chat Completions بصيغة OpenAI: /chat/completions و /models.',
  },
]

/** Official key-management pages (opened from Settings only when the user asks to get a key). */
export const PROVIDER_KEY_URLS: Record<string, string> = {
  openrouter: 'https://openrouter.ai/keys',
  gemini: 'https://aistudio.google.com/apikey',
  groq: 'https://console.groq.com/keys',
  cerebras: 'https://cloud.cerebras.ai/',
  sambanova: 'https://cloud.sambanova.ai/apis',
  github: 'https://github.com/settings/tokens',
  nvidia: 'https://build.nvidia.com/explore/discover',
  openai: 'https://platform.openai.com/api-keys',
  anthropic: 'https://console.anthropic.com/settings/keys',
  deepseek: 'https://platform.deepseek.com/api_keys',
  mistral: 'https://console.mistral.ai/api-keys/',
  qwen: 'https://bailian.console.aliyun.com/',
  together: 'https://api.together.ai/settings/api-keys',
  fireworks: 'https://fireworks.ai/account/api-keys',
  xai: 'https://console.x.ai/',
  moonshot: 'https://platform.moonshot.ai/',
  azure: 'https://portal.azure.com/',
}

export const providerKeyUrl = (id?: string): string | undefined =>
  (id ? PROVIDER_KEY_URLS[id] : undefined)

/** Free-to-start providers (free tiers + local runtimes) — the wide-audience default view. */
export const isFreeOrLocal = (p: AiProvider): boolean =>
  p.tier === 'مجاني' || p.tier === 'محلي مجاني' || p.tier === 'مجاني ومدفوع'

export const providerById = (id?: string): AiProvider =>
  AI_PROVIDERS.find(p => p.id === id) ?? AI_PROVIDERS[AI_PROVIDERS.length - 1]

export const kindOf = (s: AiSettings): AiKind => providerById(s.providerId).kind

export function isAiConfigured(s: AiSettings): boolean {
  if (s.apiKey && s.apiKey.trim()) return true
  const p = providerById(s.providerId)
  return !p.requiresKey && !!s.baseUrl.trim() // local runtimes need no key
}
