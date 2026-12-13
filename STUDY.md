# دراسة Gamma.app وبناؤه من الصفر — دراسة ميدانية + إعادة بناء نظيفة (Clean-room)

> **الخلاصة التنفيذية:** درسنا موقع gamma.app حيًّا على مرحلتين (فحص واجهة وتقنية، ثم **تجربة توليد كاملة** أنشأنا فيها مستندًا حقيقيًا داخل حساب تجريبي)، ثم بنينا في هذا المشروع استنساخًا نظيفًا لسير عمله: برومبت ← بحث وزاوية ← مخطط ← توليد بطاقات ← محرر ← تقديم/تصدير/مشاركة، مع خادم Mock يحاكي واجهته العامة. كل نتيجة موسومة: **[مرصودة مباشرة]** أو **[استنتاج]** أو **[غير معروف]**.

> **المراجعة الثانية (2026-12-13، بعد فحص الفيديو المرجعي `gamma.app.mp4` — 201 ثانية، استُخرجت إطاراته بـ ffmpeg/ffprobe مثبّتة في `E:\skills\skills`):** المنتج في هذا المشروع الآن **مجاني بالكامل** — حُذفت صفحة الأسعار والخطط والأرصدة والحدود والنسخ التجريبية من كل الواجهات والخادم المحلي؛ والأسعار المذكورة في القسم 5 تخصّ Gamma الأصلي **للدراسة فقط** ولم تُنسخ إلى المنتج. كما أُعيد بناء التوليد على نمط الفيديو: بعد زر «إنشاء» يفتح المحرّر وتبني الأدوات التسع (`src/lib/tools.ts`: web_research ← template_search ← template_selection ← outline_planner ← card_writer ← layout_engine ← visual_generator ← quality_review ← publisher) المستند حيًّا أمام المستخدم بطاقة ببطاقة مع نسبة مئوية؛ ثم يعمل الوكيل الجانبي بتعديلات موضعية (اختصار/صياغة/تخطيط/صور/إصلاح جودة) دون إعادة توليد العرض كله. كل زر وصفحة في المنتج تؤدي وظيفة حقيقية (لا واجهات ميتة).

> **المراجعة الثالثة (2026-12-13، طلبات لاحقة):** (1) **عدد البطاقات مفتوح بلا أي حدود** في كل الطبقات: حقل رقمي حر بلا `max` في الرئيسية والإنشاء، وإلغاء سقف الـ20 في محرك التوليد، وإلغاء سقف خادم الـ Mock (تحقق حي: طلب 500 بطاقة أُعيدت 500). (2) **ربط حقيقي بنماذج AI عبر API**: 23 مزوّدًا شائعًا لدى المطورين — مجانية البدء (OpenRouter وGemini وGroq وCerebras وSambaNova وGitHub Models وNVIDIA NIM) ومدفوعة (OpenAI وAnthropic وDeepSeek وMistral وQwen وTogether وFireworks وxAI وMoonshot وAzure) ومحلية مجانية بلا مفتاح (Ollama وLM Studio وllama.cpp وvLLM وLocalAI) ومخصصة — بمكيّفات OpenAI-متوافق/Anthropic/Azure في `src/lib/ai.ts`، مع فلتر «مجاني ومحلي فقط» وروابط مفاتيح رسمية واختبار اتصال حي (قائمة نماذج + رسالة فعلية للنموذج المحدد) ومهلات زمنية وإعادة محاولة؛ المفاتيح في متصفح المستخدم فقط، والمنصة بلا أي رسوم (رسوم المزود الخارجي المدفوع على حساب المستخدم لديه). تحقق طرف-لطرف عبر Stub محلي متوافق مع OpenAI (`server/openai-stub.mjs`): وُلّد مستند كامل بست بطاقات موسومة `STUB-MODEL-OK` محافظةً على عناوين المخطط المعتمد. (3) **معرض قوالب متعدد المصادر داخل المنصة نفسها**: بُحثت مواقع القوالب العالمية (Microsoft Create وCanva وSlidesgo وSlidesCarnival وFreepik وGoogle Slides وEnvato Elements وCreative Market وTemplateMonster وSlideModel وPitch وVisme وBeautiful.ai — الأغلب أُعيد 200 حيًّا وبعضها يردّ 403 لحماية البوتات) لكن **المستخدم لا يغادر المنصة**: تُعرض 29 نسخة أصلية جاهزة (برومبت+ثيم+عدد بطاقات) مصنّفة باسم مصدرها الملهم في `src/lib/templateSources.ts`، ببحث وفلاتر ومعاينة شرائح حية واستخدام فوري بالوكيل، إضافة لاستيراد ملفات PPTX الحقيقية (JSZip). المنصة لا تستضيف ملفات الغير ولا تنسخ تصاميمها حمايةً للتراخيص.

