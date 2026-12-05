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
  ClientProfileRecord,
  ContractTemplate,
  LanguageMode,
  LegalModalType,
  ManagedSubscriberRecord,
  PersistedUserRecord,
  PrintPortalDocumentState,
  SalesTransactionRecord,
  SavedDocument,
  SiteSettings,
  SubscriptionPlan,
  ThemeMode,
  TrackingRegistryRecord,
  UserAccount,
  UtilityToolId,
} from '../types/sanadino';
import { decodeSignatureReturnToken, saveLocalRemoteSignature } from '../utils/remoteSign';
import { normalizeDigits } from '../utils/numberToPersianWords';
import {
  clearArchivedDocs,
  deleteArchivedDoc,
  getAllArchivedDocs,
  putArchivedDoc,
  saveAllArchivedDocs,
} from '../utils/archiveDb';
import {
  getActiveUserFromDb,
  isValidIranianPhone,
  listAllUsersFromDb,
  loginWithPhone,
  logoutActiveUser,
  normalizeIranianPhone,
  resetUserResumeQuotaInDb,
  saveUserRecordPatchInDb,
  seedInitialUsersDbIfEmpty,
  syncUserArchiveDocInDb,
  toUserAccount,
  updateUserPlanInDb,
} from '../utils/userAccountDb';

