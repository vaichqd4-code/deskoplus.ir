import { LanguageMode } from '../types/sanadino';

export type ResumeLayoutVariant =
  | 'sidebar_split'
  | 'banner_two_col'
  | 'minimal_editorial'
  | 'executive_gold'
  | 'creative_studio'
  | 'tech_dark_header'
  | 'clinical_clean'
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

export interface ResumeData {
  id: string;
  lang: LanguageMode;
  templateId: string;
  accentColor: string;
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
  languages: string[];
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
  '#0F1E3D',
  '#059669',
  '#2563EB',
  '#B45309',
  '#E11D48',
  '#7C3AED',
  '#0D9488',
  '#334155',
];

export const RESUME_TEMPLATES: ResumeTemplateDef[] = [
  // 3 Standard / Pro templates
  {
    id: 'modern-navy',
    nameFa: 'سرمه‌ای مدرن',
    nameEn: 'Modern Navy Split',
    descFa: 'ستون کناری منظم با سلسله‌مراتب واضح برای مشاغل مدیریتی و اداری',
    descEn: 'Clean sidebar split ideal for management, operations, and corporate roles',
    isVip: false,
    defaultAccent: '#0F1E3D',
    secondaryHex: '#2563EB',
    surfaceTint: '#F1F5F9',
    layout: 'sidebar_split',
  },
  {
    id: 'emerald-fintech',
    nameFa: 'سبز زمردی فین‌تک',
    nameEn: 'Emerald Fintech',
    descFa: 'سربرگ رنگی پویا و چینش دو ستونه مناسب محصول، فروش و استارتاپ‌ها',
    descEn: 'Vibrant top banner with crisp two-column grid for product & fintech',
    isVip: false,
    defaultAccent: '#059669',
    secondaryHex: '#0D9488',
    surfaceTint: '#ECFDF5',
    layout: 'banner_two_col',
  },
  {
    id: 'minimal-editorial',
    nameFa: 'مینیمال تحریریه',
    nameEn: 'Minimal Editorial',
    descFa: 'طراحی سفید و فوق‌خوانا سازگار با سیستم‌های غربالگری خودکار ATS',
    descEn: 'High-readability single-column editorial structure tailored for ATS parsers',
    isVip: false,
    defaultAccent: '#334155',
    secondaryHex: '#64748B',
    surfaceTint: '#F8FAFC',
    layout: 'minimal_editorial',
  },

  // 5 VIP Ultra designer templates
  {
    id: 'executive-gold',
    nameFa: 'مدیران ارشد طلایی',
    nameEn: 'Executive Gold',
    descFa: 'نوار طلایی کلاسیک و حاشیه اشرافی ویژه مدیران عامل و هیئت‌مدیره',
    descEn: 'Brushed gold accent and executive prestige layout for C-level & directors',
    isVip: true,
    defaultAccent: '#B45309',
    secondaryHex: '#0F1E3D',
    surfaceTint: '#FFFBEB',
    layout: 'executive_gold',
  },
  {
    id: 'creative-coral',
    nameFa: 'استودیو خلاقانه مرجانی',
    nameEn: 'Creative Studio Coral',
    descFa: 'ترکیب رنگی مدرن مرجانی مناسب طراحان، فریلنسرها و تیم‌های مارکتینگ',
    descEn: 'Expressive studio sidebar with portfolio QR highlight for designers & creatives',
    isVip: true,
    defaultAccent: '#E11D48',
    secondaryHex: '#4F46E5',
    surfaceTint: '#FFF1F2',
    layout: 'creative_studio',
  },
  {
    id: 'tech-gradient',
    nameFa: 'فناوری و مهندسی پیشرفته',
    nameEn: 'Tech & Engineering Pro',
    descFa: 'سربرگ تیره مهندسی با نمایش ساختاریافته استک فنی و پروژه‌ها',
    descEn: 'Crisp dark header built for software engineers, architects, and AI leads',
    isVip: true,
    defaultAccent: '#7C3AED',
    secondaryHex: '#0284C7',
    surfaceTint: '#F5F3FF',
    layout: 'tech_dark_header',
  },
  {
    id: 'medical-clean',
    nameFa: 'پزشکی، علمی و پژوهشی',
    nameEn: 'Clinical & Academic',
    descFa: 'چیدمان تمیز فیروزه‌ای مناسب پزشکان، پژوهشگران و اساتید دانشگاه',
    descEn: 'Clean clinical teal layout structured for physicians, researchers, and faculty',
    isVip: true,
    defaultAccent: '#0D9488',
    secondaryHex: '#0369A1',
    surfaceTint: '#F0FDFA',
    layout: 'clinical_clean',
  },
  {
    id: 'bilingual-diplomatic',
    nameFa: 'دیپلماتیک و بین‌المللی',
    nameEn: 'International Diplomatic',
    descFa: 'کادر رسمی متقارن برای اپلای بین‌المللی، حقوقی و شرکت‌های چندملیتی',
    descEn: 'Symmetrical formal frame built for legal counsel and international applications',
    isVip: true,
    defaultAccent: '#2563EB',
    secondaryHex: '#0F1E3D',
    surfaceTint: '#EFF6FF',
    layout: 'diplomatic_frame',
  },
];

export const DEFAULT_RESUME_FA: ResumeData = {
  id: 'resume-draft-fa-1',
  lang: 'fa',
  templateId: 'modern-navy',
  accentColor: '#0F1E3D',
  fullName: 'پارسا محمودی',
  jobTitle: 'مدیر ارشد محصول و تحلیلگر کسب‌وکار دیجیتال',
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
    'طراحی تجربه کاربری و وایرفریم',
    'مدیریت چابک (Scrum / Jira)',
    'بهینه‌سازی نرخ تبدیل (CRO)',
    'تدوین قراردادهای همکاری فنی',
  ],
  languages: ['فارسی (زبان مادری)', 'انگلیسی (پیشرفته C1 - آیلتس ۷.۵)'],
};

export const DEFAULT_RESUME_EN: ResumeData = {
  id: 'resume-draft-en-1',
  lang: 'en',
  templateId: 'modern-navy',
  accentColor: '#0F1E3D',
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
  languages: ['Persian (Native)', 'English (C1 Professional)'],
};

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

  // 4. Skills & Education (max 20)
  const skillCount = resume.skills.filter((s) => s.trim().length > 0).length;
  const eduCount = resume.education.filter((e) => e.degree.trim().length > 1).length;
  let skills = Math.min(14, Math.round((Math.min(skillCount, 6) / 6) * 14));
  skills += eduCount > 0 ? 6 : 0;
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