## 1) منهجية الدراسة والأدلة
- فحص متصفح حي (navigation + DOM + Network + Console + Lighthouse) على 2026-12-13، بلقطات محفوظة في `docs/evidence/01..05.jpg` وتوثيق الجولة الثانية في `docs/REEXAMINATION-2.md`.
- تجربة توليد حقيقية ببرومبت عربي قصير (القسم 3) ورصد خطوات الوكيل وطلبات الشبكة لحظة بلحظة.
- لم ننشئ/نعدّل/نحذف أي مستندات قائمة للمستخدم، ولم تُصرف أرصدة إلا على المستند التجريبي الواحد الذي أنشأناه لهذا الغرض.
- ملفات الـ Harness (brief.xml …) رُصدت **مساراتها وأسماؤها** من الشبكة أثناء الجلسة؛ لم يُحمَّل محتواها الخام إلى القرص.

## 2) البصمة التقنية للواجهة الأمامية [مرصودة]
| المكوّن | الدليل |
|---|---|
| Next.js + Turbopack | `TURBOPACK`، `__turbopack_load_page_chunks__`، `NEXT_DEPLOYMENT_ID`، `buildId=build-TfctsWXpff2fKS` (ثابت في الجولتين)، حزم `/_next/static/immutable/chunks/*` (151 chunk على لوحة التحكم) |
| مراقبة أخطاء | Sentry Next.js (`_sentryNextJsVersion`، `SENTRY_RELEASE`)، مشروع `o698378.ingest.us.sentry.io` |
| بيانات | Apollo Client 3.14.1 على `https://api.gamma.app/graphql` + WebSocket للمشتركين |
| تعاون لحظي | متغير عام `__ $YJS$ __` + اتصال `wss://multiplayer.api.gamma.app/?DOC_ID=…&SCHEMA_VERSION=197&SHARE_TOKEN=` ⇒ Yjs/CRDT بإصدار مخطط **197** |
| عدّ توكنات LLM في المتصفح | `tiktoken-*.wasm` |
| تسويق/تحليلات | GTM `GTM-TGJXRPT`، GA `G-JTMLK9TNNV`، Google Ads، Segment، LaunchDarkly (flags: debugLogging, offlineTest, enableWorkspaceSubscriptionLiveUpdates…)، Intercom، Canny، Churnkey، PartnerStack/GrowSumo |
| محتوى ووسائط | Contentful + `static.gamma.app`، بروكسي صور `imgproxy.gamma.app/resize/quality:80/…` فوق `cdn.gamma.app/<workspaceId>/generated-images|edited-images/…` |
| خطوط | PPMori + ESBuild + Typekit kit `tiw2cwq` |
| أداء (لوحة التحكم) | Lighthouse: Accessibility 0.91، Best Practices 1.00، SEO 1.00 (وفي صفحة التسجيل 0.92/1.00/0.80) |
| حماية بوتات | Cloudflare: curl يتلقى 403 (`Cf-Mitigated: challenge`) بينما المتصفح الحقيقي يمر |

