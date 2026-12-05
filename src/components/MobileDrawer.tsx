import React, { useEffect } from 'react';
import {
  Archive,
  BookOpen,
  Briefcase,
  Calculator,
  CreditCard,
  FileSignature,
  Globe,
  HeadphonesIcon,
  HelpCircle,
  Home,
  Moon,
  Scale,
  Shield,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { BrandLogoSlot } from './BrandLogoSlot';
import { CrownBadge } from './CrownBadge';

export const MobileDrawer: React.FC = () => {
  const {
    isMobileDrawerOpen,
    setMobileDrawerOpen,
    theme,
    toggleTheme,
    lang,
    setLang,
    navigateTo,
    setSupportOpen,
    setTrackingVerifyOpen,
    setAuthOpen,
    user,
  } = useSanadino();

  useEffect(() => {
    if (!isMobileDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobileDrawerOpen, setMobileDrawerOpen]);

  if (!isMobileDrawerOpen) return null;

  const isEn = lang === 'en';
  const brandName = isEn ? 'DeskoPlus' : 'دسکو پلاس';
  const savedCount = user?.savedDocs.length ?? 0;

  const links: { label: string; anchor?: string; routeName?: 'resume_builder'; icon: React.ComponentType<{ className?: string }> }[] = isEn
    ? [
        { label: 'Home', anchor: 'top', icon: Home },
        { label: 'Document Studio', anchor: 'studio', icon: FileSignature },
        { label: 'Pro Resume Builder', routeName: 'resume_builder', icon: Briefcase },
        { label: 'Free Office Utilities', anchor: 'utilities', icon: Calculator },
        { label: 'Pro & Ultra Plans', anchor: 'pricing', icon: CreditCard },
        { label: 'Legal & Finance Blog', anchor: 'blog', icon: BookOpen },
      ]
    : [
        { label: 'صفحه اصلی', anchor: 'top', icon: Home },
        { label: 'قراردادساز و اسناد رسمی', anchor: 'studio', icon: FileSignature },
        { label: 'رزومه‌ساز پیشرفته', routeName: 'resume_builder', icon: Briefcase },
        { label: 'ابزارک‌های کاربردی رایگان', anchor: 'utilities', icon: Calculator },
        { label: 'پلن‌های اشتراک پرو و اولترا', anchor: 'pricing', icon: CreditCard },
        { label: 'وبلاگ آموزشی حقوقی', anchor: 'blog', icon: BookOpen },
      ];

  const legalLinks: { label: string; type: 'terms' | 'privacy' | 'refund' | 'faq' | 'contact' }[] =
    isEn
      ? [
          { label: 'Terms of Service', type: 'terms' },
          { label: 'Privacy Policy', type: 'privacy' },
          { label: 'Refund Policy', type: 'refund' },
          { label: 'FAQ', type: 'faq' },
          { label: 'Contact Us', type: 'contact' },
        ]
      : [
          { label: 'قوانین و مقررات', type: 'terms' },
          { label: 'حریم خصوصی', type: 'privacy' },
          { label: 'رویه بازگشت وجه', type: 'refund' },
          { label: 'سوالات متداول', type: 'faq' },
          { label: 'تماس با ما', type: 'contact' },
        ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-start no-print"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Navigation drawer' : 'منوی کشویی'}
    >
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
        onClick={() => setMobileDrawerOpen(false)}
      />

      <aside className="relative z-10 w-80 max-w-[86vw] h-full liquid-glass border-e border-slate-200/80 dark:border-[#1E3A6E] shadow-2xl flex flex-col justify-between p-5 overflow-y-auto">
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <BrandLogoSlot size="sm" />
              <span className="font-extrabold text-lg text-[#0F1E3D] dark:text-white">
                {brandName}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(false)}
              aria-label={isEn ? 'Close menu' : 'بستن منو'}
              className="w-10 h-10 rounded-xl flex items-center justify-center border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="mt-4 space-y-1">
            {links.map((item) => {
              const Icon = item.icon;
              if (item.routeName === 'resume_builder') {
                return (
                  <button
                    key="resume-builder-link"
                    type="button"
                    onClick={() => {
                      setMobileDrawerOpen(false);
                      navigateTo({ name: 'resume_builder' });
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-[#0F1E3D]/5 dark:hover:bg-[#1E3A6E]/30 transition-colors text-start cursor-pointer"
                  >
                    <Icon className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              }
              return (
                <a
                  key={item.anchor}
                  href={`#${item.anchor}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileDrawerOpen(false);
                    navigateTo({ name: 'home' }, item.anchor);
                  }}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-[#0F1E3D]/5 dark:hover:bg-[#1E3A6E]/30 transition-colors"
                >
                  <Icon className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300 shrink-0" />
                  <span>{item.label}</span>
                </a>
              );
            })}

            <button
              type="button"
              onClick={() => {
                setMobileDrawerOpen(false);
                navigateTo({ name: 'archive' });
              }}
              className="w-full min-h-[44px] flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#0F1E3D] dark:text-blue-200 bg-blue-50/70 dark:bg-[#131B2E] border border-blue-200/70 dark:border-[#1E3A6E] mt-1.5 cursor-pointer"
            >
              <span className="flex items-center gap-3">
                <Archive className="w-4 h-4 shrink-0" />
                <span>{isEn ? 'My Saved Archive' : 'بایگانی اسناد من'}</span>
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-[#0F1E3D] text-white text-[11px] font-bold">
                {savedCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileDrawerOpen(false);
                setTrackingVerifyOpen(true);
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-emerald-800 dark:text-emerald-200 bg-emerald-50/75 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 mt-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{isEn ? 'Verify Tracking Code' : 'استعلام اصالت و کد رهگیری سند'}</span>
            </button>
          </nav>

          <div className="my-4 border-t border-slate-200 dark:border-slate-800" />

          {/* Theme + Bilingual Switcher + Support */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              data-testid="drawer-theme-toggle"
              className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium bg-slate-100/85 dark:bg-[#131B2E] text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                {theme === 'light' ? (
                  <Moon className="w-4 h-4 text-[#0F1E3D]" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-400" />
                )}
                <span>
                  {isEn
                    ? theme === 'light'
                      ? 'Night Mode'
                      : 'Day Mode'
                    : theme === 'light'
                      ? 'حالت شب (تیره)'
                      : 'حالت روز (روشن)'}
                </span>
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {isEn
                  ? theme === 'light'
                    ? 'Day'
                    : 'Night'
                  : theme === 'light'
                    ? 'روز'
                    : 'شب'}
              </span>
            </button>

            <div className="px-3.5 py-2.5 rounded-xl bg-slate-100/85 dark:bg-[#131B2E] flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <Globe className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300" />
                <span>Language</span>
              </span>
              <div className="flex gap-1 p-0.5 rounded-lg bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setLang('fa')}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                    lang === 'fa' ? 'bg-[#0F1E3D] text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  فارسی
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                    lang === 'en' ? 'bg-[#0F1E3D] text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileDrawerOpen(false);
                setSupportOpen(true);
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-3 rounded-xl text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#131B2E] cursor-pointer"
            >
              <HeadphonesIcon className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300" />
              <span>{isEn ? 'Support & Help Center' : 'پشتیبانی و ارسال تیکت'}</span>
            </button>
          </div>

          <div className="my-4 border-t border-slate-200 dark:border-slate-800" />

          {/* Legal & Trust Links */}
          <div className="space-y-1">
            <div className="px-3.5 pb-1 text-[11px] font-bold text-slate-400 flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5" />
              <span>{isEn ? 'Legal & Info' : 'صفحات قانونی و راهنما'}</span>
            </div>
            {legalLinks.map((item) => (
              <button
                key={item.type}
                type="button"
                onClick={() => {
                  setMobileDrawerOpen(false);
                  navigateTo({ name: 'legal', legalType: item.type });
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#0F1E3D] dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-[#131B2E] cursor-pointer"
              >
                {item.type === 'faq' ? (
                  <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Shield className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 space-y-2.5">
          {user && (
            <div className="rounded-2xl border border-slate-200/90 dark:border-[#1E3A6E] bg-slate-50/90 dark:bg-[#131B2E] p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                  {user.fullName}
                </p>
                <p
                  dir="ltr"
                  className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums truncate text-start"
                >
                  {user.phoneOrEmail}
                </p>
              </div>
              <CrownBadge plan={user.plan} size="sm" variant="pill" />
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setMobileDrawerOpen(false);
              setAuthOpen(true);
            }}
            className="btn-navy-tactile w-full text-white text-sm font-semibold py-3 rounded-xl cursor-pointer"
          >
            {user
              ? isEn
                ? `Account (${user.phoneOrEmail})`
                : `حساب کاربری (${user.phoneOrEmail})`
              : isEn
                ? 'Sign In / Quick Register'
                : 'ورود / ثبت‌نام سریع'}
          </button>
        </div>
      </aside>
    </div>
  );
};
