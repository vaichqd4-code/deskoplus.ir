import React, { useState } from 'react';
import {
  Archive,
  BarChart3,
  BookOpen,
  Clock,
  CreditCard,
  Edit3,
  Headphones,
  KeyRound,
  Lock,
  LogOut,
  Megaphone,
  Phone,
  Pin,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { DEFAULT_HERO_SLIDES, DEFAULT_SITE_SETTINGS } from '../data/defaultData';
import { useSanadino } from '../context/SanadinoContext';
import { BlogPost, HeroSlide } from '../types/sanadino';
import { formatNumberWithCommas, toPersianDigits } from '../utils/numberToPersianWords';
import { isValidIranianPhone, normalizeIranianPhone } from '../utils/userAccountDb';
import { UTILITY_CARDS } from './UtilitiesGrid';

type AdminTab = 'banners' | 'blog' | 'plans' | 'subscribers' | 'sales' | 'support' | 'archives';

export const AdminPanelModal: React.FC = () => {
  const {
    lang,
    isAdminOpen,
    setAdminOpen,
    isAdminAuthenticated,
    verifyAdminPin,
    logoutAdmin,
    settings,
    setSettings,
    templates,
    setTemplates,
    toggleTemplatePopular,
    toggleToolPopular,
    plans,
    setPlans,
    blogPosts,
    setBlogPosts,
    user,
    toggleDocumentPermanent,
    deleteSavedDocument,
    clearAllUserArchives,
    managedSubscribers,
    allRegistryUsers,
    salesTransactions,
    updateSubscriberPlan,
    resetUserResumeQuota,
    simulateExpireCurrentUser,
    resetAllDemoData,
    showToast,
  } = useSanadino();

  const isEn = lang === 'en';
  const [adminPinInput, setAdminPinInput] = useState('');
  const [adminPinError, setAdminPinError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('subscribers');
  const [editingTemplateId, setEditingTemplateId] = useState<string>(templates[0]?.id ?? '');
  const [subSearch, setSubSearch] = useState('');
  const [subPlanFilter, setSubPlanFilter] = useState<'all' | 'free' | 'pro' | 'ultra'>('all');
  const [newSubPhone, setNewSubPhone] = useState('');
  const [newSubPlan, setNewSubPlan] = useState<'pro' | 'ultra'>('pro');
  const [newSubDays, setNewSubDays] = useState<30 | 90>(90);

  // Blog Create / Edit state
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [blogTitle, setBlogTitle] = useState('');
  const [blogCategory, setBlogCategory] = useState('حقوقی و ملکی');
  const [blogExcerpt, setBlogExcerpt] = useState('');
  const [blogCover, setBlogCover] = useState('');
  const [blogBody, setBlogBody] = useState('');

  if (!isAdminOpen) return null;

  const editingTemplate = templates.find((t) => t.id === editingTemplateId) ?? templates[0];
  const heroSlides =
    Array.isArray(settings.heroSlides) && settings.heroSlides.length > 0
      ? settings.heroSlides
      : DEFAULT_HERO_SLIDES;

  const handleCloseAdmin = () => {
    setAdminOpen(false);
    if (typeof window !== 'undefined') {
      if (window.location.hash === '#admin') {
        window.location.hash = 'top';
      }
      if (window.location.pathname === '/admin' || window.location.pathname.endsWith('/admin')) {
        window.history.replaceState(null, '', '/');
      }
    }
  };

  const handleHeroSlideImageUpload = (slideId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSettings((prev) => ({
          ...prev,
          heroSlides: (prev.heroSlides || DEFAULT_HERO_SLIDES).map((s) =>
            s.id === slideId ? { ...s, image: reader.result as string } : s
          ),
        }));
        showToast(isEn ? 'Slide image updated.' : 'تصویر اسلاید هیرو به‌روزرسانی شد.');
      }
    };
    reader.readAsDataURL(file);
  };

  const updateSlide = (slideId: string, patch: Partial<HeroSlide>) => {
    setSettings((prev) => ({
      ...prev,
      heroSlides: (prev.heroSlides || DEFAULT_HERO_SLIDES).map((s) =>
        s.id === slideId ? { ...s, ...patch } : s
      ),
    }));
  };

  const handleAddHeroSlide = () => {
    const newSlide: HeroSlide = {
      id: `slide-${Date.now()}`,
      badgeFa: 'پیشنهاد جدید دسکو پلاس',
      badgeEn: 'New DeskoPlus Highlight',
      titleFa: 'تنظیم اسناد حرفه‌ای و سریع',
      titleEn: 'Draft Official Contracts Fast',
      subtitleFa: 'خروجی استاندارد Word (.docx)، PDF و لینک امضای طرف دوم.',
      subtitleEn: 'Genuine OpenXML Word, PDF & Remote Second-Party Signing.',
      ctaFa: 'ورود به استودیو',
      ctaEn: 'Open Studio',
      targetUrl: '#studio',
      image: heroSlides[0]?.image || '',
    };
    setSettings((prev) => ({
      ...prev,
      heroSlides: [...(prev.heroSlides || DEFAULT_HERO_SLIDES), newSlide],
    }));
    showToast(isEn ? 'New hero slide added.' : 'اسلاید جدید به هیرو اضافه شد.');
  };

  const handleRemoveHeroSlide = (slideId: string) => {
    if (heroSlides.length <= 1) {
      showToast(isEn ? 'At least one hero slide must remain.' : 'حداقل یک اسلاید باید باقی بماند.');
      return;
    }
    setSettings((prev) => ({
      ...prev,
      heroSlides: (prev.heroSlides || DEFAULT_HERO_SLIDES).filter((s) => s.id !== slideId),
    }));
  };

  const handleBlogCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBlogCover(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const startEditPost = (post: BlogPost) => {
    setEditingPostId(post.id);
    setBlogTitle(post.title);
    setBlogCategory(post.category);
    setBlogExcerpt(post.excerpt);
    setBlogCover(post.coverImage || '');
    setBlogBody(post.contentParagraphs.join('\n\n'));
  };

  const resetBlogForm = () => {
    setEditingPostId(null);
    setBlogTitle('');
    setBlogCategory('حقوقی و ملکی');
    setBlogExcerpt('');
    setBlogCover('');
    setBlogBody('');
  };

  const handleSaveBlogPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogTitle.trim() || !blogBody.trim()) {
      showToast(
        isEn ? 'Please enter an article title and body.' : 'لطفاً عنوان و متن مقاله را وارد کنید.'
      );
      return;
    }

    const paragraphs = blogBody
      .split('\n')
      .map((p) => p.trim())
      .filter(Boolean);

    if (editingPostId) {
      setBlogPosts((prev) =>
        prev.map((p) =>
          p.id === editingPostId
            ? {
                ...p,
                title: blogTitle.trim(),
                category: blogCategory,
                excerpt: blogExcerpt.trim() || paragraphs[0]?.slice(0, 120) || p.excerpt,
                coverImage: blogCover.trim() || p.coverImage,
                contentParagraphs: paragraphs,
              }
            : p
        )
      );
      showToast(isEn ? 'Article updated cleanly.' : 'مقاله با موفقیت ویرایش شد.');
      resetBlogForm();
      return;
    }

    const post: BlogPost = {
      id: `blog-${Date.now()}`,
      title: blogTitle.trim(),
      category: blogCategory,
      excerpt: blogExcerpt.trim() || blogBody.trim().slice(0, 120) + '...',
      readTime: isEn ? '5 min read' : '۵ دقیقه مطالعه',
      date: isEn ? 'Today' : 'امروز',
      coverImage: blogCover.trim() || undefined,
      svgVariant: 'scale',
      contentParagraphs: paragraphs,
    };
    setBlogPosts((prev) => [post, ...prev]);
    resetBlogForm();
    showToast(isEn ? 'New article published to blog.' : 'مقاله جدید به وبلاگ اضافه شد.');
  };

  const formatShortDate = (iso?: string | null) => {
    if (!iso) return '—';
    const ms = Date.parse(iso);
    if (Number.isNaN(ms)) return '—';
    try {
      return new Date(ms).toLocaleDateString(isEn ? 'en-US' : 'fa-IR', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return '—';
    }
  };

  if (!isAdminAuthenticated) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs no-print"
        role="dialog"
        aria-modal="true"
        data-testid="admin-auth-gate"
        aria-label={isEn ? 'Admin Authentication Required' : 'احراز هویت پنل مدیریت'}
      >
        <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-[#1E3A6E] shadow-2xl overflow-hidden">
          <div className="bg-[#0F1E3D] text-white px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Lock className="w-5 h-5 text-amber-300" />
              <h2 className="text-base font-extrabold">
                {isEn ? 'Protected Admin Console (/admin)' : 'ورود به پنل مدیریت دسکو پلاس'}
              </h2>
            </div>
            <button
              type="button"
              onClick={handleCloseAdmin}
              aria-label={isEn ? 'Close' : 'بستن'}
              className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (verifyAdminPin(adminPinInput)) {
                setAdminPinError('');
                setAdminPinInput('');
                showToast(isEn ? 'Admin authenticated.' : 'ورود به پنل مدیریت با موفقیت انجام شد.');
              } else {
                setAdminPinError(
                  isEn
                    ? 'Invalid admin passcode. Please try again.'
                    : 'رمز عبور مدیریت نادرست است. مجدداً تلاش کنید.'
                );
              }
            }}
            className="p-6 space-y-4"
          >
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {isEn
                ? 'Enter the administrator passcode to access users, subscriptions, pricing, and blog controls.'
                : 'برای مدیریت کاربران، اشتراک‌ها، قیمت پلن‌ها و انتشار مقالات وبلاگ، رمز پنل مدیریت را وارد کنید.'}
            </p>

            <div>
              <label
                htmlFor="admin-pin-input"
                className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5"
              >
                {isEn ? 'Admin Passcode' : 'رمز عبور پنل مدیریت'}
              </label>
              <div className="relative">
                <input
                  id="admin-pin-input"
                  data-testid="admin-pin-input"
                  type="password"
                  dir="ltr"
                  autoFocus
                  value={adminPinInput}
                  onChange={(e) => {
                    setAdminPinInput(e.target.value);
                    if (adminPinError) setAdminPinError('');
                  }}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] ps-3.5 pe-10 py-3 text-sm text-slate-900 dark:text-white tabular-nums focus:outline-none focus:border-[#0F1E3D]"
                />
                <KeyRound className="w-4 h-4 text-slate-400 absolute end-3 top-3.5" />
              </div>
              {adminPinError && (
                <p className="text-xs text-rose-600 dark:text-rose-400 mt-1.5">{adminPinError}</p>
              )}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                data-testid="admin-pin-submit"
                className="btn-navy-tactile flex-1 text-white font-bold text-sm py-3 rounded-xl cursor-pointer"
              >
                {isEn ? 'Unlock Admin Panel' : 'تایید و ورود به پنل'}
              </button>
              <button
                type="button"
                onClick={handleCloseAdmin}
                className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                {isEn ? 'Back' : 'بازگشت'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const savedDocs = user?.savedDocs ?? [];
  const popularToolSet = new Set(
    settings.popularToolIds ?? DEFAULT_SITE_SETTINGS.popularToolIds ?? ['receipt', 'invoice', 'resume-builder']
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-slate-950/70 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'DeskoPlus Admin Console' : 'پنل مدیریت دسکو پلاس'}
    >
      <div className="w-full max-w-5xl rounded-3xl bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-[#1E3A6E] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="bg-[#0F1E3D] text-white px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-blue-300" />
            <div>
              <h2 className="text-base sm:text-lg font-extrabold">
                {isEn ? 'DeskoPlus Admin Console' : 'پنل مدیریت دسکو پلاس (/admin)'}
              </h2>
              <p className="text-[11px] text-blue-200">
                {isEn
                  ? 'All edits apply live across the platform and persist in browser storage'
                  : 'تمام تغییرات بلافاصله در سایت اعمال و در دیتابیس مرورگر ذخیره می‌شوند'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={logoutAdmin}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{isEn ? 'Lock' : 'قفل پنل'}</span>
            </button>
            <button
              type="button"
              onClick={handleCloseAdmin}
              aria-label={isEn ? 'Close admin panel' : 'بستن پنل مدیریت'}
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Admin Tabs */}
        <div className="px-4 py-3 bg-slate-50 dark:bg-[#0D1322] border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
          {[
            { id: 'subscribers', label: isEn ? 'All Users & Plans' : 'کاربران و اشتراک‌ها', icon: Users },
            { id: 'plans', label: isEn ? 'Pricing & Popularity' : 'قیمت‌گذاری و پرطرفدارها', icon: CreditCard },
            { id: 'blog', label: isEn ? 'Blog Articles' : 'مدیریت وبلاگ', icon: BookOpen },
            { id: 'banners', label: isEn ? 'Hero Slides & Banners' : 'اسلایدهای هیرو و بنرها', icon: Megaphone },
            { id: 'sales', label: isEn ? 'Sales Ledger' : 'گزارش فروش', icon: BarChart3 },
            { id: 'support', label: isEn ? 'Support, Card & Trust' : 'پشتیبانی، شماره کارت و نمادها', icon: Headphones },
            { id: 'archives', label: isEn ? 'User Archives' : 'بایگانی اسناد', icon: Archive },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#0F1E3D] text-white'
                    : 'bg-white dark:bg-[#131B2E] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-[#0F1E3D]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          {/* TAB 1: Hero Slides, Promo Bar, Blog Ad Banner */}
          {activeTab === 'banners' && (
            <div className="space-y-6">
              {/* Top Animated Promo Bar */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#0F1E3D] dark:text-white">
                    {isEn ? 'Top Animated Promotional Bar' : 'هدر تبلیغاتی انیمیشنی بالای صفحه'}
                  </h3>
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.announcementEnabled}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, announcementEnabled: e.target.checked }))
                      }
                      className="accent-[#0F1E3D]"
                    />
                    <span>{isEn ? 'Enabled' : 'نمایش فعال'}</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      {isEn ? 'Announcement Text' : 'متن اطلاعیه / تخفیف'}
                    </label>
                    <input
                      type="text"
                      value={settings.announcementText}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, announcementText: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      {isEn ? 'Target Route / Anchor' : 'لینک مقصد (مثلاً #pricing یا #plan/pro)'}
                    </label>
                    <input
                      type="text"
                      value={settings.announcementUrl}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, announcementUrl: e.target.value }))
                      }
                      dir="ltr"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* 3D Hero Carousel Slides */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-[#0F1E3D] dark:text-white">
                    {isEn ? `Hero Carousel Slides (${heroSlides.length})` : `اسلایدهای بنر هیرو (${heroSlides.length})`}
                  </h3>
                  <button
                    type="button"
                    onClick={handleAddHeroSlide}
                    className="px-3 py-1.5 rounded-xl bg-[#0F1E3D] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Add Slide' : 'افزودن اسلاید'}</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {heroSlides.map((slide, idx) => (
                    <div
                      key={slide.id}
                      className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0D1322] p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#0F1E3D] dark:text-blue-300">
                          {isEn ? `Slide #${idx + 1}` : `اسلاید شماره ${toPersianDigits(idx + 1)}`}
                        </span>
                        <div className="flex items-center gap-2">
                          <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-600 text-[11px] font-semibold cursor-pointer">
                            <Upload className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Upload Image' : 'آپلود تصویر'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleHeroSlideImageUpload(slide.id, e)}
                              className="sr-only"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => handleRemoveHeroSlide(slide.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                            aria-label={isEn ? 'Delete slide' : 'حذف اسلاید'}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <input
                          type="text"
                          value={slide.badgeFa}
                          onChange={(e) => updateSlide(slide.id, { badgeFa: e.target.value })}
                          placeholder="نشان فارسی اسلاید"
                          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3 py-2"
                        />
                        <input
                          type="text"
                          value={slide.badgeEn}
                          onChange={(e) => updateSlide(slide.id, { badgeEn: e.target.value })}
                          placeholder="English Badge"
                          dir="ltr"
                          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3 py-2"
                        />
                        <input
                          type="text"
                          value={slide.titleFa}
                          onChange={(e) => updateSlide(slide.id, { titleFa: e.target.value })}
                          placeholder="عنوان فارسی"
                          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3 py-2"
                        />
                        <input
                          type="text"
                          value={slide.titleEn}
                          onChange={(e) => updateSlide(slide.id, { titleEn: e.target.value })}
                          placeholder="English Title"
                          dir="ltr"
                          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3 py-2"
                        />
                        <input
                          type="text"
                          value={slide.subtitleFa}
                          onChange={(e) => updateSlide(slide.id, { subtitleFa: e.target.value })}
                          placeholder="توضیح فارسی"
                          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3 py-2"
                        />
                        <input
                          type="text"
                          value={slide.targetUrl}
                          onChange={(e) => updateSlide(slide.id, { targetUrl: e.target.value })}
                          placeholder="#studio or #tool/mahriyeh"
                          dir="ltr"
                          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3 py-2"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* In-Blog Banner */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#0F1E3D] dark:text-white">
                    {isEn ? 'In-Blog Promotional Banner Slot' : 'جایگاه بنر تبلیغاتی داخل بخش وبلاگ'}
                  </h3>
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.blogAdEnabled}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, blogAdEnabled: e.target.checked }))
                      }
                      className="accent-[#0F1E3D]"
                    />
                    <span>{isEn ? 'Enabled' : 'نمایش فعال'}</span>
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={settings.blogAdTitle}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, blogAdTitle: e.target.value }))
                    }
                    placeholder={isEn ? 'Ad Title' : 'عنوان تبلیغ وبلاگ'}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={settings.blogAdLink}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, blogAdLink: e.target.value }))
                    }
                    dir="ltr"
                    placeholder="#pricing"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={settings.blogAdText}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, blogAdText: e.target.value }))
                    }
                    placeholder={isEn ? 'Ad Description' : 'متن توضیحی تبلیغ'}
                    className="sm:col-span-2 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Blog Manager (Create, Edit Existing, Delete) */}
          {activeTab === 'blog' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveBlogPost}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50/70 dark:bg-[#0D1322]"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-[#0F1E3D] dark:text-white flex items-center gap-1.5">
                    {editingPostId ? <Edit3 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    <span>
                      {editingPostId
                        ? isEn
                          ? 'Edit Selected Article'
                          : 'ویرایش مقاله انتخاب‌شده'
                        : isEn
                          ? 'Publish New Blog Article'
                          : 'انتشار مقاله جدید در وبلاگ'}
                    </span>
                  </h3>
                  {editingPostId && (
                    <button
                      type="button"
                      onClick={resetBlogForm}
                      className="text-xs font-semibold text-slate-500 hover:text-rose-600 cursor-pointer"
                    >
                      {isEn ? 'Cancel Edit' : 'انصراف از ویرایش'}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={blogTitle}
                    onChange={(e) => setBlogTitle(e.target.value)}
                    placeholder={isEn ? 'Article Title' : 'عنوان مقاله'}
                    className="sm:col-span-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3 py-2 text-xs"
                  />
                  <select
                    value={blogCategory}
                    onChange={(e) => setBlogCategory(e.target.value)}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3 py-2 text-xs"
                  >
                    <option value="حقوقی و ملکی">{isEn ? 'Legal & Real Estate' : 'حقوقی و ملکی'}</option>
                    <option value="کسب‌وکار و فریلنسری">{isEn ? 'Business & Freelance' : 'کسب‌وکار و فریلنسری'}</option>
                    <option value="اداری و مالی">{isEn ? 'Finance & Admin' : 'اداری و مالی'}</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={blogExcerpt}
                    onChange={(e) => setBlogExcerpt(e.target.value)}
                    placeholder={isEn ? 'Short SEO summary (Meta Description)' : 'خلاصه کوتاه مقاله برای سئو'}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3 py-2 text-xs"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={blogCover}
                      onChange={(e) => setBlogCover(e.target.value)}
                      placeholder="/images/blog/... or https://..."
                      className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3 py-2 text-xs"
                    />
                    <label className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 bg-white dark:bg-[#131B2E] px-3 py-2 text-xs font-semibold cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Upload' : 'آپلود'}</span>
                      <input type="file" accept="image/*" onChange={handleBlogCoverUpload} className="sr-only" />
                    </label>
                  </div>
                </div>

                <textarea
                  rows={4}
                  value={blogBody}
                  onChange={(e) => setBlogBody(e.target.value)}
                  placeholder={isEn ? 'Full article paragraphs...' : 'متن کامل مقاله (هر پاراگراف در یک خط)...'}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] p-3 text-xs leading-relaxed"
                />

                <button
                  type="submit"
                  className="btn-navy-tactile text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                >
                  {editingPostId
                    ? isEn
                      ? 'Save Article Changes'
                      : 'ذخیره تغییرات مقاله'
                    : isEn
                      ? 'Publish to Carousel'
                      : 'انتشار در کاروسل وبلاگ'}
                </button>
              </form>

              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  {isEn ? `Published Articles (${blogPosts.length})` : `مقالات منتشرشده (${blogPosts.length})`}
                </h4>
                {blogPosts.map((post) => (
                  <div
                    key={post.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 dark:text-white truncate">{post.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {post.category} · {post.date}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditPost(post)}
                        aria-label={isEn ? `Edit ${post.title}` : `ویرایش مقاله ${post.title}`}
                        className="p-2 rounded-lg text-slate-500 hover:text-[#0F1E3D] dark:hover:text-blue-300 cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setBlogPosts((prev) => prev.filter((p) => p.id !== post.id));
                          if (editingPostId === post.id) resetBlogForm();
                          showToast(isEn ? 'Article deleted.' : 'مقاله حذف شد.');
                        }}
                        aria-label={isEn ? `Delete ${post.title}` : `حذف مقاله ${post.title}`}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: Plans & Contract Template Pricing */}
          {activeTab === 'plans' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3"
                  >
                    <h3 className="text-sm font-extrabold text-[#0F1E3D] dark:text-white">
                      {isEn ? `Edit ${plan.name}` : `ویرایش ${plan.name}`}
                    </h3>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          {isEn ? '3-Month Price (Toman)' : 'قیمت ۳ ماهه (تومان)'}
                        </label>
                        <input
                          type="number"
                          value={plan.priceToman}
                          onChange={(e) =>
                            setPlans((prev) =>
                              prev.map((p) =>
                                p.id === plan.id ? { ...p, priceToman: Number(e.target.value) || 0 } : p
                              )
                            )
                          }
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          {isEn ? 'Original Price' : 'قیمت قبل تخفیف'}
                        </label>
                        <input
                          type="number"
                          value={plan.originalPriceToman}
                          onChange={(e) =>
                            setPlans((prev) =>
                              prev.map((p) =>
                                p.id === plan.id
                                  ? { ...p, originalPriceToman: Number(e.target.value) || 0 }
                                  : p
                              )
                            )
                          }
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs tabular-nums"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {isEn ? 'Offer Badge Label' : 'برچسب پیشنهاد'}
                      </label>
                      <input
                        type="text"
                        value={plan.badgeText}
                        onChange={(e) =>
                          setPlans((prev) =>
                            prev.map((p) =>
                              p.id === plan.id ? { ...p, badgeText: e.target.value } : p
                            )
                          )
                        }
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {isEn ? 'Plan Features (one per line)' : 'ویژگی‌های پلن (هر مورد در یک خط)'}
                      </label>
                      <textarea
                        rows={4}
                        value={plan.features.join('\n')}
                        onChange={(e) => {
                          const feats = e.target.value.split('\n').filter(Boolean);
                          setPlans((prev) =>
                            prev.map((p) => (p.id === plan.id ? { ...p, features: feats } : p))
                          );
                        }}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] p-2.5 text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {editingTemplate && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-4">
                  <h3 className="text-sm font-extrabold text-[#0F1E3D] dark:text-white">
                    {isEn ? 'Edit Contract Template & Price' : 'ویرایش قیمت و بندهای قالب قرارداد'}
                  </h3>
                  <select
                    value={editingTemplate.id}
                    onChange={(e) => setEditingTemplateId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2.5 text-xs font-semibold"
                  >
                    {templates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title} ({t.isFree ? (isEn ? 'Free' : 'رایگان') : `${t.priceToman} T`})
                      </option>
                    ))}
                  </select>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={editingTemplate.title}
                      onChange={(e) =>
                        setTemplates((prev) =>
                          prev.map((t) =>
                            t.id === editingTemplate.id ? { ...t, title: e.target.value } : t
                          )
                        )
                      }
                      className="sm:col-span-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      value={editingTemplate.priceToman}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        setTemplates((prev) =>
                          prev.map((t) =>
                            t.id === editingTemplate.id
                              ? { ...t, priceToman: val, isFree: val === 0 }
                              : t
                          )
                        );
                      }}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs tabular-nums"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingTemplate.isFree}
                      onChange={(e) =>
                        setTemplates((prev) =>
                          prev.map((t) =>
                            t.id === editingTemplate.id
                              ? {
                                  ...t,
                                  isFree: e.target.checked,
                                  priceToman: e.target.checked ? 0 : t.priceToman || 35000,
                                }
                              : t
                          )
                        )
                      }
                      className="accent-[#0F1E3D]"
                    />
                    <span>{isEn ? 'Offer this template free' : 'ارائه این قالب به صورت رایگان'}</span>
                  </label>

                  <textarea
                    rows={4}
                    value={editingTemplate.clauses.join('\n')}
                    onChange={(e) => {
                      const lines = e.target.value.split('\n');
                      setTemplates((prev) =>
                        prev.map((t) =>
                          t.id === editingTemplate.id ? { ...t, clauses: lines } : t
                        )
                      );
                    }}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] p-3 text-xs leading-6"
                  />
                </div>
              )}

              {/* Popularity Controls ("پرطرفدار") for Contract Templates & Utility Tools */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-4">
                <div>
                  <h3 className="text-sm font-extrabold text-[#0F1E3D] dark:text-white flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>
                      {isEn
                        ? 'Popular («پرطرفدار») Badges & Priority Sorting'
                        : 'مدیریت نشان «پرطرفدار» قالب‌ها و ابزارک‌ها'}
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {isEn
                      ? 'Items marked Popular automatically sort first and appear in Popular tabs across the site.'
                      : 'موارد فعال به‌صورت زنده در ابتدای لیست‌ها قرار گرفته و در فیلتر «پرطرفدارها» نمایش داده می‌شوند.'}
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {isEn ? 'Utility Tools & Resume Builder' : 'ابزارک‌های کاربردی و رزومه‌ساز'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'resume-builder', label: isEn ? 'Pro Resume Builder' : 'رزومه‌ساز پیشرفته' },
                      ...UTILITY_CARDS.map((u) => ({
                        id: u.id,
                        label: isEn ? u.titleEn : u.titleFa.split(' (')[0],
                      })),
                    ].map((item) => {
                      const active = popularToolSet.has(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          data-testid={`admin-toggle-popular-tool-${item.id}`}
                          onClick={() => toggleToolPopular(item.id)}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-colors flex items-center gap-1.5 cursor-pointer ${
                            active
                              ? 'bg-amber-500/15 border-amber-500 text-amber-800 dark:text-amber-300'
                              : 'bg-slate-50 dark:bg-[#0D1322] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <Sparkles className={`w-3 h-3 ${active ? 'text-amber-500' : 'text-slate-400'}`} />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {isEn ? 'Contract Templates' : 'قالب‌های قرارداد و اسناد'}
                  </p>
                  <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto p-0.5">
                    {templates.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        data-testid={`admin-toggle-popular-tpl-${tpl.id}`}
                        onClick={() => toggleTemplatePopular(tpl.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors flex items-center gap-1 cursor-pointer ${
                          tpl.isPopular
                            ? 'bg-amber-500/15 border-amber-500 text-amber-800 dark:text-amber-300'
                            : 'bg-slate-50 dark:bg-[#0D1322] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <Sparkles
                          className={`w-3 h-3 ${tpl.isPopular ? 'text-amber-500' : 'text-slate-400'}`}
                        />
                        <span>{tpl.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Support Phone/Telegram, Bank Card & Trust Badges (NO brand/logo editors) */}
          {activeTab === 'support' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold mb-1">
                    <Phone className="w-3.5 h-3.5 text-[#0F1E3D] dark:text-blue-300 shrink-0" />
                    <span>{isEn ? 'Support Phone Number' : 'شماره تلفن پشتیبانی'}</span>
                  </label>
                  <input
                    type="tel"
                    inputMode="tel"
                    value={settings.supportPhone}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, supportPhone: e.target.value }))
                    }
                    dir="ltr"
                    placeholder="09193872172"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3.5 py-2 text-xs text-left tabular-nums text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {isEn ? 'Support Telegram ID / URL' : 'آیدی یا لینک تلگرام پشتیبانی'}
                  </label>
                  <input
                    type="text"
                    value={settings.supportTelegram}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, supportTelegram: e.target.value }))
                    }
                    dir="ltr"
                    placeholder="https://t.me/youneshayati"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3.5 py-2 text-xs text-left text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {isEn ? 'Payment Card Number (16-digit)' : 'شماره کارت بانکی واریز'}
                  </label>
                  <input
                    type="text"
                    value={settings.paymentCardNumber}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, paymentCardNumber: e.target.value }))
                    }
                    dir="ltr"
                    placeholder="6037-9974-1204-8821"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3.5 py-2 text-xs text-left tabular-nums text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {isEn ? 'Cardholder Name' : 'نام صاحب کارت'}
                  </label>
                  <input
                    type="text"
                    value={settings.paymentCardHolder}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, paymentCardHolder: e.target.value }))
                    }
                    placeholder="شرکت فناوری دسکو پلاس"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {isEn ? 'eNamad Trust Code' : 'کد تاییدیه اینماد (eNamad)'}
                  </label>
                  <input
                    type="text"
                    value={settings.enamadCode}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, enamadCode: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {isEn ? 'Samandehi Trust Code' : 'کد تاییدیه ساماندهی'}
                  </label>
                  <input
                    type="text"
                    value={settings.samandehiCode}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, samandehiCode: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <label className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-800 p-4 text-xs font-bold cursor-pointer">
                <div>
                  <span className="block text-slate-900 dark:text-white">
                    {isEn
                      ? 'Gateway Demo Mode (Admin Preview)'
                      : 'حالت تست پرداخت موفق در درگاه (پیش‌نمایش ادمین)'}
                  </span>
                  <span className="text-[11px] font-normal text-slate-500">
                    {isEn
                      ? 'Shows an instant demo unlock button inside checkout before live gateway activation'
                      : 'در زمان عدم اتصال درگاه بانکی، دکمه آزمایشی باز کردن فوری اسناد را نمایش می‌دهد'}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.gatewayDemoMode}
                  onChange={(e) =>
                    setSettings((p) => ({ ...p, gatewayDemoMode: e.target.checked }))
                  }
                  className="accent-[#0F1E3D] w-4 h-4"
                />
              </label>

              <button
                type="button"
                onClick={resetAllDemoData}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-rose-500 hover:text-rose-600 flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>
                  {isEn ? 'Reset All Settings to Default' : 'بازنشانی تمام تنظیمات به حالت پیش‌فرض'}
                </span>
              </button>
            </div>
          )}

          {/* TAB 5: User Saved Archives Manager */}
          {activeTab === 'archives' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-extrabold text-[#0F1E3D] dark:text-white">
                    {isEn
                      ? `Saved Documents on This Browser (${savedDocs.length})`
                      : `مدیریت اسناد ذخیره‌شده (${toPersianDigits(savedDocs.length)})`}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isEn
                      ? 'Inspect retention status, pin important documents, or purge saved items.'
                      : 'مشاهده وضعیت ماندگاری ۷ روزه، پین دائمی یا پاکسازی اسناد ذخیره‌شده کاربران.'}
                  </p>
                </div>

                {savedDocs.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAllUserArchives}
                    className="px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-800 text-rose-600 text-xs font-bold hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Clear All Archives' : 'حذف همه اسناد بایگانی'}</span>
                  </button>
                )}
              </div>

              {savedDocs.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 p-8 text-center text-xs text-slate-500">
                  {isEn ? 'No saved documents exist right now.' : 'در حال حاضر سندی در بایگانی ذخیره نشده است.'}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {savedDocs.map((doc) => (
                    <div
                      key={doc.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{doc.title}</p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          {doc.trackingCode} · {doc.createdAt} ·{' '}
                          {doc.isPermanent
                            ? isEn
                              ? 'Permanent'
                              : 'ثبت دائمی'
                            : isEn
                              ? '7-day retention'
                              : 'نگهداری ۷ روزه'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleDocumentPermanent(doc.id)}
                          className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                            doc.isPermanent
                              ? 'border-emerald-300 text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <Pin className="w-3 h-3" />
                          <span>{doc.isPermanent ? (isEn ? 'Pinned' : 'دائمی') : isEn ? 'Pin' : 'دائمی‌کردن'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteSavedDocument(doc.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                          aria-label={isEn ? 'Delete archived doc' : 'حذف سند بایگانی'}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {/* TAB: Persistent Users & Automated Subscriptions Management */}
          {activeTab === 'subscribers' && (
            <div className="space-y-5">
              {/* Summary Counters */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50/70 dark:bg-[#0D1322]">
                  <p className="text-[11px] text-slate-500">
                    {isEn ? 'Registered Users' : 'کل کاربران ثبت‌نامی'}
                  </p>
                  <p className="text-xl font-black text-[#0F1E3D] dark:text-white tabular-nums mt-0.5">
                    {isEn ? allRegistryUsers.length : toPersianDigits(allRegistryUsers.length)}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50/70 dark:bg-[#0D1322]">
                  <p className="text-[11px] text-slate-500">
                    {isEn ? 'Active Paid (Pro/Ultra)' : 'اشتراک فعال پرو / اولترا'}
                  </p>
                  <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">
                    {isEn
                      ? allRegistryUsers.filter((u) => u.plan !== 'free').length
                      : toPersianDigits(allRegistryUsers.filter((u) => u.plan !== 'free').length)}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50/70 dark:bg-[#0D1322]">
                  <p className="text-[11px] text-slate-500">
                    {isEn ? 'Free Tier Users' : 'کاربران سطح رایگان'}
                  </p>
                  <p className="text-xl font-black text-slate-700 dark:text-slate-300 tabular-nums mt-0.5">
                    {isEn
                      ? allRegistryUsers.filter((u) => u.plan === 'free').length
                      : toPersianDigits(allRegistryUsers.filter((u) => u.plan === 'free').length)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/80 dark:bg-[#0D1322]">
                <div>
                  <h3 className="text-sm font-extrabold text-[#0F1E3D] dark:text-white">
                    {isEn ? 'Automated Expiration Engine' : 'موتور انقضای خودکار و وضعیت نشست فعلی'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {isEn
                      ? 'Assign 30d/90d passes or immediately expire any account.'
                      : 'تغییر پلن ۳۰/۹۰ روزه، تمدید زمان، یا تست انقضای آنی نشست فعلی.'}
                  </p>
                  {user && (
                    <p className="text-[11px] font-bold text-blue-700 dark:text-sky-300 mt-1 tabular-nums">
                      {isEn
                        ? `Current Session (${user.phoneOrEmail}): ${user.plan.toUpperCase()}`
                        : `نشست فعلی (${user.phoneOrEmail}): پلن ${user.plan === 'ultra' ? 'اولترا' : user.plan === 'pro' ? 'پرو' : 'رایگان'}`}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  data-testid="admin-simulate-expiry-btn"
                  onClick={simulateExpireCurrentUser}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 text-xs font-bold cursor-pointer"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {isEn ? 'Simulate Current User Expiry' : 'شبیه‌سازی انقضای اشتراک فعلی'}
                  </span>
                </button>
              </div>

              {/* Grant / Add Subscriber by Mobile Number */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <h4 className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800 dark:text-white">
                  <Phone className="w-3.5 h-3.5 text-[#0F1E3D] dark:text-blue-300 shrink-0" />
                  <span>
                    {isEn ? 'Activate Subscription by Mobile Phone' : 'فعال‌سازی یا ثبت اشتراک با شماره موبایل'}
                  </span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input
                    type="tel"
                    inputMode="tel"
                    dir="ltr"
                    value={newSubPhone}
                    onChange={(e) => setNewSubPhone(e.target.value)}
                    placeholder="09121234567"
                    className="sm:col-span-2 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3.5 py-2 text-xs text-left tabular-nums text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D]"
                  />
                  <select
                    value={newSubPlan}
                    onChange={(e) =>
                      setNewSubPlan(e.target.value === 'ultra' ? 'ultra' : 'pro')
                    }
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs font-bold"
                  >
                    <option value="pro">{isEn ? 'Pro' : 'پرو'}</option>
                    <option value="ultra">{isEn ? 'Ultra' : 'اولترا'}</option>
                  </select>
                  <div className="flex gap-2">
                    <select
                      value={newSubDays}
                      onChange={(e) => setNewSubDays(Number(e.target.value) === 30 ? 30 : 90)}
                      className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-2.5 py-2 text-xs font-bold"
                    >
                      <option value={30}>{isEn ? '30d' : '۳۰ روز'}</option>
                      <option value={90}>{isEn ? '90d' : '۹۰ روز'}</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const norm = normalizeIranianPhone(newSubPhone);
                        if (!isValidIranianPhone(norm)) {
                          showToast(
                            isEn
                              ? 'Enter a valid 11-digit mobile number starting with 09.'
                              : 'شماره موبایل معتبر ۱۱ رقمی (شروع با ۰۹) وارد کنید.'
                          );
                          return;
                        }
                        updateSubscriberPlan(norm, newSubPlan, newSubDays);
                        setNewSubPhone('');
                        showToast(
                          isEn ? 'Subscriber plan updated.' : 'اشتراک کاربر با موفقیت اعمال شد.'
                        );
                      }}
                      className="px-3 py-2 rounded-xl bg-[#0F1E3D] text-white text-xs font-bold cursor-pointer"
                    >
                      {isEn ? 'Apply' : 'ثبت'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Filter & Persistent Users Registry Table */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={subSearch}
                    onChange={(e) => setSubSearch(e.target.value)}
                    placeholder={isEn ? 'Search by phone or name...' : 'جستجو با شماره موبایل یا نام...'}
                    className="flex-1 min-w-[200px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs"
                  />
                  <div className="flex items-center gap-1">
                    {(
                      [
                        { id: 'all', label: isEn ? 'All' : 'همه' },
                        { id: 'free', label: isEn ? 'Free' : 'رایگان' },
                        { id: 'pro', label: isEn ? 'Pro' : 'پرو' },
                        { id: 'ultra', label: isEn ? 'Ultra' : 'اولترا' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setSubPlanFilter(f.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                          subPlanFilter === f.id
                            ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                            : 'bg-white dark:bg-[#0D1322] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
                  <table className="w-full text-xs text-start border-collapse min-w-[740px]">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-[#0D1322] border-b border-slate-200 dark:border-slate-800 text-slate-500">
                        <th className="py-2.5 px-3 text-start font-bold">
                          {isEn ? 'Mobile & User' : 'موبایل و نام کاربر'}
                        </th>
                        <th className="py-2.5 px-2.5 text-center font-bold">
                          {isEn ? 'Plan' : 'پلن فعال'}
                        </th>
                        <th className="py-2.5 px-2.5 text-center font-bold">
                          {isEn ? 'Joined' : 'عضویت'}
                        </th>
                        <th className="py-2.5 px-2.5 text-center font-bold">
                          {isEn ? 'Expiry / Remaining' : 'خرید / انقضا'}
                        </th>
                        <th className="py-2.5 px-2.5 text-center font-bold">
                          {isEn ? 'Docs / Resumes' : 'اسناد / رزومه'}
                        </th>
                        <th className="py-2.5 px-3 text-end font-bold">
                          {isEn ? 'Quick Actions' : 'عملیات سریع'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {allRegistryUsers
                        .filter((u) => {
                          if (subPlanFilter !== 'all' && u.plan !== subPlanFilter) return false;
                          const q = subSearch.trim().toLowerCase();
                          if (!q) return true;
                          return (
                            u.phone.toLowerCase().includes(q) ||
                            u.fullName.toLowerCase().includes(q)
                          );
                        })
                        .map((u) => {
                          const expMs = u.planExpiresAt ? Date.parse(u.planExpiresAt) : NaN;
                          const remDays =
                            u.plan === 'free' || Number.isNaN(expMs)
                              ? 0
                              : Math.max(0, Math.ceil((expMs - Date.now()) / (24 * 3600 * 1000)));
                          return (
                            <tr
                              key={u.phone}
                              data-testid={`admin-user-row-${u.phone}`}
                              className="hover:bg-slate-50/70 dark:hover:bg-[#0D1322]/50"
                            >
                              <td className="py-2.5 px-3">
                                <p className="font-bold text-slate-900 dark:text-white">{u.fullName}</p>
                                <p dir="ltr" className="text-[11px] font-mono text-slate-500 text-start">
                                  {u.phone}
                                </p>
                              </td>
                              <td className="py-2.5 px-2.5 text-center">
                                <span
                                  className={`inline-block px-2 py-0.5 rounded-md text-[10.5px] font-extrabold uppercase ${
                                    u.plan === 'ultra'
                                      ? 'bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-950/60 dark:text-fuchsia-300'
                                      : u.plan === 'pro'
                                        ? 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300'
                                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                                  }`}
                                >
                                  {u.plan === 'ultra'
                                    ? isEn
                                      ? 'Ultra'
                                      : 'اولترا'
                                    : u.plan === 'pro'
                                      ? isEn
                                        ? 'Pro'
                                        : 'پرو'
                                      : isEn
                                        ? 'Free'
                                        : 'رایگان'}
                                </span>
                              </td>
                              <td className="py-2.5 px-2.5 text-center text-[11px] text-slate-500 tabular-nums">
                                {formatShortDate(u.createdAt)}
                              </td>
                              <td className="py-2.5 px-2.5 text-center text-[11px] tabular-nums">
                                {u.plan === 'free' ? (
                                  <span className="text-slate-400">—</span>
                                ) : (
                                  <div>
                                    <span className="font-bold text-emerald-700 dark:text-emerald-300">
                                      {isEn ? `${remDays}d left` : `${toPersianDigits(remDays)} روز`}
                                    </span>
                                    <span className="block text-[10px] text-slate-400">
                                      {formatShortDate(u.planStartedAt)} → {formatShortDate(u.planExpiresAt)}
                                    </span>
                                  </div>
                                )}
                              </td>
                              <td className="py-2.5 px-2.5 text-center text-[11px] tabular-nums text-slate-600 dark:text-slate-300">
                                {isEn
                                  ? `${u.archiveDocuments.length} docs · ${u.monthlyResumeCount} res`
                                  : `${toPersianDigits(u.archiveDocuments.length)} سند · ${toPersianDigits(u.monthlyResumeCount)} رزومه`}
                              </td>
                              <td className="py-2.5 px-3 text-end">
                                <div className="inline-flex flex-wrap items-center justify-end gap-1">
                                  {(['free', 'pro', 'ultra'] as const).map((tier) => (
                                    <button
                                      key={tier}
                                      type="button"
                                      onClick={() => updateSubscriberPlan(u.phone, tier, newSubDays)}
                                      className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase cursor-pointer border ${
                                        u.plan === tier
                                          ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                                      }`}
                                    >
                                      {tier}
                                    </button>
                                  ))}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateSubscriberPlan(
                                        u.phone,
                                        u.plan === 'free' ? 'pro' : u.plan,
                                        30
                                      )
                                    }
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 cursor-pointer"
                                  >
                                    {isEn ? '+30d' : '+۳۰ روز'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateSubscriberPlan(
                                        u.phone,
                                        u.plan === 'free' ? 'pro' : u.plan,
                                        90
                                      )
                                    }
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300 cursor-pointer"
                                  >
                                    {isEn ? '+90d' : '+۹۰ روز'}
                                  </button>
                                  {u.plan !== 'free' && (
                                    <button
                                      type="button"
                                      onClick={() => updateSubscriberPlan(u.phone, 'free', 30, true)}
                                      className="px-2 py-1 rounded-md text-[10px] font-bold border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 cursor-pointer"
                                    >
                                      {isEn ? 'Expire' : 'منقضی'}
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      resetUserResumeQuota(u.phone);
                                      showToast(
                                        isEn ? 'Monthly resume quota reset.' : 'سهمیه رزومه ماهانه ریست شد.'
                                      );
                                    }}
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                                  >
                                    {isEn ? 'Reset Resumes' : 'ریست رزومه'}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: Sales Ledger & Revenue */}
          {activeTab === 'sales' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/70 dark:bg-[#0D1322]">
                  <p className="text-[11px] text-slate-500">
                    {isEn ? 'Total Recorded Revenue' : 'مجموع فروش ثبت‌شده'}
                  </p>
                  <p className="text-xl font-black text-[#0F1E3D] dark:text-white tabular-nums mt-1">
                    {formatNumberWithCommas(
                      salesTransactions.reduce((acc, tx) => acc + tx.amountToman, 0),
                      !isEn
                    )}{' '}
                    <span className="text-xs font-bold">{isEn ? 'Toman' : 'تومان'}</span>
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/70 dark:bg-[#0D1322]">
                  <p className="text-[11px] text-slate-500">
                    {isEn ? 'Transactions Count' : 'تعداد تراکنش‌ها'}
                  </p>
                  <p className="text-xl font-black text-slate-900 dark:text-white tabular-nums mt-1">
                    {isEn ? salesTransactions.length : toPersianDigits(salesTransactions.length)}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/70 dark:bg-[#0D1322]">
                  <p className="text-[11px] text-slate-500">
                    {isEn ? 'Active Paid Subscribers' : 'مشترکین فعال پرو/اولترا'}
                  </p>
                  <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">
                    {isEn
                      ? managedSubscribers.filter((s) => s.plan !== 'free').length
                      : toPersianDigits(
                          managedSubscribers.filter((s) => s.plan !== 'free').length
                        )}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
                <table className="w-full text-xs text-start border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-[#0D1322] border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="py-2.5 px-3 text-start font-bold">
                        {isEn ? 'Item' : 'عنوان سفارش'}
                      </th>
                      <th className="py-2.5 px-3 text-start font-bold">
                        {isEn ? 'Buyer' : 'خریدار'}
                      </th>
                      <th className="py-2.5 px-3 text-center font-bold">
                        {isEn ? 'Type' : 'نوع'}
                      </th>
                      <th className="py-2.5 px-3 text-end font-bold">
                        {isEn ? 'Amount' : 'مبلغ'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {salesTransactions.map((tx) => (
                      <tr key={tx.id}>
                        <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">
                          {tx.itemTitle}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 tabular-nums">
                          {tx.buyer}
                        </td>
                        <td className="py-2.5 px-3 text-center uppercase text-[10.5px] font-bold text-slate-500">
                          {tx.kind}
                        </td>
                        <td className="py-2.5 px-3 text-end font-extrabold text-emerald-700 dark:text-emerald-300 tabular-nums">
                          {formatNumberWithCommas(tx.amountToman, !isEn)} {isEn ? 'T' : 'تومان'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