### واجهات داخلية مرصودة
- GraphQL بعمليات مسمّاة، جسم حقيقي ملتقط: `GetWorkspaceConnectorAccessSettings($workspaceId)` مع Fragment وترويسات `x-gamma-client`/`x-gamma-client-version`؛ ولاحقًا أثناء التوليد: `GetFileAccessRequests`، `UpdateUserSettings`، `AgentRefDocMetadata` (استطلاعات متكررة).
- REST داخلي: `GET /template-library/templates/suggested?limit=8&locale=en&format=deck`، `GET /template-library/workspace-templates`، مصغّرات `assets.api.gamma.app/<ws>/screenshots/<doc>/<rev>/slide/<id>`، تتبّع `events.api.gamma.app/v1/t`.

## 3) التجربة الحية الكاملة: من البرومبت إلى المستند [مرصودة خطوة بخطوة]
**البرومبت:** «أنشئ عرضاً تقديمياً من 5 شرائح عن فوائد القراءة اليومية للطلاب، بشر slides قصيرة ونقاط واضحة» — الصيغة Presentation، القوة Lite.

1. **الإدخال:** صندوق محادثة (`contenteditable`، `aria-label="Message input"`) + رقائق صيغ (Presentation/Document/Webpage/Carousel/Image/Beautify/Import) + مفتاحا قوة/سرعة. زر الإرسال `aria-label="Send"` يتحول من رمادي إلى أزرق بعد الكتابة. [مرصودة]
2. **جلسة وكيل:** الانتقال إلى `/agents?session=2026-12-13T08-02-56-734Z_fc233808-6793-4951-afea-0a746be6c7cb` بعنوان الصفحة «فوائد القراءة اليومية للطلاب». [مرصودة]
3. **بحث الوكيل:** رسالة «Reviewed 3 web sources for "daily reading benefits students learning vocabulary comprehension concentration credible education sources"» ثم «Opened setup form». [مرصودة]
4. **رسالة خطة الوكيل (بالعربية):** «سأبني عرضاً عربياً من 5 شرائح، بنقاط قصيرة ومباشرة، يوضح كيف تساعد القراءة اليومية الطلاب في الدراسة والحياة اليومية. سأجعل الأسلوب عملياً ومحفزاً، مع صور داعمة لا تزاحم المحتوى.» [مرصودة]
5. **نموذج Setup:** «تحديد زاوية العرض · اختر النبرة التي تريد أن يقود بها العرض رسالته» بخيارين: 1) تحفيزي عملي — عادات وأفكار سهلة للتطبيق، 2) تعليمي مبسط — أثر القراءة على التعلم والتركيز، وزر «إنشاء المخطط». [مرصودة]
6. **لوحة Plan:** حالات «Loading… / Working… / Deciding on next steps…» + زر Stop، ثم: «Review the plan»، قسم Look and feel مع Suggested template وزر Suggest another، Story Map، Browse templates…، مصدر صور «AI images»، قائمة شرائح مرقمة (⋮ لكل شريحة، أزرار Merge بين الشرائح، Add slide)، وزر Generate. [مرصودة]
7. **التوليد داخل المحرّر نفسه:** يتغير الرابط إلى `/docs/sngqcjxaghdvy5a?agent=<session>` ويصبح العنوان «… · Working…». لكل بطاقة: Writing ← Painting ← Polishing ← Checking ← Adding images ← Done مع نسبة مئوية. [مرصودة]
8. **ملفات Harness (Workspace Files)** تظهر في الشبكة تحت `api.gamma.app/harness-sessions/<SID>/api/workspace/files/gamma-agent/session/generations/reading-benefits-students/`: ‏`brief.xml` (موجز الوكيل)، `.gamma/template-search.json`، `.gamma/template-selection.json`، و`publish-g_1maua9dvcfm0m0u.json` (النشر/المعرّف `g_1maua9dvcfm0m0u`). [أسماء ومسارات مرصودة؛ المحتوى غير مُحمَّل]
9. **مراجعة ذاتية:** رسالة الوكيل بعد المسودة مفادها (بمعناها) أنه نظر للمسودة «بعين مصمم» ولاحظ مواضع يحسّنها بنفسه قبل التسليم — حلقة Self-review قبل ظهور أدوات التحرير. [مرصودة بالمعنى]
10. **التسليم:** تظهر شريط أدوات المحرّر (Agent، Add to folder، Edit/AI editing، Add block: Text/Images/Shapes/Layouts/Diagrams/Charts/Videos/Embeds/Forms/Freeform، Insert slide، Fit، Styles، Share، Present، Upgrade) وبطاقة العرض بعنوان «15 دقيقة تغيّر يومك الدراسي — 5-slide outline/Presentation»، مع إجراءات صورة (Remove background، Recrop، Upscale image، More variations، Restyle image) وعناوين الشرائح (القراءة توسّع مفرداتك…، 43,000+…). معرّف الملف الكامل في مراجع الوكيل: `gamma:file:g_1maua9dvcfm0m0u:sngqcjxaghdvy5a`. [مرصودة]

