import { LanguageMode, PaperOrientation } from '../types/sanadino';

export type ResumePaperSize = 'A4' | 'A5' | 'A3';
export type ResumePhotoShape = 'circle' | 'square' | 'diamond';
export type ResumeQrPlacement = 'sidebar' | 'replace-photo';

export type ResumeLayoutVariant =
  | 'curved_wave_sidebar'
  | 'geometric_diagonal'
  | 'timeline_charcoal'
  | 'turquoise_split'
  | 'minimal_editorial'
  | 'executive_gold'
  | 'clinical_clean'
  | 'dark_luxury'
  | 'infographic_studio'
  | 'diplomatic_frame';

export interface ResumeTemplateDef {
  id: string;
  nameFa: string;
  nameEn: string;
  descFa: string;
  descEn: string;
  isVip: boolean;
  defaultAccent: string;
  secondaryHex: string;
  surfaceTint: string;
  layout: ResumeLayoutVariant;
}

export interface ResumeExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  highlights: string;
}

export interface ResumeEducationItem {
  id: string;
  degree: string;
  school: string;
  year: string;
}

export interface ResumeCourseItem {
  id: string;
  title: string;
  provider: string;
  year: string;
}

export interface ResumeProjectItem {
  id: string;
  title: string;
  roleOrStack: string;
  year: string;
  summary: string;
}

export interface ManualTextStyle {
  bold?: boolean;
  fontSizeDelta?: number; // px offset e.g. -2 to +10
  color?: string;
  align?: 'right' | 'center' | 'left';
}

export interface ResumeCustomBlock {
  id: string;
  kind: 'text' | 'divider';
  text?: string;
  xPct: number;
  yPct: number;
  widthPct: number;
  bold?: boolean;
  fontSizePx?: number;
  color?: string;
  align?: 'right' | 'center' | 'left';
  showBorder?: boolean;
}

export interface ResumeData {
  id: string;
  lang: LanguageMode;
  templateId: string;
  accentColor: string;
  paperSize: ResumePaperSize;
  orientation: PaperOrientation;
  photoShape: ResumePhotoShape;
  qrEnabled: boolean; // Always OFF (false) by default
  qrPlacement: ResumeQrPlacement;
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  portfolioUrl: string;
  summary: string;
  photoDataUrl: string;
  experiences: ResumeExperienceItem[];
  education: ResumeEducationItem[];
  skills: string[];
  skillLevels: Record<string, number>;
  languages: string[];
  courses: ResumeCourseItem[];
  projects: ResumeProjectItem[];
  manualStyleMap: Record<string, ManualTextStyle>;
  customBlocks: ResumeCustomBlock[];
}

export interface ResumeAtsBreakdown {
  contact: number;
  summary: number;
  experience: number;
  skills: number;
}

export interface ResumeAtsResult {
  score: number;
  breakdown: ResumeAtsBreakdown;
  tips: string[];
}

export const RESUME_ACCENT_SWATCHES: string[] = [
  '#6D28D9',
  '#0F1E3D',
  '#0D9488',
  '#D97706',
  '#2563EB',
  '#E11D48',
  '#059669',
  '#1E293B',
];

