// External template sources (researched Dec 2026 round) — Microsoft Create,
// Canva and Slidesgo fetched live; the rest are canonical marketplace URLs
// verified reachable (some serve bot-protection 403 to scripts, browsers fine).
// IMPORTANT: nothing on the platform navigates to these sites. The in-platform
// gallery below (TEMPLATE_GALLERY) presents ready-to-use native templates
// classified by their inspiring source. We do not host or copy third-party
// template files/assets; every gallery template is an original prompt+theme
// preset generated and rendered inside this platform.

export interface TemplateSource {
  id: string
  nameAr: string
  nameEn: string
  url: string
  tier: 'مجاني' | 'مدفوع' | 'مجاني + مدفوع'
  formats: string[]
  bestFor: string
  noteAr: string
}

export const TEMPLATE_SOURCES: TemplateSource[] = [
  {
    id: 'microsoft', nameAr: 'Microsoft Create', nameEn: 'Microsoft Create', url: 'https://create.microsoft.com/en-us/templates/presentations',
    tier: 'مجاني', formats: ['PowerPoint', 'Word', 'Excel', 'PDF'],
    bestFor: 'عروض ومستندات رسمية جاهزة من مايكروسوفت',
    noteAr: 'قوالب PowerPoint وWord مجانية تُفتح مباشرة في Office للويب وتُنزَّل كملفات قابلة للاستيراد هنا.',
  },
  {
    id: 'canva', nameAr: 'كانفا', nameEn: 'Canva', url: 'https://www.canva.com/presentations/templates/',
    tier: 'مجاني + مدفوع', formats: ['Canva', 'PPTX', 'PDF'],
    bestFor: 'تصاميم مرئية سريعة وعروض اجتماعية وتسويقية',
    noteAr: 'مكتبة ضخمة مجانية ومدفوعة (Pro)؛ نزّل قالب PowerPoint من أي تصميم ثم استورده هنا (راعِ ترخيص Canva للعناصر).',
  },
  {
    id: 'slidesgo', nameAr: 'Slidesgo', nameEn: 'Slidesgo', url: 'https://slidesgo.com',
    tier: 'مجاني + مدفوع', formats: ['Google Slides', 'PowerPoint'],
    bestFor: 'ثيمات تعليمية وأعمال منظمة بجودة عالية',
    noteAr: 'آلاف الثيمات للعروض والدروس؛ المجاني يشترط إسنادًا، وPremium يزيله. نزّل نسخة PowerPoint واستوردها هنا.',
  },
  {
    id: 'slidescarnival', nameAr: 'SlidesCarnival', nameEn: 'SlidesCarnival', url: 'https://www.slidescarnival.com/',
    tier: 'مجاني', formats: ['Google Slides', 'PowerPoint'],
    bestFor: 'قوالب مجانية خفيفة للطلاب والمعلمين',
    noteAr: 'قوالب مجانية بالكامل لعروض جوجل وباوربوينت تعلّم الاستيراد هنا بسهولة.',
  },
  {
    id: 'freepik', nameAr: 'Freepik', nameEn: 'Freepik', url: 'https://www.freepik.com/templates',
    tier: 'مجاني + مدفوع', formats: ['PowerPoint', 'PSD', 'AI'],
    bestFor: 'قوالب احترافية مع أصول رسومية وصور',
    noteAr: 'قوالب عروض وملفات تصميم؛ المجاني بإسناد وPremium بلا قيود إضافية.',
  },
  {
    id: 'google', nameAr: 'Google Slides', nameEn: 'Google Slides Themes', url: 'https://docs.google.com/presentation',
    tier: 'مجاني', formats: ['Google Slides', 'PPTX', 'PDF'],
    bestFor: 'ثيمات جاهزة داخل عروض جوجل مباشرة',
    noteAr: 'معرض ثيمات مدمج في Google Slides؛ يمكن تنزيل العرض كـ PPTX واستيراده هنا.',
  },
  {
    id: 'envato', nameAr: 'Envato Elements', nameEn: 'Envato Elements', url: 'https://elements.envato.com/presentation-templates',
    tier: 'مدفوع', formats: ['PowerPoint', 'Keynote', 'Google Slides'],
    bestFor: 'اشتراك واحد: ملايين القوالب والأصول الاحترافية',
    noteAr: 'اشتراك شهري/سنوي يفتح مكتبة ضخمة بتراخيص تجارية واضحة.',
  },
  {
    id: 'creativemarket', nameAr: 'Creative Market', nameEn: 'Creative Market', url: 'https://creativemarket.com/',
    tier: 'مدفوع', formats: ['PowerPoint', 'Keynote', 'PSD'],
    bestFor: 'شراء قوالب مميزة من مصممين مستقلين لكل قالب',
    noteAr: 'سوق مستقلين: تدفع لكل قالب مرة واحدة وتحتفظ بترخيصه.',
  },
  {
    id: 'templatemonster', nameAr: 'TemplateMonster', nameEn: 'TemplateMonster', url: 'https://www.templatemonster.com/powerpoint-templates/',
    tier: 'مدفوع', formats: ['PowerPoint'],
    bestFor: 'قوالب عروض جاهزة للشراء الفوري',
    noteAr: 'سوق عريق لقوالب PowerPoint بتراخيص شخصية وتجارية.',
  },
  {
    id: 'slidemodel', nameAr: 'SlideModel', nameEn: 'SlideModel', url: 'https://slidemodel.com/',
    tier: 'مدفوع', formats: ['PowerPoint', 'Keynote', 'Google Slides'],
    bestFor: 'مكتبة عروض شركات بمستوى تصميم مؤسسي',
    noteAr: 'اشتراك أو شراء لكل قالب، مع تراخيص استخدام تجارية.',
  },
  {
    id: 'pitch', nameAr: 'Pitch', nameEn: 'Pitch', url: 'https://pitch.com/templates',
    tier: 'مجاني + مدفوع', formats: ['Pitch', 'PDF', 'PPTX'],
    bestFor: 'عروض فرق العمل وPitch decks تعاونية',
    noteAr: 'قوالب عروض حديثة داخل أداة Pitch التعاونية مع طبقة مجانية.',
  },
  {
    id: 'visme', nameAr: 'Visme', nameEn: 'Visme', url: 'https://www.visme.co/templates/presentations/',
    tier: 'مجاني + مدفوع', formats: ['Visme', 'PPTX', 'PDF'],
    bestFor: 'عروض وإنفوجرافيك ببيانات مرئية غنية',
    noteAr: 'قوالب عروض وتقارير مرئية؛ نزّل PPTX من خطتك إن سمحت واستورده هنا.',
  },
  {
    id: 'beautiful', nameAr: 'Beautiful.ai', nameEn: 'Beautiful.ai', url: 'https://www.beautiful.ai/',
    tier: 'مدفوع', formats: ['Beautiful.ai', 'PPTX', 'PDF'],
    bestFor: 'عروض ذكية تتكيف تخطيطاتها تلقائيًا',
    noteAr: 'قوالب ذكية بمحرر يعيد ترتيب العناصر تلقائيًا (اشتراك).',
  },
]