**استنتاج معماري [استنتاج قوي]:** الوكيل يعمل في «مساحة عمل ملفات» (Harness) يكتب فيها brief وقرارات قوالب كملفات JSON/XML، ثم «ينشر» الناتج كملف Gamma، بينما المحرّر نفسه هو مسرح التوليد (لا صفحة انتظار منفصلة)، والتعاون الحي عبر Yjs بمخطط 197.

## 4) نموذج المحرّر والبطاقات [مرصودة]
- المستند = سلسلة **بطاقات (Cards)** مكدّسة، كل بطاقة: عنوان + شبكة «عناصر» (Items) في أعمدة (Add item / Add column)، وتذييل للصق بين البطاقات (Insert slide / Add from template).
- شريط عائم لكل بطاقة: ⋮ (قائمة/سحب)، لوحة ألوان (Styles)، ✨ (AI للبطاقة)، أيقونة ملاحظات متحدث؛ شريط علوي: Pages panel، Styles، Share، زر مقسوم Agent، Present، ⋯. تكبير افتراضي 62%، وFilmstrip يسارًا (Grid/List).
- عدد `contenteditable` قليل أثناء التمرير ⇒ **افتراضية عرض (virtualization)** للبطاقات خارج الشاشة. [استنتاج]
- القوالب داخل التطبيق (`#gamma-templates`): فلاتر حقيقية بعدّادات (Lesson 223، Proposal 183، Marketing materials 173، Report 166، Pitch deck 154…)، وشبكة أسماء مثل Iridescent Glass، Counterform، Salt Air، Rosso، The Quiet Deck…؛ و`#themes`: Themes/Custom fonts/Custom instructions (BETA)/Icon library.

## 5) المنتجات والأسعار والواجهات العامة في Gamma الأصلي [مرصودة في الجولة الأولى — للدراسة فقط، ومستبعدة عمدًا من منتجنا المجاني]
- خطوط منتجات: Presentations، Websites، Documents، Social Media، API، Graphics. أركان تسويق: Brainstorm/Design/Refine/Connect. مسارات داخلية: `#files`، `#sites`، `#api-generated`، `#trash`، `#chats`.
- **الأسعار (شهري، لقطة ديسمبر 2026):** Free $0 (400 رصيد تسجيل، 10 شرائح/برومبت)، Plus $12 (1,500/شهر، 100 شريحة، إزالة شعار)، Pro $25 (4,000، نماذج صور ممتازة، هوية/تحليلات، 10 نطاقات)، Ultra $100 (20,000، أحدث نماذج نص/صورة/فيديو، 100 نطاق). سنويًا «وفّر حتى 28%». ادعاء SOC 2 Type II (تسويقي، غير مُتحقق منه مستقلًا هنا).
- **Public API** (`public-api.gamma.app/v1.0`): `POST /agent/generations {prompt,format,numCards,exportAs}` ← `{generationId,status:"pending"}` ثم `GET` استطلاعي كل 5 ثوانٍ حتى `completed/failed` (قد يصل ~20 دقيقة) حاملًا `gamma.gammaUrl` (`gamma.app/docs/<id>`) و`exportUrl` و`credits:{deducted,remaining}`. مصادقة `X-API-KEY: sk-gamma-…` أو OAuth Bearer. خادم MCP مستضاف: `mcp.gamma.app/mcp`. حدود: Free ‏10 بطاقات/وظيفتان متزامنتان؛ المدفوع 100/10.
- أكواد خطأ موثقة: 400/401/402 (أرصدة)/403 (خطة)/404/409 edit_in_progress/429 (مع Retry-After)/503.
- تكاملات: 38 مُدرجًا؛ موصلات MCP أصلية لـ ChatGPT/Claude، Zapier (8,000+ تطبيق)، Make، n8n؛ أمثلة Slack/Notion/HubSpot/Stripe/Linear/Gong/Microsoft 365/Google.
- صفحة «حول»: ادعاءات تسويقية (100M مستخدم، أرقام إيرادات/تمويل) — تُنقل كما هي دون اعتماد.