export const RESUME_TEMPLATES: ResumeTemplateDef[] = [
  // 5 Standard / Pro Designer Templates
  {
    id: 'curved-purple-pro',
    nameFa: 'قالب منحنی مدرن بنفش',
    nameEn: 'Curved Modern Purple',
    descFa: 'موج‌های گرافیکی منحنی بنفش، تیترهای کپسولی و نوار مهارت‌های مدرن',
    descEn: 'Flowing SVG curved sidebar wave, capsule headings & modern skill gauges',
    isVip: false,
    defaultAccent: '#6D28D9',
    secondaryHex: '#0EA5E9',
    surfaceTint: '#F5F3FF',
    layout: 'curved_wave_sidebar',
  },
  {
    id: 'executive-geometric',
    nameFa: 'قالب هندسی سرمه‌ای و طلایی',
    nameEn: 'Geometric Navy & Gold',
    descFa: 'سربرگ مورب هندسی، کادر الماس و نمودار دایره‌ای پیشرفت مهارت‌ها',
    descEn: 'Diagonal geometric header, crisp accent lines & circular skill gauges',
    isVip: false,
    defaultAccent: '#0F1E3D',
    secondaryHex: '#D97706',
    surfaceTint: '#F8FAFC',
    layout: 'geometric_diagonal',
  },
  {
    id: 'creative-mustard-dark',
    nameFa: 'قالب خلاقانه زرد خردلی و ذغالی',
    nameEn: 'Creative Mustard & Charcoal',
    descFa: 'تایم‌لاین عمودی خردلی با ستون ذغالی شیک برای طراحان و مدیران پروژه',
    descEn: 'High-contrast charcoal split with warm mustard timeline milestones',
    isVip: false,
    defaultAccent: '#D97706',
    secondaryHex: '#1E293B',
    surfaceTint: '#FFFBEB',
    layout: 'timeline_charcoal',
  },
  {
    id: 'creative-turquoise-navy',
    nameFa: 'قالب خلاقانه فیروزه‌ای و سرمه‌ای',
    nameEn: 'Creative Turquoise & Navy',
    descFa: 'ترکیب دو رنگ پرانرژی سرمه‌ای و فیروزه‌ای مناسب مهندسان و تیم‌های استارتاپی',
    descEn: 'Deep navy & turquoise dual-tone split built for product, engineering & growth',
    isVip: false,
    defaultAccent: '#0D9488',
    secondaryHex: '#0F1E3D',
    surfaceTint: '#F0FDFA',
    layout: 'turquoise_split',
  },
  {
    id: 'minimalist-freelancer',
    nameFa: 'قالب مینیمال فریلنسری و استاندارد',
    nameEn: 'Minimalist Freelancer ATS',
    descFa: 'چیدمان فوق‌خوانا و بهینه برای سیستم‌های ATS و ارائه مستقیم به کارفرمایان',
    descEn: 'Crisp single-column ATS structure showcasing deliverables and client projects',
    isVip: false,
    defaultAccent: '#2563EB',
    secondaryHex: '#0F172A',
    surfaceTint: '#EFF6FF',
    layout: 'minimal_editorial',
  },

  // 5 VIP Ultra Designer Templates
  {
    id: 'corporate-executive',
    nameFa: 'قالب شرکتی و مدیریتی کلاسیک',
    nameEn: 'Corporate Executive Gold',
    descFa: 'خطوط اشرافی دوگانه و سربرگ متقارن ویژه مدیران عامل و معاونان سازمان',
    descEn: 'Formal double hairline executive header built for directors & C-suite leaders',
    isVip: true,
    defaultAccent: '#B45309',
    secondaryHex: '#0F1E3D',
    surfaceTint: '#FFFBEB',
    layout: 'executive_gold',
  },
  {
    id: 'academic-scholar',
    nameFa: 'قالب آکادمیک، پزشکی و پژوهشی',
    nameEn: 'Academic & Clinical Scholar',
    descFa: 'ساختار علمی تمیز با تمرکز بر تحصیلات، مقالات، دوره‌ها و پروژه‌های پژوهشی',
    descEn: 'Structured scholar layout highlighting publications, courses & research',
    isVip: true,
    defaultAccent: '#0369A1',
    secondaryHex: '#0D9488',
    surfaceTint: '#F0F9FF',
    layout: 'clinical_clean',
  },
  {
    id: 'dark-luxury-ultra',
    nameFa: 'قالب لوکس تیره و طلایی',
    nameEn: 'Dark Luxury Noir & Gold',
    descFa: 'پس‌زمینه ذغالی عمیق در سربرگ و ستون کنار با جزئیات طلایی بسیار چشم‌نواز',
    descEn: 'Obsidian slate executive contrast paired with subtle brushed gold accents',
    isVip: true,
    defaultAccent: '#F59E0B',
    secondaryHex: '#0F172A',
    surfaceTint: '#1E293B',
    layout: 'dark_luxury',
  },
  {
    id: 'infographic-color-ultra',
    nameFa: 'قالب اینفوگرافیک رنگی و گرافیست',
    nameEn: 'Infographic Color Studio',
    descFa: 'نمودارهای حلقه‌ای مهارت‌ها، کارت‌های پروژه رنگی و طراحی چندلایه گرافیکی',
    descEn: 'Visual circular skill donuts, vibrant color pills & creative project cards',
    isVip: true,
    defaultAccent: '#E11D48',
    secondaryHex: '#7C3AED',
    surfaceTint: '#FFF1F2',
    layout: 'infographic_studio',
  },
  {
    id: 'bilingual-diplomatic',
    nameFa: 'قالب دیپلماتیک و بین‌المللی',
    nameEn: 'International Diplomatic Frame',
    descFa: 'کادر رسمی و متوازن برای اپلای، سفارت، شرکت‌های بین‌المللی و مشاوران حقوقی',
    descEn: 'Symmetrical formal frame built for legal counsel and global applications',
    isVip: true,
    defaultAccent: '#059669',
    secondaryHex: '#0F1E3D',
    surfaceTint: '#ECFDF5',
    layout: 'diplomatic_frame',
  },
];