const STORAGE_KEYS = {
  theme: 'deskoplus_theme_v1',
  lang: 'deskoplus_lang_v1',
  templates: 'deskoplus_templates_v2',
  blogs: 'deskoplus_blogs_v1',
  plans: 'deskoplus_plans_v2',
  settings: 'deskoplus_settings_v2',
  user: 'deskoplus_user_v1',
  trackingRegistry: 'deskoplus_tracking_registry_v1',
  subscribers: 'deskoplus_subscribers_v1',
  sales: 'deskoplus_sales_v1',
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function enforceSubscriptionExpiration(
  account: UserAccount | null,
  nowMs = Date.now()
): { user: UserAccount | null; expiredFrom?: 'pro' | 'ultra' } {
  if (!account || account.plan === 'free') {
    return { user: account };
  }
  if (account.planExpiresAt) {
    const expiresMs = Date.parse(account.planExpiresAt);
    if (!Number.isNaN(expiresMs) && expiresMs <= nowMs) {
      return {
        user: {
          ...account,
          plan: 'free',
        },
        expiredFrom: account.plan,
      };
    }
  }
  return { user: account };
}

export function getRemainingPlanDays(
  account: UserAccount | null,
  nowMs = Date.now()
): number {
  if (!account || account.plan === 'free' || !account.planExpiresAt) return 0;
  const expiresMs = Date.parse(account.planExpiresAt);
  if (Number.isNaN(expiresMs) || expiresMs <= nowMs) return 0;
  return Math.max(1, Math.ceil((expiresMs - nowMs) / DAY_MS));
}

function getCurrentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function buildDeskoDeepLink(type: 'article' | 'template' | 'tool', id: string): string {
  return `https://deskoplus.ir/?${type}=${encodeURIComponent(id)}`;
}

export function parseSearchDeepLink(
  searchStr: string
): { type: 'article' | 'template' | 'tool'; id: string } | null {
  try {
    const params = new URLSearchParams(searchStr || '');
    const article = params.get('article')?.trim();
    if (article) return { type: 'article', id: article };
    const template = params.get('template')?.trim();
    if (template) return { type: 'template', id: template };
    const tool = params.get('tool')?.trim();
    if (tool) return { type: 'tool', id: tool };
  } catch {
    // ignore invalid query strings
  }
  return null;
}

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
  if (hash === 'resume-builder' || hash.startsWith('resume-builder?')) {
    return { name: 'resume_builder' };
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
  isTrackingVerifyOpen: boolean;
  setTrackingVerifyOpen: (v: boolean) => void;
  registerIssuedTrackingRecord: (rec: TrackingRegistryRecord) => void;
  verifyTrackingCode: (code: string) => Promise<TrackingRegistryRecord | null>;
  copyDeepLink: (type: 'article' | 'template' | 'tool', id: string) => Promise<void>;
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
  // Subscriptions, Resume & Tool Gating, Client Profiles, Admin Metrics
  hasActiveTier: (tier: 'pro' | 'ultra') => boolean;
  canExportUtilityTool: (toolId: 'invoice' | 'receipt') => boolean;
  recordFreeToolExport: () => void;
  canExportResume: (resumeId: string, templateIsVip?: boolean) => {
    allowed: boolean;
    reason?: 'limit' | 'vip_template' | 'free_watermark';
    remainingThisMonth: number;
  };
  recordResumeGeneration: (resumeId?: string) => void;
  saveClientProfile: (profile: Omit<ClientProfileRecord, 'id' | 'updatedAtIso'>) => void;
  deleteClientProfile: (id: string) => void;
  expiredBannerTier: 'pro' | 'ultra' | null;
  dismissExpiredBanner: () => void;
  managedSubscribers: ManagedSubscriberRecord[];
  allRegistryUsers: PersistedUserRecord[];
  salesTransactions: SalesTransactionRecord[];
  updateSubscriberPlan: (
    phoneOrEmail: string,
    plan: 'free' | 'pro' | 'ultra',
    durationDays?: 30 | 90,
    expireImmediately?: boolean
  ) => void;
  resetUserResumeQuota: (phone: string) => void;
  toggleTemplatePopular: (templateId: string) => void;
  toggleToolPopular: (toolId: string) => void;
  isAdminAuthenticated: boolean;
  verifyAdminPin: (pin: string) => boolean;
  logoutAdmin: () => void;
  simulateExpireCurrentUser: () => void;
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
        category: def.category,
        isPopular: def.isPopular ?? existing.isPopular,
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
      !stored.some((p) => (p.sections?.length ?? 0) >= 6)
    ) {
      return DEFAULT_BLOG_POSTS;
    }
    return stored.map((post) => {
      const def = DEFAULT_BLOG_POSTS.find((d) => d.id === post.id);
      const isLegacyCover =
        !post.coverImage ||
        post.coverImage.startsWith('/images/blog/') ||
        post.coverImage.includes('cdn.stocksnap.io') ||
        post.coverImage.includes('wikimedia.org');
      return {
        ...post,
        author: post.author || def?.author || 'یونس حیاتی',
        coverImage: isLegacyCover ? def?.coverImage : post.coverImage,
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
      popularToolIds:
        Array.isArray(stored.popularToolIds) && stored.popularToolIds.length > 0
          ? stored.popularToolIds
          : DEFAULT_SITE_SETTINGS.popularToolIds,
    };
  });
  const [expiredBannerTier, setExpiredBannerTier] = useState<'pro' | 'ultra' | null>(null);
  const [allRegistryUsers, setAllRegistryUsers] = useState<PersistedUserRecord[]>(() => {
    seedInitialUsersDbIfEmpty();
    return listAllUsersFromDb();
  });
  const [user, setUser] = useState<UserAccount | null>(() => {
    seedInitialUsersDbIfEmpty();
    const { record } = getActiveUserFromDb();
    if (!record) return null;
    const mapped = toUserAccount(record);
    return {
      ...mapped,
      savedDocs: pruneExpiredDocs(mapped.savedDocs || []),
    };
  });
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && window.sessionStorage?.getItem('deskoplus_admin_auth_v1') === '1';
    } catch {
      return false;
    }
  });
  const [managedSubscribers, setManagedSubscribers] = useState<ManagedSubscriberRecord[]>(() =>
    readStorage<ManagedSubscriberRecord[]>(STORAGE_KEYS.subscribers, [
      {
        id: 'sub-demo-1',
        phoneOrEmail: '09123456780',
        fullName: 'دفتر حقوقی دادآفرین',
        plan: 'ultra',
        planStartedAt: new Date(Date.now() - 18 * DAY_MS).toISOString(),
        planDurationDays: 90,
        planExpiresAt: new Date(Date.now() + 72 * DAY_MS).toISOString(),
        totalSpentToman: 490000,
      },
      {
        id: 'sub-demo-2',
        phoneOrEmail: '09354442211',
        fullName: 'استودیو طراحی ویستا',
        plan: 'pro',
        planStartedAt: new Date(Date.now() - 11 * DAY_MS).toISOString(),
        planDurationDays: 90,
        planExpiresAt: new Date(Date.now() + 79 * DAY_MS).toISOString(),
        totalSpentToman: 290000,
      },
    ])
  );
  const [salesTransactions, setSalesTransactions] = useState<SalesTransactionRecord[]>(() =>
    readStorage<SalesTransactionRecord[]>(STORAGE_KEYS.sales, [
      {
        id: 'tx-seed-1',
        dateIso: new Date(Date.now() - 18 * DAY_MS).toISOString(),
        buyer: '09123456780',
        itemTitle: 'پلن اولترا (Ultra) — ۹۰ روزه',
        kind: 'ultra',
        amountToman: 490000,
        durationDays: 90,
      },
      {
        id: 'tx-seed-2',
        dateIso: new Date(Date.now() - 11 * DAY_MS).toISOString(),
        buyer: '09354442211',
        itemTitle: 'پلن پرو (Pro) — ۹۰ روزه',
        kind: 'pro',
        amountToman: 290000,
        durationDays: 90,
      },
    ])
  );

  const refreshUsersRegistry = () => {
    setAllRegistryUsers(listAllUsersFromDb());
  };

  // Hydrate full-resolution saved documents from IndexedDB for active user or local guest archive
  useEffect(() => {
    let active = true;
    (async () => {
      const dbDocs = await getAllArchivedDocs();
      if (!active) return;

      if (dbDocs.length > 0) {
        const cleaned = pruneExpiredDocs(dbDocs);
        if (cleaned.length !== dbDocs.length) {
          void saveAllArchivedDocs(cleaned);
        }
        setUser((prev) => {
          if (!prev) return prev;
          const mergedMap = new Map<string, SavedDocument>();
          for (const d of cleaned) mergedMap.set(d.id, d);
          for (const d of prev.savedDocs || []) mergedMap.set(d.id, d);
          return { ...prev, savedDocs: Array.from(mergedMap.values()) };
        });
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const [route, setRoute] = useState<AppRoute>(() => {
    if (typeof window === 'undefined') return { name: 'home' };
    if (
      window.location.pathname === '/resume-builder' ||
      window.location.pathname.endsWith('/resume-builder')
    ) {
      return { name: 'resume_builder' };
    }
    const deep = parseSearchDeepLink(window.location.search);
    if (deep?.type === 'article') {
      return { name: 'blog', slug: deep.id };
    }
    if (deep?.type === 'tool' && VALID_TOOLS.includes(deep.id as UtilityToolId)) {
      return { name: 'tool', toolId: deep.id as UtilityToolId };
    }
    return parseHashRoute(window.location.hash);
  });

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
  const [isTrackingVerifyOpen, setTrackingVerifyOpen] = useState(false);
  const [checkoutTarget, setCheckoutTarget] = useState<CheckoutTarget | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const deep = parseSearchDeepLink(window.location.search);
      if (deep?.type === 'template') return deep.id;
    }
    return 'rent-residential';
  });
  const [loadedDraft, setLoadedDraft] = useState<SavedDocument | null>(null);
  const [printPortalState, setPrintPortalState] = useState<PrintPortalDocumentState | null>(null);
  const [isPrintModalOpen, setPrintModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const deep = parseSearchDeepLink(window.location.search);
    if (deep?.type === 'template') {
      const valid = templates.find((t) => t.id === deep.id);
      if (valid) {
        setSelectedTemplateId(valid.id);
        setTimeout(() => {
          const el =
            document.getElementById('template-customization-form') ||
            document.getElementById('studio');
          el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      }
    }
  }, []);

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
      const deep = parseSearchDeepLink(window.location.search);
      if (!window.location.hash && deep) {
        if (deep.type === 'article') {
          setRoute({ name: 'blog', slug: deep.id });
          return;
        }
        if (deep.type === 'tool' && VALID_TOOLS.includes(deep.id as UtilityToolId)) {
          setRoute({ name: 'tool', toolId: deep.id as UtilityToolId });
          return;
        }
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
    } else if (nextRoute.name === 'resume_builder') {
      window.location.hash = 'resume-builder';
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
      if (!user) {
        localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(null));
      } else {
        // Persist lightweight account metadata only in localStorage; savedDocs reside in IndexedDB
        const lightweightUser: UserAccount = {
          phoneOrEmail: user.phoneOrEmail,
          fullName: user.fullName,
          plan: user.plan,
          planStartedAt: user.planStartedAt,
          planDurationDays: user.planDurationDays,
          planExpiresAt: user.planExpiresAt,
          monthlyResumeCount: user.monthlyResumeCount,
          monthlyResumeMonth: user.monthlyResumeMonth,
          unlockedResumeIds: user.unlockedResumeIds,
          unlockedToolExports: user.unlockedToolExports,
          freeToolExportsUsed: user.freeToolExportsUsed,
          clientProfiles: user.clientProfiles,
          unlockedDocIds: user.unlockedDocIds,
          savedDocs: [],
        };
        localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(lightweightUser));
      }
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.subscribers, JSON.stringify(managedSubscribers));
    } catch {
      // ignore
    }
  }, [managedSubscribers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.sales, JSON.stringify(salesTransactions));
    } catch {
      // ignore
    }
  }, [salesTransactions]);

  // Automatic subscription expiration enforcement (on load, focus & every 60s)
  useEffect(() => {
    const verifyActiveExpiry = () => {
      const now = Date.now();
      setAllRegistryUsers(listAllUsersFromDb(undefined, now));
      setUser((prev) => {
        if (!prev || prev.plan === 'free') return prev;
        const { user: nextUser, expiredFrom } = enforceSubscriptionExpiration(prev, now);
        if (expiredFrom) {
          if (isValidIranianPhone(prev.phoneOrEmail)) {
            saveUserRecordPatchInDb(prev.phoneOrEmail, { plan: 'free' }, undefined, now);
          }
          setExpiredBannerTier(expiredFrom);
          showToast(
            lang === 'en'
              ? `Your ${expiredFrom.toUpperCase()} subscription has expired and switched to Free.`
              : `اعتبار اشتراک ${expiredFrom === 'ultra' ? 'اولترا' : 'پرو'} شما به پایان رسید و حساب به پلن رایگان بازگشت.`
          );
        }
        return nextUser;
      });
      setManagedSubscribers((prev) =>
        prev.map((sub) => {
          if (sub.plan === 'free') return sub;
          const expMs = Date.parse(sub.planExpiresAt);
          if (!Number.isNaN(expMs) && expMs <= now) {
            return { ...sub, plan: 'free' };
          }
          return sub;
        })
      );
    };

    verifyActiveExpiry();
    const interval = setInterval(verifyActiveExpiry, 60_000);
    window.addEventListener('focus', verifyActiveExpiry);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', verifyActiveExpiry);
    };
  }, [lang]);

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

    if (route.name === 'resume_builder') {
      applyHeadMeta(
        lang === 'en'
          ? `Pro 5-Step ATS Resume Builder & QR Portfolio | ${brandName}`
          : `رزومه‌ساز ۵ مرحله‌ای پیشرفته و استاندارد ATS دسکو پلاس | ${brandName}`,
        lang === 'en'
          ? 'Build colorful ATS-ready bilingual resumes with 10 designer templates, live ATS scoring, manual canvas editor, and clean PDF/JPG export.'
          : 'ساخت رزومه استاندارد با ۱۰ قالب گرافیکی چندرنگ، امتیازسنج هوشمند ATS، ویرایش دستی روی برگه و خروجی PDF و گالری بدون واترمارک.',
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: lang === 'en' ? 'DeskoPlus Pro Resume Builder' : 'رزومه‌ساز پیشرفته دسکو پلاس',
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'All',
        }
      );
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

  const loginUser = (rawPhone: string) => {
    const normPhone = normalizeIranianPhone(rawPhone);
    if (!isValidIranianPhone(normPhone)) return;

    const { record, expiredFrom } = loginWithPhone(normPhone);
    if (expiredFrom) {
      setExpiredBannerTier(expiredFrom);
    }

    // Restore user's archived docs & tracking codes cleanly back into browser store & state
    const restoredDocs = pruneExpiredDocs(record.archiveDocuments || []);
    if (restoredDocs.length > 0) {
      void saveAllArchivedDocs(restoredDocs);
    }
    if (Array.isArray(record.trackingCodes) && record.trackingCodes.length > 0) {
      try {
        const existingReg = readStorage<TrackingRegistryRecord[]>(STORAGE_KEYS.trackingRegistry, []);
        const map = new Map<string, TrackingRegistryRecord>();
        for (const item of existingReg) map.set(item.trackingCode.toUpperCase(), item);
        for (const item of record.trackingCodes) map.set(item.trackingCode.toUpperCase(), item);
        localStorage.setItem(
          STORAGE_KEYS.trackingRegistry,
          JSON.stringify(Array.from(map.values()).slice(0, 120))
        );
      } catch {
        // ignore
      }
    }

    setUser({
      ...toUserAccount(record),
      savedDocs: restoredDocs,
    });
    refreshUsersRegistry();
  };

  const logoutUser = () => {
    // CRITICAL: Only clear active session pointer; deskoplus_users_db stays permanently intact!
    logoutActiveUser();
    setUser(null);
    setExpiredBannerTier(null);
    showToast(lang === 'en' ? 'Signed out of your account.' : 'با موفقیت از حساب کاربری خارج شدید.');
  };

  const unlockPurchase = (target: CheckoutTarget) => {
    const nowIso = new Date().toISOString();
    const durationDays: 30 | 90 = target.durationDays ?? 90;
    const durationMonths: 1 | 3 = durationDays === 30 ? 1 : 3;
    const expiresIso = new Date(Date.now() + durationDays * DAY_MS).toISOString();
    const buyerPhone =
      user && isValidIranianPhone(user.phoneOrEmail) ? normalizeIranianPhone(user.phoneOrEmail) : null;
    const buyerLabel = buyerPhone || (lang === 'en' ? 'Guest Account' : 'کاربر مهمان');

    setSalesTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        dateIso: nowIso,
        buyer: buyerLabel,
        itemTitle: target.title,
        kind: target.type,
        amountToman: target.priceToman,
        durationDays:
          target.type === 'pro' || target.type === 'ultra' ? durationDays : undefined,
      },
      ...prev,
    ]);

    if (target.type === 'pro' || target.type === 'ultra') {
      setExpiredBannerTier(null);
      if (buyerPhone) {
        updateUserPlanInDb(buyerPhone, target.type, durationMonths);
        refreshUsersRegistry();
      }
      setManagedSubscribers((prev) => {
        const existingIdx = prev.findIndex(
          (s) => s.phoneOrEmail.toLowerCase() === buyerLabel.toLowerCase()
        );
        if (existingIdx >= 0) {
          const updated = [...prev];
          updated[existingIdx] = {
            ...updated[existingIdx],
            plan: target.type as 'pro' | 'ultra',
            planStartedAt: nowIso,
            planDurationDays: durationDays,
            planExpiresAt: expiresIso,
            totalSpentToman: updated[existingIdx].totalSpentToman + target.priceToman,
          };
          return updated;
        }
        return [
          {
            id: `sub-${Date.now()}`,
            phoneOrEmail: buyerLabel,
            fullName: user?.fullName || buyerLabel,
            plan: target.type as 'pro' | 'ultra',
            planStartedAt: nowIso,
            planDurationDays: durationDays,
            planExpiresAt: expiresIso,
            totalSpentToman: target.priceToman,
          },
          ...prev,
        ];
      });
    } else if (buyerPhone) {
      if (target.type === 'single_resume') {
        const current = user?.unlockedResumeIds ?? [];
        if (!current.includes(target.id)) {
          saveUserRecordPatchInDb(buyerPhone, { unlockedResumeIds: [...current, target.id] });
        }
      } else if (target.type === 'single_tool') {
        const current = user?.unlockedToolExports ?? [];
        if (!current.includes(target.id)) {
          saveUserRecordPatchInDb(buyerPhone, { unlockedToolExports: [...current, target.id] });
        }
      } else {
        const current = user?.unlockedDocIds ?? [];
        if (!current.includes(target.id)) {
          saveUserRecordPatchInDb(buyerPhone, { unlockedDocIds: [...current, target.id] });
        }
      }
      refreshUsersRegistry();
    }

    setUser((prev) => {
      const base: UserAccount = prev ?? {
        phoneOrEmail: buyerLabel,
        fullName: lang === 'en' ? 'Verified User' : 'کاربر تاییدشده',
        plan: 'free',
        unlockedDocIds: [],
        unlockedResumeIds: [],
        unlockedToolExports: [],
        freeToolExportsUsed: 0,
        savedDocs: [],
      };
      if (target.type === 'pro' || target.type === 'ultra') {
        return {
          ...base,
          plan: target.type,
          planStartedAt: nowIso,
          planDurationDays: durationDays,
          planExpiresAt: expiresIso,
        };
      }
      if (target.type === 'single_resume') {
        const current = base.unlockedResumeIds ?? [];
        if (current.includes(target.id)) return base;
        return { ...base, unlockedResumeIds: [...current, target.id] };
      }
      if (target.type === 'single_tool') {
        const current = base.unlockedToolExports ?? [];
        if (current.includes(target.id)) return base;
        return { ...base, unlockedToolExports: [...current, target.id] };
      }
      if (base.unlockedDocIds.includes(target.id)) return base;
      return { ...base, unlockedDocIds: [...base.unlockedDocIds, target.id] };
    });
  };

  const registerIssuedTrackingRecord = (rec: TrackingRegistryRecord) => {
    const cleanCode = normalizeDigits(rec.trackingCode).trim().toUpperCase();
    if (!cleanCode) return;
    const normalized: TrackingRegistryRecord = {
      ...rec,
      trackingCode: cleanCode,
      issuedAtIso: rec.issuedAtIso || new Date().toISOString(),
    };
    try {
      const existing = readStorage<TrackingRegistryRecord[]>(STORAGE_KEYS.trackingRegistry, []);
      const filtered = existing.filter(
        (item) => normalizeDigits(item.trackingCode).trim().toUpperCase() !== cleanCode
      );
      localStorage.setItem(
        STORAGE_KEYS.trackingRegistry,
        JSON.stringify([normalized, ...filtered].slice(0, 120))
      );
    } catch {
      // ignore storage quota errors
    }
  };

  const verifyTrackingCode = async (rawCode: string): Promise<TrackingRegistryRecord | null> => {
    const target = normalizeDigits(rawCode).trim().toUpperCase();
    if (!target) return null;

    const matchUserDoc = (user?.savedDocs ?? []).find(
      (d) => normalizeDigits(d.trackingCode).trim().toUpperCase() === target
    );
    if (matchUserDoc) {
      return {
        trackingCode: matchUserDoc.trackingCode,
        title: matchUserDoc.title,
        dateDisplay: matchUserDoc.dateLabel || matchUserDoc.createdAt,
        party1Summary: matchUserDoc.values?.['party1Name'] || undefined,
        party2Summary: matchUserDoc.values?.['party2Name'] || undefined,
        issuedAtIso: matchUserDoc.savedAtIso || new Date().toISOString(),
      };
    }

    const dbDocs = await getAllArchivedDocs();
    const matchDb = dbDocs.find(
      (d) => normalizeDigits(d.trackingCode).trim().toUpperCase() === target
    );
    if (matchDb) {
      return {
        trackingCode: matchDb.trackingCode,
        title: matchDb.title,
        dateDisplay: matchDb.dateLabel || matchDb.createdAt,
        party1Summary: matchDb.values?.['party1Name'] || undefined,
        party2Summary: matchDb.values?.['party2Name'] || undefined,
        issuedAtIso: matchDb.savedAtIso || new Date().toISOString(),
      };
    }

    const registry = readStorage<TrackingRegistryRecord[]>(STORAGE_KEYS.trackingRegistry, []);
    const matchReg = registry.find(
      (r) => normalizeDigits(r.trackingCode).trim().toUpperCase() === target
    );
    return matchReg ?? null;
  };

  const copyDeepLink = async (type: 'article' | 'template' | 'tool', id: string) => {
    const url = buildDeskoDeepLink(type, id);
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied && typeof document !== 'undefined') {
      try {
        const ta = document.createElement('textarea');
        ta.value = url;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }

    const msgMap = {
      article: lang === 'en' ? 'Article link copied!' : 'لینک این مقاله کپی شد!',
      template: lang === 'en' ? 'Document link copied!' : 'لینک این سند کپی شد!',
      tool: lang === 'en' ? 'Tool link copied!' : 'لینک این ابزارک کپی شد!',
    };
    showToast(copied ? msgMap[type] : url);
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

    const trackingRec: TrackingRegistryRecord = {
      trackingCode: enriched.trackingCode,
      title: enriched.title,
      dateDisplay: enriched.dateLabel || enriched.createdAt,
      party1Summary: enriched.values?.['party1Name'] || undefined,
      party2Summary: enriched.values?.['party2Name'] || undefined,
      issuedAtIso: nowIso,
    };
    registerIssuedTrackingRecord(trackingRec);

    void putArchivedDoc(enriched);
    if (user && isValidIranianPhone(user.phoneOrEmail)) {
      syncUserArchiveDocInDb(user.phoneOrEmail, enriched, trackingRec);
      refreshUsersRegistry();
    }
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
      return { ...base, savedDocs: [enriched, ...existing].slice(0, 60) };
    });

    showToast(
      lang === 'en'
        ? 'Document saved to browser IndexedDB archive (auto-retained 7 days).'
        : 'سند با امنیت در حافظه مرورگر ذخیره شد (ماندگاری خودکار ۷ روزه).'
    );
  };

  const toggleDocumentPermanent = (docId: string) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = prev.savedDocs.map((d) =>
        d.id === docId ? { ...d, isPermanent: !d.isPermanent } : d
      );
      const changed = updated.find((d) => d.id === docId);
      if (changed) void putArchivedDoc(changed);
      if (isValidIranianPhone(prev.phoneOrEmail)) {
        saveUserRecordPatchInDb(prev.phoneOrEmail, { archiveDocuments: updated });
        refreshUsersRegistry();
      }
      return {
        ...prev,
        savedDocs: updated,
      };
    });
  };

  const deleteSavedDocument = (docId: string) => {
    void deleteArchivedDoc(docId);
    setUser((prev) => {
      if (!prev) return prev;
      const nextDocs = prev.savedDocs.filter((d) => d.id !== docId);
      if (isValidIranianPhone(prev.phoneOrEmail)) {
        saveUserRecordPatchInDb(prev.phoneOrEmail, { archiveDocuments: nextDocs });
        refreshUsersRegistry();
      }
      return {
        ...prev,
        savedDocs: nextDocs,
      };
    });
    showToast(lang === 'en' ? 'Document removed from archive.' : 'سند از بایگانی حذف شد.');
  };

  const clearAllUserArchives = () => {
    void clearArchivedDocs();
    setUser((prev) => {
      if (!prev) return prev;
      if (isValidIranianPhone(prev.phoneOrEmail)) {
        saveUserRecordPatchInDb(prev.phoneOrEmail, { archiveDocuments: [] });
        refreshUsersRegistry();
      }
      return { ...prev, savedDocs: [] };
    });
    showToast(lang === 'en' ? 'User document archive cleared.' : 'تمام اسناد بایگانی پاکسازی شد.');
  };

  const loadArchivedDocument = (doc: SavedDocument) => {
    setSelectedTemplateId(doc.templateId);
    setLoadedDraft(doc);
    navigateTo({ name: 'home' }, 'studio');
  };

  const clearLoadedDraft = () => setLoadedDraft(null);

  const hasActiveTier = (tier: 'pro' | 'ultra'): boolean => {
    const { user: checked } = enforceSubscriptionExpiration(user);
    if (!checked) return false;
    if (tier === 'pro') return checked.plan === 'pro' || checked.plan === 'ultra';
    return checked.plan === 'ultra';
  };

  const isTemplateUnlocked = (templateId: string) => {
    const tpl = templates.find((t) => t.id === templateId);
    if (!tpl) return true;
    if (tpl.isFree || tpl.priceToman === 0) return true;
    if (hasActiveTier('pro')) return true;
    if (user?.unlockedDocIds.includes(templateId)) return true;
    return false;
  };

  const canExportUtilityTool = (toolId: 'invoice' | 'receipt'): boolean => {
    if (hasActiveTier('pro')) return true;
    if (user?.unlockedToolExports?.includes(toolId)) return true;
    return (user?.freeToolExportsUsed ?? 0) < 2;
  };

  const recordFreeToolExport = () => {
    if (hasActiveTier('pro')) return;
    setUser((prev) => {
      const base: UserAccount = prev ?? {
        phoneOrEmail: lang === 'en' ? 'Local Device Account' : 'حساب محلی دستگاه',
        fullName: lang === 'en' ? 'DeskoPlus User' : 'کاربر دسکو پلاس',
        plan: 'free',
        unlockedDocIds: [],
        freeToolExportsUsed: 0,
        savedDocs: [],
      };
      return { ...base, freeToolExportsUsed: (base.freeToolExportsUsed ?? 0) + 1 };
    });
  };

  const canExportResume = (resumeId: string, templateIsVip = false) => {
    const { user: checked } = enforceSubscriptionExpiration(user);
    const monthKey = getCurrentMonthKey();
    const usedThisMonth =
      checked?.monthlyResumeMonth === monthKey ? checked?.monthlyResumeCount ?? 0 : 0;

    if (checked?.plan === 'ultra') {
      return { allowed: true, remainingThisMonth: 999 };
    }
    if (checked?.unlockedResumeIds?.includes(resumeId)) {
      return { allowed: true, remainingThisMonth: 999 };
    }
    if (templateIsVip) {
      return {
        allowed: false,
        reason: 'vip_template' as const,
        remainingThisMonth: Math.max(0, 3 - usedThisMonth),
      };
    }
    if (checked?.plan === 'pro') {
      const remaining = Math.max(0, 3 - usedThisMonth);
      if (remaining > 0) {
        return { allowed: true, remainingThisMonth: remaining };
      }
      return {
        allowed: false,
        reason: 'limit' as const,
        remainingThisMonth: 0,
      };
    }
    return {
      allowed: false,
      reason: 'free_watermark' as const,
      remainingThisMonth: 0,
    };
  };

  const recordResumeGeneration = (_resumeId?: string) => {
    const monthKey = getCurrentMonthKey();
    setUser((prev) => {
      if (!prev) return prev;
      const prevCount = prev.monthlyResumeMonth === monthKey ? prev.monthlyResumeCount ?? 0 : 0;
      const nextCount = prevCount + 1;
      if (isValidIranianPhone(prev.phoneOrEmail)) {
        saveUserRecordPatchInDb(prev.phoneOrEmail, {
          monthlyResumeMonth: monthKey,
          monthlyResumeCount: nextCount,
        });
        refreshUsersRegistry();
      }
      return {
        ...prev,
        monthlyResumeMonth: monthKey,
        monthlyResumeCount: nextCount,
      };
    });
  };

  const saveClientProfile = (profile: Omit<ClientProfileRecord, 'id' | 'updatedAtIso'>) => {
    const entry: ClientProfileRecord = {
      ...profile,
      id: `client-${Date.now()}`,
      updatedAtIso: new Date().toISOString(),
    };
    setUser((prev) => {
      const base: UserAccount = prev ?? {
        phoneOrEmail: lang === 'en' ? 'Local Device Account' : 'حساب محلی دستگاه',
        fullName: lang === 'en' ? 'DeskoPlus User' : 'کاربر دسکو پلاس',
        plan: 'free',
        unlockedDocIds: [],
        clientProfiles: [],
        savedDocs: [],
      };
      return {
        ...base,
        clientProfiles: [entry, ...(base.clientProfiles ?? [])].slice(0, 40),
      };
    });
    showToast(
      lang === 'en'
        ? 'Party details saved for quick fill.'
        : 'مشخصات طرف قرارداد برای درج سریع ذخیره شد.'
    );
  };

  const deleteClientProfile = (id: string) => {
    setUser((prev) =>
      prev
        ? {
            ...prev,
            clientProfiles: (prev.clientProfiles ?? []).filter((c) => c.id !== id),
          }
        : prev
    );
  };

  const updateSubscriberPlan = (
    phoneOrEmail: string,
    plan: 'free' | 'pro' | 'ultra',
    durationDays: 30 | 90 = 90,
    expireImmediately = false
  ) => {
    const nowIso = new Date().toISOString();
    const durationMonths: 1 | 3 | null = plan === 'free' ? null : durationDays === 30 ? 1 : 3;
    const expiresIso = expireImmediately
      ? new Date(Date.now() - 60_000).toISOString()
      : new Date(Date.now() + durationDays * DAY_MS).toISOString();
    const normPhone = normalizeIranianPhone(phoneOrEmail);
    const lookupKey = isValidIranianPhone(normPhone) ? normPhone : phoneOrEmail;

    if (isValidIranianPhone(normPhone)) {
      updateUserPlanInDb(normPhone, plan, durationMonths, { expireImmediately });
      refreshUsersRegistry();
    }

    setManagedSubscribers((prev) => {
      const exists = prev.some(
        (s) => s.phoneOrEmail.toLowerCase() === lookupKey.toLowerCase()
      );
      if (exists) {
        return prev.map((s) =>
          s.phoneOrEmail.toLowerCase() === lookupKey.toLowerCase()
            ? {
                ...s,
                plan,
                planStartedAt: nowIso,
                planDurationDays: durationDays,
                planExpiresAt: plan === 'free' || expireImmediately ? expiresIso : expiresIso,
              }
            : s
        );
      }
      return [
        {
          id: `sub-${Date.now()}`,
          phoneOrEmail: lookupKey,
          fullName: lookupKey,
          plan,
          planStartedAt: nowIso,
          planDurationDays: durationDays,
          planExpiresAt: plan === 'free' ? nowIso : expiresIso,
          totalSpentToman: 0,
        },
        ...prev,
      ];
    });

    setUser((prev) => {
      if (!prev) return prev;
      const activeNorm = normalizeIranianPhone(prev.phoneOrEmail);
      if (
        prev.phoneOrEmail.toLowerCase() !== lookupKey.toLowerCase() &&
        activeNorm !== normPhone
      ) {
        return prev;
      }
      return {
        ...prev,
        plan: expireImmediately ? 'free' : plan,
        planStartedAt: nowIso,
        planDurationDays: durationDays,
        planExpiresAt: plan === 'free' ? nowIso : expiresIso,
      };
    });
  };

  const resetUserResumeQuota = (phone: string) => {
    const updated = resetUserResumeQuotaInDb(phone);
    if (updated) {
      refreshUsersRegistry();
      setUser((prev) => {
        if (!prev) return prev;
        if (normalizeIranianPhone(prev.phoneOrEmail) !== updated.phone) return prev;
        return {
          ...prev,
          monthlyResumeCount: 0,
          monthlyResumeMonth: updated.monthlyResumeMonth,
        };
      });
    }
  };

  const toggleTemplatePopular = (templateId: string) => {
    setTemplates((prev) =>
      prev.map((t) => (t.id === templateId ? { ...t, isPopular: !t.isPopular } : t))
    );
  };

  const toggleToolPopular = (toolId: string) => {
    setSettings((prev) => {
      const current = prev.popularToolIds ?? DEFAULT_SITE_SETTINGS.popularToolIds ?? [];
      const exists = current.includes(toolId);
      const next = exists ? current.filter((id) => id !== toolId) : [...current, toolId];
      return { ...prev, popularToolIds: next };
    });
  };

  const verifyAdminPin = (pin: string): boolean => {
    const clean = normalizeDigits(pin).trim();
    const ok = clean === '14051405' || clean === 'desko-admin-1405' || clean === 'admin1405';
    if (ok) {
      setIsAdminAuthenticated(true);
      try {
        window.sessionStorage?.setItem('deskoplus_admin_auth_v1', '1');
      } catch {
        // ignore
      }
    }
    return ok;
  };

  const logoutAdmin = () => {
    setIsAdminAuthenticated(false);
    try {
      window.sessionStorage?.removeItem('deskoplus_admin_auth_v1');
    } catch {
      // ignore
    }
  };

  const simulateExpireCurrentUser = () => {
    const pastIso = new Date(Date.now() - 60_000).toISOString();
    setUser((prev) => {
      if (!prev) return prev;
      const expiredCheck = enforceSubscriptionExpiration({
        ...prev,
        planExpiresAt: pastIso,
      });
      if (isValidIranianPhone(prev.phoneOrEmail)) {
        updateUserPlanInDb(prev.phoneOrEmail, 'free', null, { expireImmediately: true });
        refreshUsersRegistry();
      }
      if (expiredCheck.expiredFrom) {
        setExpiredBannerTier(expiredCheck.expiredFrom);
      }
      return expiredCheck.user;
    });
    showToast(
      lang === 'en'
        ? 'Simulated subscription expiration & auto-downgraded to Free.'
        : 'انقضای اشتراک شبیه‌سازی شد و پلن به رایگان تغییر یافت.'
    );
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
        isTrackingVerifyOpen,
        setTrackingVerifyOpen,
        registerIssuedTrackingRecord,
        verifyTrackingCode,
        copyDeepLink,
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
        hasActiveTier,
        canExportUtilityTool,
        recordFreeToolExport,
        canExportResume,
        recordResumeGeneration,
        saveClientProfile,
        deleteClientProfile,
        expiredBannerTier,
        dismissExpiredBanner: () => setExpiredBannerTier(null),
        managedSubscribers,
        allRegistryUsers,
        salesTransactions,
        updateSubscriberPlan,
        resetUserResumeQuota,
        toggleTemplatePopular,
        toggleToolPopular,
        isAdminAuthenticated,
        verifyAdminPin,
        logoutAdmin,
        simulateExpireCurrentUser,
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