## 6) ما بنيناه هنا (Clean-room) وخريطة المطابقة
| مفهوم Gamma | في هذا المشروع | للإنتاج الحقيقي يلزم |
|---|---|---|
| صندوق برومبت + صيغ + Lite/Standard/Max | `CreateFlow`: صيغ، 3–12 بطاقة، قوة بمعامل تكلفة، سرعة مذكورة | جلسات Agent حقيقية + Orchestration |
| بحث مصادر + Setup زاوية | مرحلتا Research/Setup محاكيتان بسجلّ خطوات وزاويتين/ثلاث | بحث ويب فعلي + نماذج LLM |
| Plan/Story Map/Merge | مخطط قابل للتحرير (عناوين/أنواع/إعادة ترتيب/دمج/قصة بصرية) | مزامنة لحظية Yjs |
| كتابة/تلوين/صقل/صور لكل بطاقة | شريط تقدم وسجلّ يطابق التسميات، مع كتابة «ملفات Harness» في السجل | توليد خلفي متدرج + توليد صور |
| brief.xml / template-*.json / publish | تُكتب في سجلّ التوليد وتُحاكى دلاليًا | Workspace ملفات حقيقي للوكيل |
| بطاقات وثيمات ومحرّر | 10 أنواع بطاقات × 6 ثيمات، تحرير مباشر + لوحة وكيل بمحولات حتمية | CRDT + صلاحيات + حضور متعدد |
| Present/Share/Export | تقديم بلوحة مفاتيح، رابط مشاركة مُدمج، PPTX حقيقي (pptxgenjs)، PDF بالطباعة، Markdown | روابط خادمية + تحليلات |
| Public API/أرصدة | `server/mock-api.mjs` بنفس أشكال الطلبات والأكواد والحدود | مفاتيح/فوترة/طوابير حقيقية |
| أسعار/قوالب/دخول | صفحات مطابقة بصريًا ودلاليًا ببيانات محلية | دفع/Stripe وحسابات حقيقية |

## 7) حدود الدراسة وما لم نتحقق منه [غير معروف]
- محتوى ملفات Harness الخام (brief.xml …) ونصّ رسالة المراجعة الذاتية حرفيًا وقيمة الرصيد المخصوم في التجربة الحية (لم تُستخرج في المخرجات المتاحة؛ لم ندّعِ رقمًا).
- نماذج LLM الداخلية وأسعارها الفعلية لكل بطاقة، وخوارزميات التصميم/تلوين التخطيطات.
- زمن التوليد الكلي بدقة، وسلوك الإلغاء (Stop) وحدود إعادة المحاولة.
- الأسعار/الأرقام التسويقية قد تتغير بعد تاريخ الفحص.

## 8) التشغيل والتحقق
```bash
pnpm install
pnpm dev          # http://127.0.0.1:5173 — landing → إنشاء → مخطط → توليد → محرر
pnpm mock-api     # http://127.0.0.1:8787/v1.0 (جرّب من صفحة API)
pnpm build        # بناء إنتاجي
```
مسار تجربة موصى به: من الرئيسية اكتب برومبتًا عربيًا (5 شرائح) ← تابع البحث والزاوية ← عدّل عنوان بطاقة وادمج أخرى ← توليد ← جرّب الوكيل في المحرّر («اختصر النقاط») ← بدّل الثيم ← قدّم (→/←) ← صدّر PPTX وMarkdown وPDF (طباعة) ← انسخ رابط المشاركة وافتحه.

