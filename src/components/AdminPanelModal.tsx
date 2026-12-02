import React, { useState } from 'react';
import {
  BookOpen,
  CreditCard,
  FileText,
  Megaphone,
  Plus,
  RotateCcw,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { BlogPost } from '../types/sanadino';

type AdminTab = 'banners' | 'templates' | 'plans' | 'blog' | 'branding';

export const AdminPanelModal: React.FC = () => {
  const {
    lang,
    isAdminOpen,
    setAdminOpen,
    settings,
    setSettings,
    templates,
    setTemplates,
    plans,
    setPlans,
    blogPosts,
    setBlogPosts,
    resetAllDemoData,
    showToast,
  } = useSanadino();

  const isEn = lang === 'en';
  const [activeTab, setActiveTab] = useState<AdminTab>('banners');
  const [editingTemplateId, setEditingTemplateId] = useState<string>(templates[0]?.id ?? '');

  const [newBlogTitle, setNewBlogTitle] = useState('');
  const [newBlogCategory, setNewBlogCategory] = useState('حقوقی و ملکی');
  const [newBlogExcerpt, setNewBlogExcerpt] = useState('');
  const [newBlogBody, setNewBlogBody] = useState('');

  if (!isAdminOpen) return null;

  const editingTemplate = templates.find((t) => t.id === editingTemplateId) ?? templates[0];

  const handleSiteLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSettings((prev) => ({ ...prev, logoDataUrl: reader.result as string }));
        showToast(isEn ? 'Brand logo saved.' : 'لوگوی جدید سایت با موفقیت ذخیره شد.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleHeroBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSettings((prev) => ({ ...prev, heroBannerImage: reader.result as string }));
        showToast(isEn ? 'Hero banner image updated.' : 'تصویر بنر هیرو به‌روزرسانی شد.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddBlogPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlogTitle.trim() || !newBlogBody.trim()) {
      showToast(
        isEn ? 'Please enter an article title and body.' : 'لطفاً عنوان و متن مقاله را وارد کنید.'
      );
      return;
    }
    const post: BlogPost = {
      id: `blog-${Date.now()}`,
      title: newBlogTitle.trim(),
      category: newBlogCategory,
      excerpt: newBlogExcerpt.trim() || newBlogBody.trim().slice(0, 120) + '...',
      readTime: isEn ? '4 min read' : '۴ دقیقه مطالعه',
      date: isEn ? 'Today' : 'امروز',
      svgVariant: 'scale',
      contentParagraphs: newBlogBody
        .split('\n')
        .map((p) => p.trim())
        .filter(Boolean),
    };
    setBlogPosts((prev) => [post, ...prev]);
    setNewBlogTitle('');
    setNewBlogExcerpt('');
    setNewBlogBody('');
    showToast(isEn ? 'New article published to blog.' : 'مقاله جدید به وبلاگ اضافه شد.');
  };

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
                {isEn ? 'DeskoPlus Unified Admin Panel' : 'پنل مدیریت یکپارچه دسکو پلاس'}
              </h2>
              <p className="text-[11px] text-blue-200">
                {isEn
                  ? 'All edits apply live across the platform and persist in browser storage'
                  : 'تمام تغییرات بلافاصله در سایت اعمال و در حافظه مرورگر ذخیره می‌شوند'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAdminOpen(false)}
            aria-label={isEn ? 'Close admin panel' : 'بستن پنل مدیریت'}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-3 bg-slate-50 dark:bg-[#0D1322] border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
          {[
            { id: 'banners', label: isEn ? 'Banners & Promo Bar' : 'بنرها و هدر تبلیغاتی', icon: Megaphone },
            { id: 'templates', label: isEn ? 'Templates & Pricing' : 'قالب‌های قرارداد و قیمت', icon: FileText },
            { id: 'plans', label: isEn ? 'Pro & Ultra Plans' : 'پلن‌های پرو و اولترا', icon: CreditCard },
            { id: 'blog', label: isEn ? 'Blog Manager' : 'مدیریت وبلاگ', icon: BookOpen },
            { id: 'branding', label: isEn ? 'Branding, Logo & Gateway' : 'برندینگ، لوگو و درگاه', icon: Settings },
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
          {activeTab === 'banners' && (
            <div className="space-y-6">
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
                      {isEn ? 'Announcement Text' : 'متن اطلاعیه / تبلیغ'}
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
                      {isEn ? 'Target URL' : 'لینک مقصد'}
                    </label>
                    <input
                      type="text"
                      value={settings.announcementUrl}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, announcementUrl: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <h3 className="text-sm font-extrabold text-[#0F1E3D] dark:text-white">
                  {isEn ? 'Hero Clickable Banner' : 'بنر تبلیغاتی قابل کلیک صفحه نخست (Hero)'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      {isEn ? 'Banner Headline' : 'تیتر بنر'}
                    </label>
                    <input
                      type="text"
                      value={settings.heroBannerTitle}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, heroBannerTitle: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      {isEn ? 'Banner Link' : 'لینک بنر'}
                    </label>
                    <input
                      type="text"
                      value={settings.heroBannerLink}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, heroBannerLink: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold mb-1">
                      {isEn ? 'Banner Subtitle' : 'زیرتیتر بنر'}
                    </label>
                    <input
                      type="text"
                      value={settings.heroBannerSubtitle}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, heroBannerSubtitle: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 text-xs font-semibold cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <span>{isEn ? 'Upload Hero Banner Image' : 'آپلود تصویر جدید برای بنر Hero'}</span>
                      <input type="file" accept="image/*" onChange={handleHeroBannerUpload} className="sr-only" />
                    </label>
                  </div>
                </div>
              </div>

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
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      {isEn ? 'Ad Title' : 'عنوان تبلیغ وبلاگ'}
                    </label>
                    <input
                      type="text"
                      value={settings.blogAdTitle}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, blogAdTitle: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      {isEn ? 'Target Link' : 'لینک دکمه'}
                    </label>
                    <input
                      type="text"
                      value={settings.blogAdLink}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, blogAdLink: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold mb-1">
                      {isEn ? 'Ad Description' : 'متن توضیحی تبلیغ'}
                    </label>
                    <input
                      type="text"
                      value={settings.blogAdText}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, blogAdText: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'templates' && editingTemplate && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1.5">
                  {isEn ? 'Select template to edit:' : 'انتخاب قالب برای ویرایش:'}
                </label>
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">
                    {isEn ? 'Template Title' : 'عنوان قالب'}
                  </label>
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
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {isEn ? 'Single Price (Toman)' : 'قیمت تکی (تومان)'}
                  </label>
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
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs tabular-nums"
                  />
                </div>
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
                <span>{isEn ? 'Offer this contract template for free' : 'ارائه این قرارداد به صورت کاملاً رایگان'}</span>
              </label>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  {isEn ? 'Default Clauses (one per line)' : 'بندهای پیش‌فرض قرارداد (هر بند در یک خط)'}
                </label>
                <textarea
                  rows={5}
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
            </div>
          )}

          {activeTab === 'plans' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3"
                >
                  <h3 className="text-sm font-extrabold text-[#0F1E3D] dark:text-white">
                    {isEn ? `Edit ${plan.name}` : `ویرایش ${plan.name}`}
                  </h3>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      {isEn ? '3-Month Price (Toman)' : 'قیمت فعلی ۳ ماهه (تومان)'}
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
                      {isEn ? 'Original Price (Toman)' : 'قیمت قبل از تخفیف (تومان)'}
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
                </div>
              ))}
            </div>
          )}

          {activeTab === 'blog' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddBlogPost}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50/70 dark:bg-[#0D1322]"
              >
                <h3 className="text-sm font-extrabold text-[#0F1E3D] dark:text-white flex items-center gap-1.5">
                  <Plus className="w-4 h-4" />
                  <span>{isEn ? 'Publish New Blog Article' : 'انتشار مقاله جدید در وبلاگ'}</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={newBlogTitle}
                    onChange={(e) => setNewBlogTitle(e.target.value)}
                    placeholder={isEn ? 'Article Title' : 'عنوان مقاله'}
                    className="sm:col-span-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3 py-2 text-xs"
                  />
                  <select
                    value={newBlogCategory}
                    onChange={(e) => setNewBlogCategory(e.target.value)}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3 py-2 text-xs"
                  >
                    <option value="حقوقی و ملکی">{isEn ? 'Legal & Real Estate' : 'حقوقی و ملکی'}</option>
                    <option value="کسب‌وکار و فریلنسری">{isEn ? 'Business & Freelance' : 'کسب‌وکار و فریلنسری'}</option>
                    <option value="اداری و مالی">{isEn ? 'Finance & Admin' : 'اداری و مالی'}</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={newBlogExcerpt}
                  onChange={(e) => setNewBlogExcerpt(e.target.value)}
                  placeholder={isEn ? 'Short SEO summary (Meta Description)' : 'خلاصه کوتاه مقاله برای سئو (Meta Description)'}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3 py-2 text-xs"
                />
                <textarea
                  rows={3}
                  value={newBlogBody}
                  onChange={(e) => setNewBlogBody(e.target.value)}
                  placeholder={isEn ? 'Full article content...' : 'متن کامل مقاله...'}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] p-3 text-xs"
                />
                <button
                  type="submit"
                  className="btn-navy-tactile text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                >
                  {isEn ? 'Publish to Carousel' : 'انتشار در کاروسل وبلاگ'}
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
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">{post.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {post.category} · {post.date}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setBlogPosts((prev) => prev.filter((p) => p.id !== post.id));
                        showToast(isEn ? 'Article deleted.' : 'مقاله حذف شد.');
                      }}
                      aria-label={isEn ? `Delete ${post.title}` : `حذف مقاله ${post.title}`}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'branding' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {isEn ? 'Brand Name (Header & Footer)' : 'نام برند در هدر و فوتر'}
                  </label>
                  <input
                    type="text"
                    value={settings.siteTitle}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, siteTitle: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {isEn ? 'Custom Site Logo' : 'لوگوی اختصاصی سایت'}
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 px-3 py-2 text-xs font-semibold cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <span>{isEn ? 'Upload Site Logo' : 'آپلود لوگوی سایت'}</span>
                      <input type="file" accept="image/*" onChange={handleSiteLogoUpload} className="sr-only" />
                    </label>
                    {settings.logoDataUrl && (
                      <button
                        type="button"
                        onClick={() => setSettings((p) => ({ ...p, logoDataUrl: '' }))}
                        className="px-3 py-2 rounded-xl border border-rose-200 text-rose-600 text-xs font-semibold cursor-pointer"
                      >
                        {isEn ? 'Remove Logo' : 'حذف لوگو'}
                      </button>
                    )}
                  </div>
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
                    placeholder={isEn ? 'eNamad badge ID' : 'کد یا شناسه اینماد'}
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
                    placeholder={isEn ? 'Samandehi badge ID' : 'کد یا شناسه ساماندهی'}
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
        </div>
      </div>
    </div>
  );
};
