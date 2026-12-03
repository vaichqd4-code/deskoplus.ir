import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_HERO_SLIDES,
  DEFAULT_PLANS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TEMPLATES,
} from '../data/defaultData';
import {
  AppRoute,
  BlogPost,
  CheckoutTarget,
  ContractTemplate,
  LanguageMode,
  LegalModalType,
  PrintPortalDocumentState,
  SavedDocument,
  SiteSettings,
  SubscriptionPlan,
  ThemeMode,
  UserAccount,
  UtilityToolId,
} from '../types/sanadino';
import { decodeSignatureReturnToken, saveLocalRemoteSignature } from '../utils/remoteSign';

const STORAGE_KEYS = {
  theme: 'deskoplus_theme_v1',
  lang: 'deskoplus_lang_v1',
  templates: 'deskoplus_templates_v1',
  blogs: 'deskoplus_blogs_v1',
  plans: 'deskoplus_plans_v1',
  settings: 'deskoplus_settings_v2',
  user: 'deskoplus_user_v1',
};

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function pruneExpiredDocs(docs: SavedDocument[]): SavedDocument[] {
  const now = Date.now();
  return docs
    .map((d) => {
      if (d.savedAtIso && d.expiresAtIso) return d;
      const savedAt = new Date().toISOString();
      const expiresAt = new Date(Date.now() + SEVEN_DAYS_MS).toISOString();
      return {
        ...d,
        savedAtIso: d.savedAtIso || savedAt,
        expiresAtIso: d.expiresAtIso || expiresAt,
        isPermanent: Boolean(d.isPermanent),
      };
    })
    .filter((d) => d.isPermanent || new Date(d.expiresAtIso).getTime() > now);
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const VALID_TOOLS: UtilityToolId[] = [
  'mahriyeh',
  'car-transfer',
  'realestate',
  'diyeh',
  'invoice',
  'receipt',
  'words',
  'loan',
];

const VALID_LEGALS: Exclude<LegalModalType, null>[] = [
  'terms',
  'privacy',
  'refund',
  'faq',
  'contact',
];

export function parseHashRoute(hashStr: string): AppRoute {
  const hash = (hashStr || '').replace(/^#/, '');
  if (hash.startsWith('tool/')) {
    const id = hash.slice(5).split('?')[0] as UtilityToolId;
    if (VALID_TOOLS.includes(id)) return { name: 'tool', toolId: id };
  }
  if (hash.startsWith('plan/')) {
    const pid = hash.slice(5).split('?')[0];
    if (pid === 'pro' || pid === 'ultra') return { name: 'plan', planId: pid };
  }
  if (hash.startsWith('blog/')) {
    const slug = decodeURIComponent(hash.slice(5).split('?')[0]);
    if (slug) return { name: 'blog', slug };
  }
  if (hash.startsWith('legal/')) {
    const lt = hash.slice(6).split('?')[0] as Exclude<LegalModalType, null>;
    if (VALID_LEGALS.includes(lt)) return { name: 'legal', legalType: lt };
  }
  if (hash.startsWith('sign/')) {
    const [pathPart, queryPart] = hash.slice(5).split('?');
    const params = new URLSearchParams(queryPart || '');
    return {
      name: 'sign',
      trackingCode: decodeURIComponent(pathPart || 'DOC'),
      payloadEncoded: params.get('p') || undefined,
    };
  }
  if (hash.startsWith('sign-return/')) {
    const [pathPart, queryPart] = hash.slice(12).split('?');
    const params = new URLSearchParams(queryPart || '');
    return {
      name: 'sign_return',
      trackingCode: decodeURIComponent(pathPart || ''),
      tokenEncoded: params.get('s') || undefined,
    };
  }
  if (hash === 'archive') {
    return { name: 'archive' };
  }
  return { name: 'home' };
}

interface SanadinoContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  lang: LanguageMode;
  setLang: (lang: LanguageMode) => void;
  toggleLang: () => void;
  route: AppRoute;
  navigateTo: (route: AppRoute, anchorId?: string) => void;
  templates: ContractTemplate[];
  setTemplates: React.Dispatch<React.SetStateAction<ContractTemplate[]>>;
  blogPosts: BlogPost[];
  setBlogPosts: React.Dispatch<React.SetStateAction<BlogPost[]>>;
  plans: SubscriptionPlan[];
  setPlans: React.Dispatch<React.SetStateAction<SubscriptionPlan[]>>;
  settings: SiteSettings;
  setSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
  user: UserAccount | null;
  loginUser: (phoneOrEmail: string) => void;
  logoutUser: () => void;
  unlockPurchase: (target: CheckoutTarget) => void;
  saveDocumentToUser: (doc: SavedDocument) => void;
  toggleDocumentPermanent: (docId: string) => void;
  deleteSavedDocument: (docId: string) => void;
  clearAllUserArchives: () => void;
  loadedDraft: SavedDocument | null;
  loadArchivedDocument: (doc: SavedDocument) => void;
  clearLoadedDraft: () => void;
  isTemplateUnlocked: (templateId: string) => boolean;
  // Global UI Modals & Drawers
  isMobileDrawerOpen: boolean;
  setMobileDrawerOpen: (v: boolean) => void;
  isAuthOpen: boolean;
  setAuthOpen: (v: boolean) => void;
  isAdminOpen: boolean;
  setAdminOpen: (v: boolean) => void;
  isSupportOpen: boolean;
  setSupportOpen: (v: boolean) => void;
  activeLegalModal: LegalModalType;
  setActiveLegalModal: (v: LegalModalType) => void;
  activeBlogPost: BlogPost | null;
  setActiveBlogPost: (post: BlogPost | null) => void;
  checkoutTarget: CheckoutTarget | null;
  setCheckoutTarget: (target: CheckoutTarget | null) => void;
  selectedTemplateId: string;
  setSelectedTemplateId: (id: string) => void;
  openTemplateInStudio: (templateId: string) => void;
  // Print Portal & Settings Modal State
  printPortalState: PrintPortalDocumentState | null;
  setPrintPortalState: React.Dispatch<React.SetStateAction<PrintPortalDocumentState | null>>;
  isPrintModalOpen: boolean;
  setPrintModalOpen: (v: boolean) => void;
  openPrintModalWithDoc: (doc: PrintPortalDocumentState) => void;
  resetAllDemoData: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const SanadinoContext = createContext<SanadinoContextValue | null>(null);

export function SanadinoProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(() =>
    readStorage<ThemeMode>(STORAGE_KEYS.theme, 'light')
  );
  const [lang, setLang] = useState<LanguageMode>(() =>
    readStorage<LanguageMode>(STORAGE_KEYS.lang, 'fa')
  );
  const [templates, setTemplates] = useState<ContractTemplate[]>(() => {
    const stored = readStorage<ContractTemplate[]>(STORAGE_KEYS.templates, DEFAULT_TEMPLATES);
    if (!Array.isArray(stored) || stored.length === 0) return DEFAULT_TEMPLATES;
    const storedMap = new Map(stored.map((t) => [t.id, t]));
    const merged: ContractTemplate[] = DEFAULT_TEMPLATES.map((def) => {
      const existing = storedMap.get(def.id);
      if (!existing) return def;
      return {
        ...def,
        ...existing,
        tier: existing.tier ?? def.tier,
        previewStyle: existing.previewStyle ?? def.previewStyle,
      };
    });
    for (const s of stored) {
      if (!DEFAULT_TEMPLATES.some((d) => d.id === s.id)) {
        merged.push(s);
      }
    }
    return merged;
  });
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(() => {
    const stored = readStorage<BlogPost[]>(STORAGE_KEYS.blogs, DEFAULT_BLOG_POSTS);
    if (
      !Array.isArray(stored) ||
      stored.length < DEFAULT_BLOG_POSTS.length ||
      !stored.some((p) => Array.isArray(p.sections) && p.sections.length > 0)
    ) {
      return DEFAULT_BLOG_POSTS;
    }
    return stored.map((post) => {
      const def = DEFAULT_BLOG_POSTS.find((d) => d.id === post.id);
      const isLegacyExternal =
        !post.coverImage ||
        post.coverImage.includes('cdn.stocksnap.io') ||
        post.coverImage.includes('wikimedia.org');
      return {
        ...post,
        author: post.author || def?.author || 'یونس حیاتی',
        coverImage: isLegacyExternal ? def?.coverImage : post.coverImage,
      };
    });
  });
  const [plans, setPlans] = useState<SubscriptionPlan[]>(() =>
    readStorage<SubscriptionPlan[]>(STORAGE_KEYS.plans, DEFAULT_PLANS)
  );
  const [settings, setSettings] = useState<SiteSettings>(() => {
    const stored = readStorage<SiteSettings>(STORAGE_KEYS.settings, DEFAULT_SITE_SETTINGS);
    const hasLegacySupport =
      !stored.supportTelegram ||
      stored.supportTelegram.includes('deskoplus_support') ||
      stored.supportPhone === '021-88401920' ||
      stored.supportPhone === '0919XXX0387' ||
      !stored.supportPhone;
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...stored,
      siteTitle: 'دسکو پلاس',
      logoDataUrl: DEFAULT_SITE_SETTINGS.logoDataUrl,
      supportPhone: hasLegacySupport ? DEFAULT_SITE_SETTINGS.supportPhone : stored.supportPhone,
      supportTelegram: hasLegacySupport
        ? DEFAULT_SITE_SETTINGS.supportTelegram
        : stored.supportTelegram,
      paymentCardHolder:
        stored.paymentCardHolder === 'دسکو پلاس — حساب رسمی خدمات اسناد' || !stored.paymentCardHolder
          ? DEFAULT_SITE_SETTINGS.paymentCardHolder
          : stored.paymentCardHolder,
      heroBannerImage: (stored.heroBannerImage || DEFAULT_SITE_SETTINGS.heroBannerImage).replace(
        '/src/assets/images/',
        '/images/hero/'
      ),
      heroSlides:
        Array.isArray(stored.heroSlides) && stored.heroSlides.length > 0
          ? stored.heroSlides.map((s) => ({
              ...s,
              image: s.image ? s.image.replace('/src/assets/images/', '/images/hero/') : s.image,
            }))
          : DEFAULT_HERO_SLIDES,
    };
  });
  const [user, setUser] = useState<UserAccount | null>(() => {
    const stored = readStorage<UserAccount | null>(STORAGE_KEYS.user, null);
    if (!stored) return null;
    return { ...stored, savedDocs: pruneExpiredDocs(stored.savedDocs || []) };
  });

  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? parseHashRoute(window.location.hash) : { name: 'home' }
  );

  const [isMobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [isAuthOpen, setAuthOpen] = useState(false);
  const [isAdminOpen, setAdminOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return (
        window.location.pathname === '/admin' ||
        window.location.pathname.endsWith('/admin') ||
        window.location.hash === '#admin'
      );
    }
    return false;
  });
  const [isSupportOpen, setSupportOpen] = useState(false);
  const [checkoutTarget, setCheckoutTarget] = useState<CheckoutTarget | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('rent-residential');
  const [loadedDraft, setLoadedDraft] = useState<SavedDocument | null>(null);
  const [printPortalState, setPrintPortalState] = useState<PrintPortalDocumentState | null>(null);
  const [isPrintModalOpen, setPrintModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3400);
    return () => clearTimeout(t);
  }, [toastMessage]);

  // Listen for hash / popstate changes including hidden /admin and #sign-return
  useEffect(() => {
    const syncFromLocation = () => {
      const pathIsAdmin =
        window.location.pathname === '/admin' ||
        window.location.pathname.endsWith('/admin') ||
        window.location.hash === '#admin';
      if (pathIsAdmin) {
        setAdminOpen(true);
        return;
      }
      const next = parseHashRoute(window.location.hash);
      if (next.name === 'sign_return' && next.tokenEncoded) {
        const decoded = decodeSignatureReturnToken(next.tokenEncoded);
        if (decoded) {
          saveLocalRemoteSignature(decoded.trackingCode, decoded.party2Sig, decoded.party2Mobile);
          showToast(
            lang === 'en'
              ? `Party 2 signature synced for ${decoded.trackingCode}!`
              : `امضای طرف دوم برای سند ${decoded.trackingCode} با موفقیت همگام‌سازی شد!`
          );
          window.location.hash = '#studio';
          setRoute({ name: 'home' });
          return;
        }
      }
      setRoute(next);
    };

    syncFromLocation();
    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, [lang]);

  const navigateTo = (nextRoute: AppRoute, anchorId?: string) => {
    setRoute(nextRoute);
    if (nextRoute.name === 'home') {
      if (anchorId) {
        window.location.hash = anchorId.startsWith('#') ? anchorId : `#${anchorId}`;
        setTimeout(() => {
          const el = document.getElementById(anchorId.replace(/^#/, ''));
          el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      } else {
        window.location.hash = 'top';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (nextRoute.name === 'tool') {
      window.location.hash = `tool/${nextRoute.toolId}`;
    } else if (nextRoute.name === 'plan') {
      window.location.hash = `plan/${nextRoute.planId}`;
    } else if (nextRoute.name === 'blog') {
      window.location.hash = `blog/${encodeURIComponent(nextRoute.slug)}`;
    } else if (nextRoute.name === 'legal') {
      window.location.hash = `legal/${nextRoute.legalType}`;
    } else if (nextRoute.name === 'archive') {
      window.location.hash = 'archive';
    } else if (nextRoute.name === 'sign') {
      window.location.hash = nextRoute.payloadEncoded
        ? `sign/${encodeURIComponent(nextRoute.trackingCode)}?p=${nextRoute.payloadEncoded}`
        : `sign/${encodeURIComponent(nextRoute.trackingCode)}`;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Backwards-compatible helpers mapped to full-page routes
  const activeLegalModal: LegalModalType = route.name === 'legal' ? route.legalType : null;
  const setActiveLegalModal = (v: LegalModalType) => {
    if (!v) navigateTo({ name: 'home' });
    else navigateTo({ name: 'legal', legalType: v });
  };

  const activeBlogPost: BlogPost | null =
    route.name === 'blog' ? blogPosts.find((b) => b.id === route.slug) ?? null : null;
  const setActiveBlogPost = (post: BlogPost | null) => {
    if (!post) navigateTo({ name: 'home' });
    else navigateTo({ name: 'blog', slug: post.id });
  };

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'fa' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(lang));
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.templates, JSON.stringify(templates));
    } catch {
      // ignore
    }
  }, [templates]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.blogs, JSON.stringify(blogPosts));
    } catch {
      // ignore
    }
  }, [blogPosts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.plans, JSON.stringify(plans));
    } catch {
      // ignore
    }
  }, [plans]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    } catch {
      // ignore
    }
  }, [user]);

  // Dynamic per-route bilingual SEO <title>, OpenGraph tags & JSON-LD schema
  useEffect(() => {
    const brandName = lang === 'en' ? 'DeskoPlus' : 'دسکو پلاس';
    const metaDesc = document.querySelector('meta[name="description"]');
    const ogTitle = document.querySelector('meta[property="og:title"]');
    const ogDesc = document.querySelector('meta[property="og:description"]');

    const setRouteJsonLd = (schemaObj: Record<string, unknown> | null) => {
      const id = 'deskoplus-route-jsonld';
      let el = document.getElementById(id) as HTMLScriptElement | null;
      if (!schemaObj) {
        if (el) el.remove();
        return;
      }
      if (!el) {
        el = document.createElement('script');
        el.id = id;
        el.type = 'application/ld+json';
        document.head.appendChild(el);
      }
      el.textContent = JSON.stringify(schemaObj);
    };

    const applyHeadMeta = (title: string, desc: string, schema: Record<string, unknown> | null = null) => {
      document.title = title;
      metaDesc?.setAttribute('content', desc);
      ogTitle?.setAttribute('content', title);
      ogDesc?.setAttribute('content', desc);
      setRouteJsonLd(schema);
    };

    const toolSeoMap: Record<UtilityToolId, { titleFa: string; descFa: string; titleEn: string; descEn: string }> = {
      mahriyeh: {
        titleFa: 'محاسبه‌گر آنلاین مهریه به نرخ روز ۱۴۰۵ (شاخص بانک مرکزی و سکه) | دسکو پلاس',
        descFa: 'محاسبه دقیق ارزش به‌روز مهریه وجه رایج بر اساس شاخص بانک مرکزی (۱۳۶۰ تا ۱۴۰۵) و قیمت روز سکه تمام بهار آزادی.',
        titleEn: 'Online Mahriyeh CPI & Gold Coin Calculator (1405) | DeskoPlus',
        descEn: 'Compute index-linked cash Mahriyeh using official Central Bank CPI tables (1360–1405) plus gold coin rates.',
      },
      'car-transfer': {
        titleFa: 'محاسبه‌گر هزینه انتقال خودرو، تعویض پلاک و مالیات ۱۴۰۵ | دسکو پلاس',
        descFa: 'محاسبه آنلاین مالیات نقل و انتقال خودرو، هزینه تعویض پلاک و برگ سبز (۲ میلیون تومان)، خلافی و سهم فروشنده و خریدار در سال ۱۴۰۵.',
        titleEn: '1405 Car Transfer Tax & Plate Replacement Calculator | DeskoPlus',
        descEn: 'Estimate 1405 Iranian vehicle transfer taxes, plate/green card fees, notary POA, and Seller vs. Buyer shares.',
      },
      realestate: {
        titleFa: 'محاسبه‌گر کمیسیون املاک، تبدیل رهن به اجاره و مالیات اجاره ۱۴۰۵ | دسکو پلاس',
        descFa: 'محاسبه دقیق کمیسیون خرید، فروش و اجاره املاک با ۱۰٪ ارزش افزوده، تبدیل رهن به اجاره و تخمین مالیات درآمد اجاره.',
        titleEn: 'Real Estate Commission, Rent Converter & Rental Tax | DeskoPlus',
        descEn: 'Calculate standard property brokerage fees, VAT, deposit-to-rent conversions, and estimated rental tax.',
      },
      diyeh: {
        titleFa: 'محاسبه‌گر آنلاین دیه ۱۴۰۵ (ماه‌های عادی ۲.۱ میلیارد و حرام ۲.۸ میلیارد) | دسکو پلاس',
        descFa: 'محاسبه دقیق دیه کامل نفس، تغلیظ ماه حرام، کسور قانونی و درصد اَرش پزشکی قانونی مطابق نرخ رسمی قوه قضائیه ۱۴۰۵.',
        titleEn: '1405 Official Diyeh & Arsh Calculator | DeskoPlus',
        descEn: 'Compute 1405 Diyeh (2.1B Regular / 2.8B Haram), forensic percentages, and fractions in Toman and Rial.',
      },
      invoice: {
        titleFa: 'فاکتورساز آنلاین رسمی با محاسبه ۱۰٪ ارزش افزوده و تخفیف | دسکو پلاس',
        descFa: 'صدور آنلاین فاکتور فروش رسمی با ردیف کالا، تخفیف، ۱۰٪ مالیات ارزش افزوده و خروجی عمودی POS و A4.',
        titleEn: 'Free Online Official Invoice Generator | DeskoPlus',
        descEn: 'Generate itemized sales invoices with discounts, 10% VAT, vertical POS or A4 print layouts.',
      },
      receipt: {
        titleFa: 'رسیدساز آنلاین فوری و رایگان با خروجی گالری و PDF | دسکو پلاس',
        descFa: 'ساخت رسید پرداخت وجه، چک و کالا در فرمت عمودی فشرده POS و افقی با کد رهگیری.',
        titleEn: 'Instant Online Payment Receipt Generator | DeskoPlus',
        descEn: 'Create compact vertical or horizontal payment receipts and export PNG gallery or PDF immediately.',
      },
      words: {
        titleFa: 'تبدیل آنلاین عدد به حروف تومان و ریال (مخصوص چک صیادی) | دسکو پلاس',
        descFa: 'تبدیل دقیق مبالغ عددی به حروف فارسی و برعکس مخصوص چک صیادی و قراردادها.',
        titleEn: 'Number to Persian & English Words Converter | DeskoPlus',
        descEn: 'Accurate numeric-to-words converter in Toman and Rial for checks and official contracts.',
      },
      loan: {
        titleFa: 'محاسبه‌گر آنلاین اقساط وام بانکی، سود کل و خسارت دیرکرد | دسکو پلاس',
        descFa: 'محاسبه آنلاین مبلغ قسط ماهانه، سود تسهیلات بانکی و جریمه تاخیر پرداخت.',
        titleEn: 'Loan Installment & Late Penalty Calculator | DeskoPlus',
        descEn: 'Compute monthly loan installments, total interest, and daily late payment penalties.',
      },
    };

    if (isAdminOpen) {
      document.title = lang === 'en' ? `Admin Panel | ${brandName}` : `پنل مدیریت | ${brandName}`;
      setRouteJsonLd(null);
      return;
    }

    if (route.name === 'blog' && activeBlogPost) {
      const t = `${activeBlogPost.title} | ${brandName}`;
      applyHeadMeta(t, activeBlogPost.excerpt, {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: activeBlogPost.title,
        description: activeBlogPost.excerpt,
        author: { '@type': 'Person', name: activeBlogPost.author || 'یونس حیاتی' },
        publisher: {
          '@type': 'Organization',
          name: 'دسکو پلاس | DeskoPlus',
          logo: { '@type': 'ImageObject', url: 'https://deskoplus.ir/logo-circle.png' },
        },
      });
      return;
    }

    if (route.name === 'tool') {
      const seo = toolSeoMap[route.toolId];
      const t = lang === 'en' ? seo.titleEn : seo.titleFa;
      const d = lang === 'en' ? seo.descEn : seo.descFa;
      applyHeadMeta(t, d, {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: t,
        description: d,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'All',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'IRR' },
      });
      return;
    }

    if (route.name === 'plan') {
      const t =
        lang === 'en'
          ? `${route.planId.toUpperCase()} Plan Details & FAQ | ${brandName}`
          : `جزئیات و مقایسه پلن ${route.planId === 'pro' ? 'پرو' : 'اولترا'} | ${brandName}`;
      applyHeadMeta(
        t,
        lang === 'en'
          ? 'Compare Pro and Ultra 3-month DeskoPlus subscriptions for unlimited watermark-free exports and tiered seals.'
          : 'مقایسه امکانات اشتراک سه‌ماهه پرو و اولترا دسکو پلاس، مهرهای آماده، خروجی Word لایه‌باز و لینک امضای از راه دور.'
      );
      return;
    }

    if (route.name === 'legal') {
      const t =
        lang === 'en' ? `Legal & FAQ | ${brandName}` : `قوانین، حریم خصوصی و سوالات متداول | ${brandName}`;
      applyHeadMeta(
        t,
        lang === 'en'
          ? 'Terms of service, privacy policy, refund terms, and 20 FAQs for DeskoPlus.'
          : 'قوانین استفاده، حریم خصوصی، شرایط عودت وجه و ۲۰ پرسش و پاسخ متداول سامانه دسکو پلاس.'
      );
      return;
    }

    if (route.name === 'sign') {
      document.title =
        lang === 'en'
          ? `Remote Contract Signing (${route.trackingCode}) | ${brandName}`
          : `امضای آنلاین قرارداد (${route.trackingCode}) | ${brandName}`;
      setRouteJsonLd(null);
      return;
    }

    if (route.name === 'archive') {
      document.title =
        lang === 'en' ? `My Saved Archive | ${brandName}` : `بایگانی اسناد من | ${brandName}`;
      setRouteJsonLd(null);
      return;
    }

    applyHeadMeta(
      lang === 'en'
        ? `${brandName} | Smart Contracts, Invoices & Office Document Studio`
        : `${brandName} | DeskoPlus — سامانه هوشمند تنظیم قرارداد، فاکتور و اسناد رسمی`,
      lang === 'en'
        ? 'Draft legal contracts, invoices, and official letterheads on mobile or desktop with instant Word (.docx), PDF, PNG, and direct print export.'
        : 'دسکو پلاس (DeskoPlus): تنظیم آنلاین و استاندارد قراردادهای حقوقی، ملکی، فریلنسری و اداری با خروجی واقعی Word (.docx)، PDF و چاپ مستقیم.'
    );
  }, [route, activeBlogPost, isAdminOpen, lang]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  const toggleLang = () => setLang((prev) => (prev === 'fa' ? 'en' : 'fa'));

  const loginUser = (phoneOrEmail: string) => {
    setUser((prev) => {
      if (prev && prev.phoneOrEmail === phoneOrEmail) return prev;
      return {
        phoneOrEmail,
        fullName: phoneOrEmail.includes('@')
          ? phoneOrEmail.split('@')[0]
          : lang === 'en'
            ? 'DeskoPlus Member'
            : 'کاربر گرامی دسکو پلاس',
        plan: prev?.plan ?? 'free',
        unlockedDocIds: prev?.unlockedDocIds ?? [],
        savedDocs: pruneExpiredDocs(prev?.savedDocs ?? []),
      };
    });
  };

  const logoutUser = () => {
    setUser(null);
    showToast(lang === 'en' ? 'Signed out of your account.' : 'با موفقیت از حساب کاربری خارج شدید.');
  };

  const unlockPurchase = (target: CheckoutTarget) => {
    setUser((prev) => {
      const base: UserAccount = prev ?? {
        phoneOrEmail: lang === 'en' ? 'Guest Account' : 'کاربر مهمان',
        fullName: lang === 'en' ? 'Verified User' : 'کاربر تاییدشده',
        plan: 'free',
        unlockedDocIds: [],
        savedDocs: [],
      };
      if (target.type === 'pro' || target.type === 'ultra') {
        return { ...base, plan: target.type };
      }
      if (base.unlockedDocIds.includes(target.id)) return base;
      return { ...base, unlockedDocIds: [...base.unlockedDocIds, target.id] };
    });
  };

  const saveDocumentToUser = (doc: SavedDocument) => {
    const nowIso = new Date().toISOString();
    const expiresAtIso = doc.expiresAtIso || new Date(Date.now() + SEVEN_DAYS_MS).toISOString();
    const enriched: SavedDocument = {
      ...doc,
      savedAtIso: doc.savedAtIso || nowIso,
      expiresAtIso,
      isPermanent: Boolean(doc.isPermanent),
    };

    setUser((prev) => {
      const base: UserAccount = prev ?? {
        phoneOrEmail: lang === 'en' ? 'Local Device Account' : 'حساب محلی دستگاه',
        fullName: lang === 'en' ? 'DeskoPlus User' : 'کاربر دسکو پلاس',
        plan: 'free',
        unlockedDocIds: [],
        savedDocs: [],
      };
      const existing = pruneExpiredDocs(base.savedDocs).filter(
        (d) => d.trackingCode !== enriched.trackingCode
      );
      return { ...base, savedDocs: [enriched, ...existing].slice(0, 50) };
    });

    showToast(
      lang === 'en'
        ? 'Document saved to My Saved Archive (auto-retained 7 days).'
        : 'سند در بایگانی اسناد من ذخیره شد (ماندگاری خودکار ۷ روزه).'
    );
  };

  const toggleDocumentPermanent = (docId: string) => {
    setUser((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        savedDocs: prev.savedDocs.map((d) =>
          d.id === docId ? { ...d, isPermanent: !d.isPermanent } : d
        ),
      };
    });
  };

  const deleteSavedDocument = (docId: string) => {
    setUser((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        savedDocs: prev.savedDocs.filter((d) => d.id !== docId),
      };
    });
    showToast(lang === 'en' ? 'Document removed from archive.' : 'سند از بایگانی حذف شد.');
  };

  const clearAllUserArchives = () => {
    setUser((prev) => (prev ? { ...prev, savedDocs: [] } : prev));
    showToast(lang === 'en' ? 'User document archive cleared.' : 'تمام اسناد بایگانی پاکسازی شد.');
  };

  const loadArchivedDocument = (doc: SavedDocument) => {
    setSelectedTemplateId(doc.templateId);
    setLoadedDraft(doc);
    navigateTo({ name: 'home' }, 'studio');
  };

  const clearLoadedDraft = () => setLoadedDraft(null);

  const isTemplateUnlocked = (templateId: string) => {
    const tpl = templates.find((t) => t.id === templateId);
    if (!tpl) return true;
    if (tpl.isFree || tpl.priceToman === 0) return true;
    if (user?.plan === 'pro' || user?.plan === 'ultra') return true;
    if (user?.unlockedDocIds.includes(templateId)) return true;
    return false;
  };

  const openTemplateInStudio = (templateId: string) => {
    setSelectedTemplateId(templateId);
    navigateTo({ name: 'home' }, 'studio');
  };

  const openPrintModalWithDoc = (doc: PrintPortalDocumentState) => {
    setPrintPortalState(doc);
    setPrintModalOpen(true);
  };

  const resetAllDemoData = () => {
    setTemplates(DEFAULT_TEMPLATES);
    setBlogPosts(DEFAULT_BLOG_POSTS);
    setPlans(DEFAULT_PLANS);
    setSettings(DEFAULT_SITE_SETTINGS);
    showToast(
      lang === 'en'
        ? 'All settings and templates reset to defaults.'
        : 'تمام تنظیمات و داده‌ها به حالت پیش‌فرض بازنشانی شد.'
    );
  };

  return (
    <SanadinoContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        lang,
        setLang,
        toggleLang,
        route,
        navigateTo,
        templates,
        setTemplates,
        blogPosts,
        setBlogPosts,
        plans,
        setPlans,
        settings,
        setSettings,
        user,
        loginUser,
        logoutUser,
        unlockPurchase,
        saveDocumentToUser,
        toggleDocumentPermanent,
        deleteSavedDocument,
        clearAllUserArchives,
        loadedDraft,
        loadArchivedDocument,
        clearLoadedDraft,
        isTemplateUnlocked,
        isMobileDrawerOpen,
        setMobileDrawerOpen,
        isAuthOpen,
        setAuthOpen,
        isAdminOpen,
        setAdminOpen,
        isSupportOpen,
        setSupportOpen,
        activeLegalModal,
        setActiveLegalModal,
        activeBlogPost,
        setActiveBlogPost,
        checkoutTarget,
        setCheckoutTarget,
        selectedTemplateId,
        setSelectedTemplateId,
        openTemplateInStudio,
        printPortalState,
        setPrintPortalState,
        isPrintModalOpen,
        setPrintModalOpen,
        openPrintModalWithDoc,
        resetAllDemoData,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </SanadinoContext.Provider>
  );
}

export function useSanadino() {
  const ctx = useContext(SanadinoContext);
  if (!ctx) throw new Error('useSanadino must be used inside SanadinoProvider');
  return ctx;
}

export function handleSheenMouseMove(e: React.MouseEvent<HTMLElement>) {
  const target = e.currentTarget;
  const rect = target.getBoundingClientRect();
  target.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
  target.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
}
