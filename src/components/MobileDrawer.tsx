import React from 'react';
import {
  BookOpen,
  Calculator,
  CreditCard,
  FileSignature,
  Globe,
  HeadphonesIcon,
  Home,
  Moon,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { BrandLogoSlot } from './BrandLogoSlot';

export const MobileDrawer: React.FC = () => {
  const {
    isMobileDrawerOpen,
    setMobileDrawerOpen,
    theme,
    toggleTheme,
    lang,
    setLang,
    settings,
    setAdminOpen,
    setSupportOpen,
    setAuthOpen,
    user,
  } = useSanadino();

  if (!isMobileDrawerOpen) return null;

  const brandName =
    lang === 'en' && settings.siteTitle === 'دسکو پلاس' ? 'DeskoPlus' : settings.siteTitle;

  const links =
    lang === 'en'
      ? [
          { label: 'Home', href: '#top', icon: Home },
          { label: 'Document Studio', href: '#studio', icon: FileSignature },
          { label: 'Free Office Utilities', href: '#utilities', icon: Calculator },
          { label: 'Pro & Ultra Plans', href: '#pricing', icon: CreditCard },
          { label: 'Legal & Finance Blog', href: '#blog', icon: BookOpen },
        ]
      : [
          { label: 'صفحه اصلی', href: '#top', icon: Home },
          { label: 'قراردادساز و اسناد رسمی', href: '#studio', icon: FileSignature },
          { label: 'ابزارک‌های کاربردی رایگان', href: '#utilities', icon: Calculator },
          { label: 'پلن‌های اشتراک پرو و اولترا', href: '#pricing', icon: CreditCard },
          { label: 'وبلاگ آموزشی حقوقی', href: '#blog', icon: BookOpen },
        ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-start no-print"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'en' ? 'Navigation drawer' : 'منوی کشویی'}
    >
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
        onClick={() => setMobileDrawerOpen(false)}
      />

      <aside className="relative z-10 w-80 max-w-[85vw] h-full liquid-glass border-e border-slate-200/80 dark:border-[#1E3A6E] shadow-2xl flex flex-col justify-between p-5 overflow-y-auto">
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
              aria-label={lang === 'en' ? 'Close menu' : 'بستن منو'}
              className="w-9 h-9 rounded-xl flex items-center justify-center border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="mt-5 space-y-1.5">
            {links.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileDrawerOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-[#0F1E3D]/5 dark:hover:bg-[#1E3A6E]/30 transition-colors"
                >
                  <Icon className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300 shrink-0" />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>

          <div className="my-5 border-t border-slate-200 dark:border-slate-800" />

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium bg-slate-100/80 dark:bg-[#131B2E] text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                {theme === 'light' ? (
                  <Moon className="w-4 h-4" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-400" />
                )}
                <span>
                  {lang === 'en'
                    ? theme === 'light'
                      ? 'Switch to Dark Mode'
                      : 'Switch to Light Mode'
                    : theme === 'light'
                      ? 'تغییر به حالت شب'
                      : 'تغییر به حالت روز'}
                </span>
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'en'
                  ? theme === 'light'
                    ? 'Light'
                    : 'Dark'
                  : theme === 'light'
                    ? 'روز'
                    : 'شب'}
              </span>
            </button>

            <div className="px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-[#131B2E] flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <Globe className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300" />
                <span>{lang === 'en' ? 'Language' : 'زبان'}</span>
              </span>
              <div className="flex gap-1 p-0.5 rounded-lg bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setLang('fa')}
                  className={`px-2 py-1 rounded-md text-xs font-bold cursor-pointer ${
                    lang === 'fa' ? 'bg-[#0F1E3D] text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  فا
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-2 py-1 rounded-md text-xs font-bold cursor-pointer ${
                    lang === 'en' ? 'bg-[#0F1E3D] text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  EN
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
              <span>{lang === 'en' ? 'Support & FAQ' : 'پشتیبانی و سوالات متداول'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileDrawerOpen(false);
                setAdminOpen(true);
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-3 rounded-xl text-sm font-medium text-[#0F1E3D] dark:text-blue-200 hover:bg-slate-100 dark:hover:bg-[#131B2E] cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{lang === 'en' ? 'Admin Panel' : 'پنل مدیریت (Admin)'}</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setMobileDrawerOpen(false);
            setAuthOpen(true);
          }}
          className="btn-navy-tactile w-full text-white text-sm font-semibold py-3 rounded-xl mt-6 cursor-pointer"
        >
          {user
            ? lang === 'en'
              ? `Account (${user.phoneOrEmail})`
              : `حساب کاربری (${user.phoneOrEmail})`
            : lang === 'en'
              ? 'Sign In / Quick Register'
              : 'ورود / ثبت‌نام سریع'}
        </button>
      </aside>
    </div>
  );
};
