import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_PLANS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TEMPLATES,
} from '../data/defaultData';
import {
  BlogPost,
  CheckoutTarget,
  ContractTemplate,
  LanguageMode,
  LegalModalType,
  SavedDocument,
  SiteSettings,
  SubscriptionPlan,
  ThemeMode,
  UserAccount,
} from '../types/sanadino';

const STORAGE_KEYS = {
  theme: 'deskoplus_theme_v1',
  lang: 'deskoplus_lang_v1',
  templates: 'deskoplus_templates_v1',
  blogs: 'deskoplus_blogs_v1',
  plans: 'deskoplus_plans_v1',
  settings: 'deskoplus_settings_v1',
  user: 'deskoplus_user_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface SanadinoContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  lang: LanguageMode;
  setLang: (lang: LanguageMode) => void;
  toggleLang: () => void;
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
  const [templates, setTemplates] = useState<ContractTemplate[]>(() =>
    readStorage<ContractTemplate[]>(STORAGE_KEYS.templates, DEFAULT_TEMPLATES)
  );
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(() =>
    readStorage<BlogPost[]>(STORAGE_KEYS.blogs, DEFAULT_BLOG_POSTS)
  );
  const [plans, setPlans] = useState<SubscriptionPlan[]>(() =>
    readStorage<SubscriptionPlan[]>(STORAGE_KEYS.plans, DEFAULT_PLANS)
  );
  const [settings, setSettings] = useState<SiteSettings>(() =>
    readStorage<SiteSettings>(STORAGE_KEYS.settings, DEFAULT_SITE_SETTINGS)
  );
  const [user, setUser] = useState<UserAccount | null>(() =>
    readStorage<UserAccount | null>(STORAGE_KEYS.user, null)
  );

  const [isMobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [isAuthOpen, setAuthOpen] = useState(false);
  const [isAdminOpen, setAdminOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.location.pathname === '/admin' || window.location.hash === '#admin';
    }
    return false;
  });
  const [isSupportOpen, setSupportOpen] = useState(false);
  const [activeLegalModal, setActiveLegalModal] = useState<LegalModalType>(null);
  const [activeBlogPost, setActiveBlogPost] = useState<BlogPost | null>(null);
  const [checkoutTarget, setCheckoutTarget] = useState<CheckoutTarget | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('rent-residential');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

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
      // ignore storage quota errors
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

  // Dynamic bilingual SEO <title> & <meta description>
  useEffect(() => {
    const brandName =
      lang === 'en' && settings.siteTitle === 'دسکو پلاس' ? 'DeskoPlus' : settings.siteTitle;
    const defaultTitle =
      lang === 'en'
        ? `${brandName} | Smart Contracts, Invoices & Office Document Studio`
        : `${brandName} | DeskoPlus — سامانه هوشمند تنظیم قرارداد، فاکتور و اسناد رسمی`;
    const defaultDesc =
      lang === 'en'
        ? 'Draft legal contracts, invoices, and official letterheads on mobile or desktop with instant Word (.docx), PDF, PNG, and direct print export.'
        : 'دسکو پلاس (DeskoPlus): تنظیم آنلاین و استاندارد قراردادهای حقوقی، ملکی، فریلنسری و اداری با خروجی واقعی Word (.docx)، PDF و چاپ مستقیم.';

    const metaDesc = document.querySelector('meta[name="description"]');
    if (activeBlogPost) {
      document.title = `${activeBlogPost.title} | ${brandName}`;
      if (metaDesc) metaDesc.setAttribute('content', activeBlogPost.excerpt);
    } else if (isAdminOpen) {
      document.title = lang === 'en' ? `Admin Panel | ${brandName}` : `پنل مدیریت | ${brandName}`;
    } else {
      document.title = defaultTitle;
      if (metaDesc) metaDesc.setAttribute('content', defaultDesc);
    }
  }, [activeBlogPost, isAdminOpen, settings.siteTitle, lang]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const toggleLang = () => {
    setLang((prev) => (prev === 'fa' ? 'en' : 'fa'));
  };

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
        savedDocs: prev?.savedDocs ?? [],
      };
    });
  };

  const logoutUser = () => {
    setUser(null);
    showToast(
      lang === 'en' ? 'Signed out of your account.' : 'با موفقیت از حساب کاربری خارج شدید.'
    );
  };

  const unlockPurchase = (target: CheckoutTarget) => {
    setUser((prev) => {
      const base: UserAccount = prev ?? {
        phoneOrEmail: lang === 'en' ? 'Guest Account' : 'کاربر مهمان (آزمایشی)',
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
    setUser((prev) => {
      const base: UserAccount = prev ?? {
        phoneOrEmail: lang === 'en' ? 'Local Device Account' : 'حساب محلی دستگاه',
        fullName: lang === 'en' ? 'DeskoPlus User' : 'کاربر دسکو پلاس',
        plan: 'free',
        unlockedDocIds: [],
        savedDocs: [],
      };
      const filtered = base.savedDocs.filter((d) => d.trackingCode !== doc.trackingCode);
      return { ...base, savedDocs: [doc, ...filtered].slice(0, 50) };
    });
    showToast(
      lang === 'en'
        ? 'Document saved to your account archive.'
        : 'سند در بایگانی حساب کاربری ذخیره شد.'
    );
  };

  const isTemplateUnlocked = (templateId: string) => {
    const tpl = templates.find((t) => t.id === templateId);
    if (!tpl) return true;
    if (tpl.isFree || tpl.priceToman === 0) return true;
    if (user?.plan === 'pro' || user?.plan === 'ultra') return true;
    if (user?.unlockedDocIds.includes(templateId)) return true;
    return false;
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