export const sourceById = (id: string): TemplateSource =>
  TEMPLATE_SOURCES.find(s => s.id === id) ?? TEMPLATE_SOURCES[0]

/* ── In-platform gallery ─────────────────────────────────────────────────────
   Native, ready-to-use templates rendered and applied entirely inside this
   platform, classified by source. Each entry carries a real prompt, theme,
   format and card count consumed by the Create flow (`#/create`) — the user
   never leaves the platform to browse, preview or apply them. */
export interface GalleryTemplate {
  id: string
  nameAr: string
  nameEn: string
  sourceId: string
  cat: string
  prompt: string
  format: 'presentation' | 'document' | 'social'
  themeId: string
  numCards: number
}

export const GALLERY_CATS = ['الكل', 'أعمال', 'تعليمي', 'تسويق', 'تقارير ومستندات', 'عروض'] as const

export const TEMPLATE_GALLERY: GalleryTemplate[] = [
  // Microsoft Create
  { id: 'ms-business', nameAr: 'عرض الأعمال الرسمي', nameEn: 'Official Business Presentation', sourceId: 'microsoft', cat: 'أعمال', prompt: 'عرض أعمال رسمي عن خطة نمو شركة خدمات في 2027: السوق والخدمات والأهداف وخطوات التنفيذ', format: 'presentation', themeId: 'midnight', numCards: 9 },
  { id: 'ms-report', nameAr: 'التقرير التنفيذي النظيف', nameEn: 'Clean Executive Report', sourceId: 'microsoft', cat: 'تقارير ومستندات', prompt: 'تقرير تنفيذي ربع سنوي: ملخص النتائج والمشاريع والمخاطر والتوصيات', format: 'document', themeId: 'paper', numCards: 8 },
  { id: 'ms-training', nameAr: 'عرض تدريبي مدرسي', nameEn: 'School Training Deck', sourceId: 'microsoft', cat: 'تعليمي', prompt: 'عرض تدريبي للمعلمين حول التعلم النشط: مبادئ وأنشطة وتقويم سريع', format: 'presentation', themeId: 'forest', numCards: 8 },
  // Canva
  { id: 'cv-social', nameAr: 'إطلاق اجتماعي ملوّن', nameEn: 'Colorful Social Launch', sourceId: 'canva', cat: 'تسويق', prompt: 'إطلاق منتج شبابي على منصات التواصل: الفكرة والجمهور والمحتوى وجدول النشر', format: 'social', themeId: 'neon', numCards: 5 },
  { id: 'cv-pitch', nameAr: 'Pitch عصري نابض', nameEn: 'Vibrant Modern Pitch', sourceId: 'canva', cat: 'أعمال', prompt: 'Pitch deck عصري لتطبيق لياقة بدنية: المشكلة والحل والسوق ونموذج العمل', format: 'presentation', themeId: 'sorbet', numCards: 9 },
  { id: 'cv-infographic', nameAr: 'إنفوجرافيك تعليمي', nameEn: 'Educational Infographic', sourceId: 'canva', cat: 'تعليمي', prompt: 'عرض إنفوجرافيك تعليمي عن مراحل النظام الشمسي بأرقام وحقائق مبسطة', format: 'presentation', themeId: 'liquid', numCards: 6 },
  // Slidesgo
  { id: 'sg-lesson', nameAr: 'درس تفاعلي منظم', nameEn: 'Interactive Lesson Deck', sourceId: 'slidesgo', cat: 'تعليمي', prompt: 'درس تفاعلي في الرياضيات: الكسور بأمثلة من الحياة وأنشطة صفية وتقويم', format: 'presentation', themeId: 'liquid', numCards: 10 },
  { id: 'sg-academic', nameAr: 'عرض جامعي أكاديمي', nameEn: 'Academic University Deck', sourceId: 'slidesgo', cat: 'تعليمي', prompt: 'بحث جامعي عن أثر الذكاء الاصطناعي في التعليم: مشكلة وأهداف ونتائج وتوصيات', format: 'document', themeId: 'paper', numCards: 12 },
  { id: 'sg-activity', nameAr: 'نشاط مدرسي مرح', nameEn: 'Playful School Activity', sourceId: 'slidesgo', cat: 'تعليمي', prompt: 'عرض نشاط مدرسي لحل المشكلات: تحديات فرق ونقاط وخطط تنفيذ', format: 'presentation', themeId: 'sorbet', numCards: 7 },
  // SlidesCarnival
  { id: 'sc-student', nameAr: 'عرض طلابي خفيف', nameEn: 'Light Student Presentation', sourceId: 'slidescarnival', cat: 'تعليمي', prompt: 'عرض طلابي قصير عن هواية القراءة: لماذا نحبها وكيف نبدأ عادة يومية', format: 'presentation', themeId: 'sorbet', numCards: 6 },
  { id: 'sc-workshop', nameAr: 'ورشة مدرسية', nameEn: 'Teacher Workshop', sourceId: 'slidescarnival', cat: 'تعليمي', prompt: 'ورشة عمل للمعلمين حول إدارة الصف: استراتيجيات عملية وأدوات متابعة', format: 'presentation', themeId: 'forest', numCards: 8 },
  // Freepik
  { id: 'fk-portfolio', nameAr: 'بورتفوليو مصمّم', nameEn: 'Designer Portfolio', sourceId: 'freepik', cat: 'أعمال', prompt: 'بورتفوليو مصمم جرافيك: نبذة وأعمال مختارة وخدمات وخطوات بدء مشروع', format: 'presentation', themeId: 'midnight', numCards: 10 },
  { id: 'fk-brand', nameAr: 'هوية بصرية لمنتج', nameEn: 'Product Visual Identity', sourceId: 'freepik', cat: 'تسويق', prompt: 'عرض هوية بصرية لمنتج قهوة مختصة: الشعار والألوان والتطبيقات وخطة الإطلاق', format: 'social', themeId: 'neon', numCards: 6 },
  // Google Slides
  { id: 'gg-simple', nameAr: 'ثيم تعاوني بسيط', nameEn: 'Simple Collaborative Theme', sourceId: 'google', cat: 'أعمال', prompt: 'عرض فريق عمل بسيط: أهداف الأسبوع والمهام والمخرجات والمواعيد', format: 'presentation', themeId: 'liquid', numCards: 6 },
  { id: 'gg-meeting', nameAr: 'تحديث اجتماع الفريق', nameEn: 'Team Meeting Update', sourceId: 'google', cat: 'أعمال', prompt: 'عرض تحديث اجتماع أسبوعي: إنجازات وعوائق وقرارات وخطوات قادمة', format: 'presentation', themeId: 'forest', numCards: 7 },
  // Envato Elements
  { id: 'ev-corporate', nameAr: 'عرض مؤسسي فاخر', nameEn: 'Premium Corporate Deck', sourceId: 'envato', cat: 'أعمال', prompt: 'عرض مؤسسي لشركة استشارات: خدمات وقطاعات عمل ونتائج وفريق قيادي', format: 'presentation', themeId: 'midnight', numCards: 12 },
  { id: 'ev-investment', nameAr: 'Pitch استثماري', nameEn: 'Investment Pitch', sourceId: 'envato', cat: 'أعمال', prompt: 'Pitch استثماري لمنصة تعليم إلكتروني: سوق وميزة تنافسية وخطة تمويل', format: 'presentation', themeId: 'neon', numCards: 10 },
  // Creative Market
  { id: 'cm-designer', nameAr: 'معرض مصمم مستقل', nameEn: 'Indie Designer Showcase', sourceId: 'creativemarket', cat: 'تسويق', prompt: 'معرض أعمال مصمم مستقل: تخصصات ومشاريع وأسعار باقات وطريقة طلب', format: 'presentation', themeId: 'sorbet', numCards: 8 },
  { id: 'cm-launch', nameAr: 'إطلاق علامة مستقلة', nameEn: 'Indie Brand Launch', sourceId: 'creativemarket', cat: 'تسويق', prompt: 'إطلاق علامة عطور مستقلة: قصة العلامة والمنتجات والجمهور وقنوات البيع', format: 'social', themeId: 'liquid', numCards: 6 },
  // TemplateMonster
  { id: 'tm-company', nameAr: 'عرض شركات جاهز', nameEn: 'Ready Company Presentation', sourceId: 'templatemonster', cat: 'أعمال', prompt: 'عرض شركات جاهز لشركة لوجستيات: خدمات وشبكة فروع وأرقام أداء', format: 'presentation', themeId: 'midnight', numCards: 9 },
  { id: 'tm-sales', nameAr: 'عرض مبيعات', nameEn: 'Sales Deck', sourceId: 'templatemonster', cat: 'تسويق', prompt: 'عرض مبيعات لبرنامج إدارة مخازن: فوائد وأسعار وشهادات عملاء وخطة تجربة', format: 'presentation', themeId: 'liquid', numCards: 8 },
  // SlideModel
  { id: 'sm-corporate', nameAr: 'مستند مؤسسي شامل', nameEn: 'Comprehensive Corporate Document', sourceId: 'slidemodel', cat: 'تقارير ومستندات', prompt: 'مستند مؤسسي شامل عن التحول الرقمي: رؤية ومبادرات ومؤشرات قياس وحوكمة', format: 'document', themeId: 'paper', numCards: 14 },
  { id: 'sm-board', nameAr: 'تقرير مجلس الإدارة', nameEn: 'Board Report', sourceId: 'slidemodel', cat: 'تقارير ومستندات', prompt: 'تقرير مجلس إدارة: أداء مالي ومخاطر استراتيجية وقرارات مطلوبة', format: 'presentation', themeId: 'midnight', numCards: 11 },
  // Pitch
  { id: 'pt-collab', nameAr: 'Pitch تعاوني', nameEn: 'Collaborative Pitch Deck', sourceId: 'pitch', cat: 'أعمال', prompt: 'Pitch deck تعاوني لفريق ناشئ في التقنية المالية: مشكلة وحل ونمو وعرض تمويل', format: 'presentation', themeId: 'liquid', numCards: 9 },
  { id: 'pt-startup', nameAr: 'عرض شركة ناشئة', nameEn: 'Startup Pitch', sourceId: 'pitch', cat: 'أعمال', prompt: 'عرض تقديم شركة ناشئة في مجال الصحة: منتج وسوق وخطة دخول السوق', format: 'presentation', themeId: 'neon', numCards: 10 },
  // Visme
  { id: 'vs-data', nameAr: 'تقرير مرئي بالبيانات', nameEn: 'Visual Data Report', sourceId: 'visme', cat: 'تقارير ومستندات', prompt: 'تقرير مرئي عن اتجاهات العمل عن بُعد: رسوم وأرقام واستنتاجات وتوصيات', format: 'document', themeId: 'forest', numCards: 9 },
  { id: 'vs-infographic', nameAr: 'إنفوجرافيك تقريري', nameEn: 'Report Infographic', sourceId: 'visme', cat: 'تقارير ومستندات', prompt: 'عرض إنفوجرافيك عن مؤشرات الصحة العامة في مدينة: بيانات ورسوم وخلاصات', format: 'presentation', themeId: 'sorbet', numCards: 7 },
  // Beautiful.ai
  { id: 'ba-smart', nameAr: 'عرض ذكي متكيف', nameEn: 'Smart Adaptive Deck', sourceId: 'beautiful', cat: 'عروض', prompt: 'عرض ذكي عن إدارة المشاريع الرشيقة: تخطيطات تتكيف مع المحتوى ومراحل التنفيذ', format: 'presentation', themeId: 'midnight', numCards: 8 },
  { id: 'ba-auto', nameAr: 'Pitch بتخطيطات تلقائية', nameEn: 'Auto-Layout Pitch', sourceId: 'beautiful', cat: 'عروض', prompt: 'Pitch بمنتج ذكاء اصطناعي للمدارس: مشكلة وحل ونموذج عمل وخطة نمو', format: 'presentation', themeId: 'sorbet', numCards: 9 },
]