const LEGACY_TEMPLATE_MAP: Record<string, string> = {
  'modern-navy': 'creative-turquoise-navy',
  'emerald-fintech': 'executive-geometric',
  'minimal-editorial': 'minimalist-freelancer',
  'executive-gold': 'corporate-executive',
  'creative-coral': 'infographic-color-ultra',
  'tech-gradient': 'curved-purple-pro',
  'medical-clean': 'academic-scholar',
};

export function findResumeTemplate(id?: string): ResumeTemplateDef {
  if (!id) return RESUME_TEMPLATES[0];
  const direct = RESUME_TEMPLATES.find((t) => t.id === id);
  if (direct) return direct;
  const mappedId = LEGACY_TEMPLATE_MAP[id];
  if (mappedId) {
    const legacy = RESUME_TEMPLATES.find((t) => t.id === mappedId);
    if (legacy) return legacy;
  }
  return RESUME_TEMPLATES[0];
}

export const DEFAULT_RESUME_FA: ResumeData = {
  id: 'resume-draft-fa-1',
  lang: 'fa',
  templateId: 'curved-purple-pro',
  accentColor: '#6D28D9',
  paperSize: 'A4',
  orientation: 'portrait',
  photoShape: 'circle',
  qrEnabled: false,
  qrPlacement: 'sidebar',
  fullName: 'پارسا محمودی',
  jobTitle: 'مدیر ارشد محصول و معمار تجربه کاربری دیجیتال',
  email: 'parsa.mahmoodi@example.ir',
  phone: '۰۹۱۲۳۴۵۶۷۸۹',
  location: 'تهران، ایران',
  website: 'linkedin.com/in/parsa-mahmoodi',
  portfolioUrl: 'https://deskoplus.ir',
  summary:
    'مدیر محصول با بیش از ۶ سال سابقه طراحی و راه‌اندازی پلتفرم‌های فین‌تک و SaaS. مسلط به تعریف نقشه راه محصول، تحلیل قیف تبدیل کاربران و رهبری تیم‌های چابک فنی و طراحی با رشد ۳۸ درصدی نرخ نگهداری مشتریان در دو سال اخیر.',
  photoDataUrl: '',
  experiences: [
    {
      id: 'exp-1',
      role: 'مدیر ارشد محصول (Senior Product Manager)',
      company: 'گروه فناوری پرداخت نوین',
      period: '۱۴۰۱ تا اکنون',
      highlights:
        'بازطراحی جریان ثبت‌نام و احراز هویت که منجر به کاهش ۴۲٪ ریزش کاربران شد.\nمدیریت همزمان ۳ اسکواد فنی (۱۸ نفر) و راه‌اندازی پنل تسویه هوشمند کسب‌وکارها.',
    },
    {
      id: 'exp-2',
      role: 'تحلیلگر و مالک محصول (Product Owner)',
      company: 'استارتاپ تجارت هوشمند سپهر',
      period: '۱۳۹۸ تا ۱۴۰۱',
      highlights:
        'تدوین مستندات PRD و تعریف شاخص‌های کلیدی عملکرد (KPI) برای سرویس فاکتور آنلاین.\nافزایش ۲.۴ برابری درآمد اشتراک ماهانه از طریق تست‌های A/B روی صفحه قیمت‌گذاری.',
    },
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'کارشناسی ارشد مدیریت کسب‌وکار (MBA - گرایش استراتژی)',
      school: 'دانشگاه صنعتی شریف',
      year: '۱۳۹۸',
    },
    {
      id: 'edu-2',
      degree: 'کارشناسی مهندسی صنایع',
      school: 'دانشگاه تهران',
      year: '۱۳۹۶',
    },
  ],
  skills: [
    'استراتژی محصول و OKR',
    'تحلیل داده (SQL / Mixpanel)',
    'طراحی تجربه کاربری و فیگما',
    'مدیریت چابک (Scrum / Jira)',
    'بهینه‌سازی نرخ تبدیل (CRO)',
    'معماری SaaS و فین‌تک',
  ],
  skillLevels: {
    'استراتژی محصول و OKR': 95,
    'تحلیل داده (SQL / Mixpanel)': 88,
    'طراحی تجربه کاربری و فیگما': 86,
    'مدیریت چابک (Scrum / Jira)': 92,
    'بهینه‌سازی نرخ تبدیل (CRO)': 84,
    'معماری SaaS و فین‌تک': 90,
  },
  languages: ['فارسی (زبان مادری)', 'انگلیسی (پیشرفته C1 · آیلتس ۷.۵)'],
  courses: [
    {
      id: 'crs-1',
      title: 'گواهینامه تخصصی مدیریت محصول پیشرفته (PMC)',
      provider: 'آکادمی Product School',
      year: '۱۴۰۳',
    },
    {
      id: 'crs-2',
      title: 'تحلیل رفتار کاربران و رشد محصول (Product Analytics)',
      provider: 'دوره تخصصی آنلاین',
      year: '۱۴۰۱',
    },
  ],
  projects: [
    {
      id: 'prj-1',
      title: 'پلتفرم صدور هوشمند فاکتور و کیف پول B2B',
      roleOrStack: 'طراحی محصول · فین‌تک · SQL',
      year: '۱۴۰۳',
      summary: 'افزایش ۳۸ درصدی تراکنش‌های ماهانه و کاهش زمان تسویه پذیرندگان به کمتر از ۱۲ ساعت.',
    },
    {
      id: 'prj-2',
      title: 'سیستم طراحی یکپارچه موبایل و دسکتاپ (Design System)',
      roleOrStack: 'Figma · UX Research · A/B Testing',
      year: '۱۴۰۲',
      summary: 'یکپارچه‌سازی ۴۵ کامپوننت کلیدی و افزایش ۲۵٪ سرعت تحویل اسپرینت‌های فنی.',
    },
  ],
  manualStyleMap: {},
  customBlocks: [],
};

