# إعادة فحص gamma.app — الجولة الثانية (قراءة فقط، دون أي تعديل على بيانات المستخدم)

> التاريخ (بتوقيت GMT من الترويسات): Sun, 13 Dec 2026 ~07:58 GMT — الجلسة: مسجّل دخول (Workspace: Yamato Sharhan's Workspace — Free — رصيد 353).
> الأدلة البصرية محفوظة في `docs/evidence/01..05.jpg`. كل ما يلي **ملاحظة مباشرة (Observed)** ما لم يُذكر غير ذلك.

## ما تغيّر عن الجولة الأولى؟
| البند | الجولة 1 | الجولة 2 (الآن) |
|---|---|---|
| سطح الموقع | صفحات تسويقية عامة (anon) | **داخل التطبيق**: `/` يفتح Workspace Home (لأنه مسجّل دخول) |
| `buildId` | `build-TfctsWXpff2fKS` | **نفسه تمامًا** (نفس النشر، لا إعادة بناء) |
| Cloudflare | 403 + `__cf_bm` | 403 + `Cf-Mitigated: challenge` (تحدّي بوت أشدّ على curl؛ المتصفح الحقيقي يمر) |
| Lighthouse SEO | 0.80 (صفحة signup) | **1.00** (لوحة التحكم)، Accessibility ‏0.91، Best Practices ‏1.00 |
| Apollo | 3.14.1 (تحذير 85) | 3.14.1 (تحذيرات 85/103 useQuery — نفس الإصدار) |

## البصمة التقنية المؤكدة من جديد
`TURBOPACK` + `__turbopack_load_page_chunks__` + `_next/static/immutable/chunks/*` (151 chunk محمّل على لوحة التحكم، 137 `<script>`) + `NEXT_DEPLOYMENT_ID` + Sentry (`_sentryNextJsVersion`, `SENTRY_RELEASE`) + `apollo` + `__ $YJS$ __`.
خدمات جانبية جديدة الظهور: **Intercom** (دعم/محادثة)، **Canny** (`api.canny.io/api/users/identify` — فيدباك)، **Churnkey** (احتفاظ/إلغاء اشتراك)، PartnerStack/GrowSumo (من الجولة 1).

## لوحة التحكم (Dashboard) — `evidence/01,02`
- شريط أيقونات أيسر: Home, Media (`/media/images`), Templates (`#gamma-templates`), Customize (`#themes`), Settings (`/settings`), More, دعوة صديق, إعلانات (نقطة حمراء), محادثة, الأفاتار.
- عمود جانبي: اسم الـWorkspace + الخطة، **Create**, Recent chats (`#chats`), Recent gammas (`#files`), Search ‏Ctrl+K, All (`#all`), Shared with you, Sites, **API Generated** (`#api-generated`)، FOLDERS (حالة فارغة + Create folder)، Trash (`#trash`)، "Use Gamma anywhere" (أيقونات Slack/Claude/ChatGPT).
- أعلى الرئيسي: **Upgrade**, **+ New from blank**، قائمة ⋯، **الرصيد 353** (أيقونة ✨).
- المنتصف: قنديل البحر (تميمة Gamma)، عنوان دوّار **"Measure once, generate twice"**، صندوق Prompt (contenteditable، `aria-label="Message input"`) — أمثلة placeholder دوّارة شوهدت: بحث/موجز 3 صفحات، FAQ، سحب صفقات HubSpot لعرض 8 شرائح، إعادة كتابة مستند للعملاء. أزرار: ‏`+` إرفاق، ميكروفون (صوت)، سهم إرسال (رمادي حتى الإدخال).
- صف التحكم: **No brand ⌄** (قائمة: No brand / Add brand فقط)، أيقونة صورة، **Lite ⌄** (انظر القوة أدناه).
- رقائق الصيغ: **Presentation, Document, Webpage, Carousel, Image, Beautify (عصا سحرية), Import**.
- **Suggested templates** (6 بطاقات بزر Add): Iridescent Glass, Counterform, Salt Air, Rosso, The Quiet Deck, Rosette, Daktilo Dispatch, Tangerine (Pulse)… + View all templates.
- تبويبان: Recent gammas / Recent chats. بطاقتا المستندات الحديثة بأيقونة 🔒 (خاص): العربية «أساسيات البرمجة والذكاء الاصطناعي» (Viewed 1 day ago) و«Gamma Tips & Tricks» (4 months ago).

### قائمة القوة/السرعة (Lite) — `evidence/05` (ملاحظة مباشرة)
- **Power:** Lite ‏(Basic effort for simple work) — مُختار • Standard ‏(Balanced effort for regular work) • **Max ‏(PRO)** ‏(Maximum effort for important work)
- **Speed:** ⚡ Express | **Default** ‏(Checks the plan with you before creating) • **Research ‏(PRO)**
- تذييل: "Higher power uses more credits" ⇒ تكلفة الرصيد تتدرج مع قوة الوكيل.

## استكشاف القوالب داخل التطبيق — `evidence/03`
`#gamma-templates`: شريط Workspace templates (Recent, Created by you, Archived) + Explore templates (بحث + فرز Recommended). فلاتر حقيقية بعدّادات: Format ‏(All/Presentation/Document/Social carousel/Webpage)؛ Category: Lesson ‏223, Proposal ‏183, Marketing materials ‏173, Report ‏166, Pitch deck ‏154, Training ‏127, Business planning ‏117, Event ‏116 (+11)؛ Topic: Business ‏361, Education ‏293, Arts ‏216, Science ‏149, Data ‏132, Nature ‏115, Finance ‏97, Technology ‏93 (+10)؛ Style: Visual ‏454, Bold ‏363, Illustrated ‏315, Warm and friendly ‏228, Modern ‏221, Playful ‏205, Professional ‏197, Elegant ‏195 (+8)؛ + Color. شبكة Suggested: Palais, Iridescent Glass, Sorbet, Counterform, Salt Air, Rosso, The Quiet Deck, Rosette, Daktilo Dispatch, Tangerine (Pulse), Further Study, Voile, Observatory, Deep Cut…

## محرّر مستند (قراءة فقط) — `evidence/04`
فتح `/docs/epmabcsezdkc00v?mode=doc` («أساسيات البرمجة والذكاء الاصطناعي»، 10 شرائح):
- شريط علوي: رجوع، زر Pages panel، العنوان، **Styles, Share 🔒, Agent ⌄** (زر مقسوم)، **Present ▶ ⌄** (أزرق)، ⋯، الأفاتار.
- لوحة صفحات يسرى (Filmstrip): تبديل Grid/List، إغلاق ✕، ‏**+ New ⌄**، مصغّرات مرقّمة (المختارة بإطار أزرق)، أزرار بين الشرائح: **Insert slide / Add from template**، وداخل التخطيطات: **Add item / Add column**.
- قماشة: بطاقات مكدّسة عموديًا (عرض 16:9)، شريط أدوات عائم للبطاقة المحددة: ⋮ (قائمة/سحب)، لوحة ألوان ⌄ (ستايل)، ✨ ⌄ (AI للبطاقة)، أيقونة ملاحظات متحدث أعلى يمين البطاقة. تكبير **62%** أسفل يمين + ‏Help ‏?.
- **نموذج البطاقة الحقيقي**: عنوان + شبكة «عناصر» (Items) في أعمدة، كل عنصر: عنوان عريض قصير + وصف — مثل: التعريف/المنطق/مثال عملي؛ لغات (Python…JavaScript)؛ مرقّمة 1-4 (Integer/Float/String/Boolean)؛ ملخص 01-04. و`contenteditable=true` عددهم 3 فقط أثناء التمرير ⇒ **افتراضيًا Render مُفترض (Virtualization)**.
- إجراءات: Edit with Agent, Edit all slides with AI, Styling, Add speaker notes.
- **التعاون الحي**: `wss://multiplayer.api.gamma.app/?DOC_ID=epmabcsezdkc00v&SCHEMA_VERSION=197&SHARE_TOKEN=` (101) ⇒ Yjs/CRDT مع **إصدار مخطط 197** + رمز مشاركة — أقوى دليل على بنية التعاون.
- الصور: `imgproxy.gamma.app/resize/quality:80/resizing_type:fit/width:1200/https://cdn.gamma.app/<workspaceId>/edited-images/<hash>.png` و`generated-images/...` ⇒ تخزين لكل Workspace على `cdn.gamma.app` + بروكسي تصغير. وُجد أيضًا `cdn-staging.gamma.app` (أيقونات) — CDN تجريبي ظاهر في الإنتاج.

## GraphQL (جسم طلب حقيقي)
`POST https://api.gamma.app/graphql` — `operationName: GetWorkspaceConnectorAccessSettings`، `variables.workspaceId`، Fragment `WorkspaceConnectorAccessSettingsFields` (حقول: connectorsEnabled, interactiveToolsEnabled, providerEnabledOverrides[])، ترويسات مخصصة: `x-gamma-client`, `x-gamma-client-version`. أي: إعدادات الموصلات (Connectors) لكل مساحة عمل تُدار عبر GraphQL.
REST داخلي: `GET /template-library/templates/suggested?limit=8&locale=en&format=deck` و`GET /template-library/workspace-templates?workspaceId=…` ومصغّرات `assets.api.gamma.app/<ws>/screenshots/<doc>/<rev>/slide/<id>`. تتبّع: `events.api.gamma.app/v1/t`.

## Customize (`#themes`)
أقسام: Themes, Custom fonts, **Custom instructions ‏(BETA)**, Icon library. نص مباشر: "Themes control the colors, fonts, logo, and design of your gammas. Build your own, import a PPT, or customize a standard theme." + زر New theme؛ حالة فارغة: "No custom themes... yet".

## robots / llms
`robots.txt`: بوتات بحث مسموح `/docs/`، ‏OAI-SearchBot/OAI-AdsBot مسموح `/`، ‏`Sitemap: https://gamma.app/sitemap-index.xml`. وثائق المطورين على GitBook: `developers.gamma.app/llms.txt` بفهرس نقاط API ‏(Agent Gamma 5: /uploads, /agent/generations, /agent/generations/multi-page, GET poll, POST /agent/gammas/{id}/edits, GET /agent/edits/{id}؛ Classic generations؛ images؛ workspace /me, list-themes) + توجيه للوكلاء عبر MCP ‏`~gitbook/mcp`.

## ملاحظة أمانة
لم يُنشأ/يُعدّل/يُحذف أي شيء، ولم تُصرف أي أرصدة (353 ثابتة قبل وبعد). فتح المستند حدّث فقط "Viewed … seconds ago" (أثر عرض عادي).