export const DEFAULT_RESUME_EN: ResumeData = {
  id: 'resume-draft-en-1',
  lang: 'en',
  templateId: 'curved-purple-pro',
  accentColor: '#6D28D9',
  paperSize: 'A4',
  orientation: 'portrait',
  photoShape: 'circle',
  qrEnabled: false,
  qrPlacement: 'sidebar',
  fullName: 'Parsa Mahmoodi',
  jobTitle: 'Senior Product Manager & SaaS Strategist',
  email: 'parsa.mahmoodi@example.com',
  phone: '+98 912 345 6789',
  location: 'Tehran / Remote',
  website: 'linkedin.com/in/parsa-mahmoodi',
  portfolioUrl: 'https://deskoplus.ir',
  summary:
    'Product leader with 6+ years scaling fintech and B2B SaaS workflows. Proven track record shipping conversion-driven onboarding, analytics instrumentation, and cross-functional roadmaps that lifted net retention by 38% across web and mobile.',
  photoDataUrl: '',
  experiences: [
    {
      id: 'exp-en-1',
      role: 'Senior Product Manager',
      company: 'Novin PayTech Group',
      period: '2022 – Present',
      highlights:
        'Redesigned KYC onboarding flow, cutting drop-off by 42% within 90 days.\nLed 3 cross-functional squads (18 engineers & designers) launching instant merchant settlement.',
    },
    {
      id: 'exp-en-2',
      role: 'Product Owner',
      company: 'Sepehr Commerce Labs',
      period: '2019 – 2022',
      highlights:
        'Authored PRDs and KPI telemetry for B2B invoicing and recurring billing modules.\nGrew monthly recurring subscription conversion 2.4x via structured pricing experiments.',
    },
  ],
  education: [
    {
      id: 'edu-en-1',
      degree: 'Master of Business Administration (Strategy)',
      school: 'Sharif University of Technology',
      year: '2019',
    },
    {
      id: 'edu-en-2',
      degree: 'B.Sc. in Industrial Engineering',
      school: 'University of Tehran',
      year: '2017',
    },
  ],
  skills: [
    'Product Strategy & OKRs',
    'SQL & Funnel Analytics',
    'Agile Delivery (Scrum / Jira)',
    'UX Wireframing & Figma',
    'Pricing & Growth CRO',
    'API & B2B Integrations',
  ],
  skillLevels: {
    'Product Strategy & OKRs': 95,
    'SQL & Funnel Analytics': 88,
    'Agile Delivery (Scrum / Jira)': 92,
    'UX Wireframing & Figma': 86,
    'Pricing & Growth CRO': 84,
    'API & B2B Integrations': 90,
  },
  languages: ['Persian (Native)', 'English (C1 Professional)'],
  courses: [
    {
      id: 'crs-en-1',
      title: 'Product Management Certificate (PMC)',
      provider: 'Product School',
      year: '2024',
    },
    {
      id: 'crs-en-2',
      title: 'Growth & Retention Experimentation',
      provider: 'Reforge Executive Track',
      year: '2023',
    },
  ],
  projects: [
    {
      id: 'prj-en-1',
      title: 'B2B Smart Invoicing & Merchant Wallet',
      roleOrStack: 'Product Lead · Fintech · SQL',
      year: '2024',
      summary: 'Boosted monthly recurring payment volume by 38% and cut payout latency under 12h.',
    },
    {
      id: 'prj-en-2',
      title: 'Unified Multi-Platform Design System',
      roleOrStack: 'Figma · UX Research · CRO',
      year: '2023',
      summary: 'Standardized 45 core UI components, accelerating frontend sprint delivery by 25%.',
    },
  ],
  manualStyleMap: {},
  customBlocks: [],
};

export function normalizeResumeData(
  raw: Partial<ResumeData> | null | undefined,
  fallbackLang: LanguageMode = 'fa'
): ResumeData {
  const base = fallbackLang === 'en' ? DEFAULT_RESUME_EN : DEFAULT_RESUME_FA;
  if (!raw || typeof raw !== 'object') return base;
  const tpl = findResumeTemplate(raw.templateId);
  return {
    ...base,
    ...raw,
    lang: raw.lang === 'en' || raw.lang === 'fa' ? raw.lang : base.lang,
    templateId: tpl.id,
    accentColor: raw.accentColor || tpl.defaultAccent,
    paperSize: raw.paperSize === 'A5' || raw.paperSize === 'A3' ? raw.paperSize : 'A4',
    orientation: raw.orientation === 'landscape' ? 'landscape' : 'portrait',
    photoShape:
      raw.photoShape === 'square' || raw.photoShape === 'diamond' ? raw.photoShape : 'circle',
    qrEnabled: Boolean(raw.qrEnabled),
    qrPlacement: raw.qrPlacement === 'replace-photo' ? 'replace-photo' : 'sidebar',
    experiences: Array.isArray(raw.experiences) ? raw.experiences : base.experiences,
    education: Array.isArray(raw.education) ? raw.education : base.education,
    skills: Array.isArray(raw.skills) ? raw.skills : base.skills,
    skillLevels:
      raw.skillLevels && typeof raw.skillLevels === 'object' ? raw.skillLevels : base.skillLevels,
    languages: Array.isArray(raw.languages) ? raw.languages : base.languages,
    courses: Array.isArray(raw.courses) ? raw.courses : base.courses,
    projects: Array.isArray(raw.projects) ? raw.projects : base.projects,
    manualStyleMap:
      raw.manualStyleMap && typeof raw.manualStyleMap === 'object' ? raw.manualStyleMap : {},
    customBlocks: Array.isArray(raw.customBlocks) ? raw.customBlocks : [],
  };
}

export function computeResumeAtsScore(
  resume: ResumeData,
  uiLang: LanguageMode
): ResumeAtsResult {
  const isEn = uiLang === 'en';
  const tips: string[] = [];

  // 1. Contact completeness (max 25)
  let contact = 0;
  if (resume.fullName.trim().length >= 3) contact += 6;
  if (resume.jobTitle.trim().length >= 3) contact += 5;
  if (resume.email.includes('@')) contact += 6;
  if (resume.phone.trim().length >= 7) contact += 5;
  if (resume.location.trim().length >= 2) contact += 3;
  if (contact < 22) {
    tips.push(
      isEn
        ? 'Complete name, target role, email, phone, and city for full ATS contact parsing.'
        : 'اطلاعات تماس شامل نام، عنوان شغلی، ایمیل معتبر، شماره تماس و شهر را کامل کنید.'
    );
  }

  // 2. Summary quality (max 20)
  const summaryLen = resume.summary.trim().length;
  let summary = 0;
  if (summaryLen >= 120) summary = 20;
  else if (summaryLen >= 60) summary = 13;
  else if (summaryLen >= 20) summary = 7;
  if (summary < 18) {
    tips.push(
      isEn
        ? 'Expand your professional summary to 2–4 concise lines highlighting measurable impact.'
        : 'خلاصه حرفه‌ای را در ۲ تا ۴ خط با تاکید بر دستاوردهای عددی و تخصصی تکمیل کنید.'
    );
  }

  // 3. Experience & quantified achievements (max 35)
  const filledExps = resume.experiences.filter(
    (e) => e.role.trim().length > 1 && e.company.trim().length > 1
  );
  let experience = Math.min(20, filledExps.length * 10);
  const allHighlights = filledExps.map((e) => e.highlights).join(' ');
  const hasMetrics = /[\d۰-۹%+]/.test(allHighlights);
  const highlightLines = filledExps.reduce(
    (acc, e) => acc + e.highlights.split('\n').filter((l) => l.trim().length > 6).length,
    0
  );
  experience += Math.min(10, highlightLines * 3);
  if (hasMetrics) experience += 5;
  experience = Math.min(35, experience);

  if (filledExps.length === 0) {
    tips.push(
      isEn
        ? 'Add at least 1–2 relevant work experiences with bulleted achievements.'
        : 'حداقل ۱ تا ۲ سابقه شغلی مرتبط همراه با شرح دستاوردها اضافه کنید.'
    );
  } else if (!hasMetrics) {
    tips.push(
      isEn
        ? 'Include numbers or percentages (e.g. +35%, 3 squads) in experience bullets to boost ATS ranking.'
        : 'در شرح سوابق شغلی از اعداد و درصد دستاورد (مانند رشد ۴۰٪ یا مدیریت ۵ پروژه) استفاده کنید.'
    );
  }

  // 4. Skills, Education, Courses & Projects (max 20)
  const skillCount = resume.skills.filter((s) => s.trim().length > 0).length;
  const eduCount = resume.education.filter((e) => e.degree.trim().length > 1).length;
  const bonusCount = (resume.projects?.length ?? 0) + (resume.courses?.length ?? 0);
  let skills = Math.min(12, Math.round((Math.min(skillCount, 6) / 6) * 12));
  skills += eduCount > 0 ? 5 : 0;
  skills += bonusCount > 0 ? 3 : 0;
  skills = Math.min(20, skills);

  if (skillCount < 4) {
    tips.push(
      isEn
        ? 'Add at least 5–6 targeted hard and soft skills matching your job description.'
        : 'حداقل ۵ تا ۶ مهارت کلیدی تخصصی مرتبط با آگهی شغلی درج نمایید.'
    );
  }
  if (eduCount === 0) {
    tips.push(
      isEn
        ? 'Include your latest degree or certification in Education.'
        : 'سوابق تحصیلی یا گواهینامه‌های معتبر خود را در بخش تحصیلات وارد کنید.'
    );
  }

  const score = Math.max(0, Math.min(100, contact + summary + experience + skills));
  return {
    score,
    breakdown: { contact, summary, experience, skills },
    tips: tips.slice(0, 3),
  };
}
