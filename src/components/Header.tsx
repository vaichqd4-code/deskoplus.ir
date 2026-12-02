import React, { useEffect, useRef, useState } from 'react';
import {
  Globe,
  HeadphonesIcon,
  LogIn,
  Menu,
  Moon,
  MoreVertical,
  ShieldCheck,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { BrandLogoSlot } from './BrandLogoSlot';

export const Header: React.FC = () => {
  const {
    theme,
    toggleTheme,
    lang,
    setLang,
    settings,
    user,
    setMobileDrawerOpen,
    setAuthOpen,
    setAdminOpen,
    setSupportOpen,
  } = useSanadino();

  const [isDotMenuOpen, setDotMenuOpen] = useState(false);
  const [isPromoDismissed, setPromoDismissed] = useState(false);
  const dotMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dotMenuRef.current && !dotMenuRef.current.contains(e.target as Node)) {
        setDotMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const brandName =
    lang === 'en' && settings.siteTitle === 'دسکو پلاس' ? 'DeskoPlus' : settings.siteTitle;

  const promoText =
    lang === 'en' && settings.announcementText.includes('دسکو پلاس')
      ? '✨ DeskoPlus: Instant contracts, invoices & official forms on mobile — export Word (.docx), PDF & Print!'
      : settings.announcementText;

  const navItems =
    lang === 'en'
      ? [
          { label: 'Home', href: '#top' },
          { label: 'Document Studio', href: '#studio' },
          { label: 'Utilities', href: '#utilities' },
          { label: 'Pricing', href: '#pricing' },
          { label: 'Blog', href: '#blog' },
        ]
      : [
          { label: 'صفحه اصلی', href: '#top' },
          { label: 'قراردادساز و اسناد', href: '#studio' },
          { label: 'ابزارک‌های کاربردی', href: '#utilities' },
          { label: 'پلن‌های اشتراک', href: '#pricing' },
          { label: 'وبلاگ آموزشی', href: '#blog' },
        ];

  return (
    <div className="sticky top-0 z-40 no-print">
      {/* Admin-Controllable Colorful Animated Top Promotional Bar */}
      {settings.announcementEnabled &&
        !isPromoDismissed &&
        settings.announcementText.trim() !== '' && (
          <div className="promo-bar-animated text-white text-[11px] sm:text-xs py-1.5 px-8 border-b border-indigo-400/30">
            <a
              href={settings.announcementUrl || '#studio'}
              className="relative z-10 block text-center font-medium truncate hover:underline"
            >
              {promoText}
            </a>
            <button
              type="button"
              onClick={() => setPromoDismissed(true)}
              aria-label={lang === 'en' ? 'Dismiss announcement' : 'بستن نوار اعلان'}
              className="absolute end-2 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-lg hover:bg-white/15 flex items-center justify-center text-white/85 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

      {/* Main Sticky Airy Liquid Glass Navigation */}
      <header className="liquid-glass border-b border-slate-200/75 dark:border-[#1E3A6E]/55">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Start Zone: 3-Line Menu Trigger + DeskoPlus Logo + Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label={lang === 'en' ? 'Open main menu' : 'باز کردن منوی اصلی'}
              className="w-10 h-10 rounded-xl flex items-center justify-center border border-slate-200/80 dark:border-slate-700/80 bg-white/75 dark:bg-[#131A29]/80 text-[#0F1E3D] dark:text-slate-100 hover:border-[#0F1E3D] transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <a
              href="#top"
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F1E3D] rounded-xl"
            >
              <BrandLogoSlot size="md" />
              <span className="text-lg sm:text-xl font-extrabold tracking-tight text-[#0F1E3D] dark:text-white">
                {brandName}
              </span>
            </a>
          </div>

          {/* Center Zone (Desktop): Clean Single-Line Nav Links */}
          <nav
            aria-label={lang === 'en' ? 'Main navigation' : 'ناوبری اصلی'}
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap shrink-0 py-1 hover:text-[#0F1E3D] dark:hover:text-white border-b-2 border-transparent hover:border-[#0F1E3D] dark:hover:border-slate-200 transition-colors"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => setSupportOpen(true)}
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#0F1E3D] dark:hover:text-white border-b-2 border-transparent hover:border-[#0F1E3D] transition-colors cursor-pointer"
            >
              {lang === 'en' ? 'Support' : 'پشتیبانی'}
            </button>
          </nav>

          {/* End Zone: Auth + Support + 3-Dot Settings Menu */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="btn-navy-tactile text-white text-xs sm:text-sm font-semibold px-3.5 sm:px-4 py-2 rounded-xl flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {user ? (
                <>
                  <User className="w-4 h-4" />
                  <span>{lang === 'en' ? 'Account' : 'حساب کاربری'}</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>{lang === 'en' ? 'Sign In' : 'ورود / ثبت‌نام'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSupportOpen(true)}
              aria-label={lang === 'en' ? 'Quick support' : 'پشتیبانی سریع'}
              title={lang === 'en' ? 'Support' : 'پشتیبانی'}
              className="hidden sm:flex w-10 h-10 rounded-xl items-center justify-center border border-slate-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-[#131A29]/80 text-[#0F1E3D] dark:text-slate-200 hover:border-[#0F1E3D] transition-colors cursor-pointer"
            >
              <HeadphonesIcon className="w-4 h-4" />
            </button>

            {/* Top-End 3-Dot Settings Menu (Theme + Bilingual Language Switcher + Admin) */}
            <div className="relative" ref={dotMenuRef}>
              <button
                type="button"
                onClick={() => setDotMenuOpen((v) => !v)}
                aria-label={lang === 'en' ? 'Settings & language menu' : 'تنظیمات و منوی سه‌نقطه'}
                aria-expanded={isDotMenuOpen}
                data-testid="dot-menu-trigger"
                className="w-10 h-10 rounded-xl flex items-center justify-center border border-slate-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-[#131A29]/80 text-[#0F1E3D] dark:text-slate-100 hover:border-[#0F1E3D] transition-colors cursor-pointer"
              >
                <MoreVertical className="w-5 h-5" />
              </button>

              {isDotMenuOpen && (
                <div className="absolute end-0 mt-2 w-68 rounded-2xl liquid-glass-card border border-slate-200/90 dark:border-[#1E3A6E] p-2.5 z-50 space-y-1.5">
                  {/* Day / Night Mode Toggle */}
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-[#1E293B] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      {theme === 'light' ? (
                        <Moon className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300" />
                      ) : (
                        <Sun className="w-4 h-4 text-amber-400" />
                      )}
                      <span>
                        {lang === 'en'
                          ? theme === 'light'
                            ? 'Dark Mode'
                            : 'Light Mode'
                          : theme === 'light'
                            ? 'حالت شب (تیره)'
                            : 'حالت روز (روشن)'}
                      </span>
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {lang === 'en'
                        ? theme === 'light'
                          ? 'Off'
                          : 'On'
                        : theme === 'light'
                          ? 'خاموش'
                          : 'فعال'}
                    </span>
                  </button>

                  {/* Bilingual Language Switcher */}
                  <div className="px-3 py-2 rounded-xl bg-slate-100/75 dark:bg-[#0D1322] border border-slate-200/70 dark:border-slate-800 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                      <Globe className="w-3.5 h-3.5 text-[#0F1E3D] dark:text-blue-300" />
                      <span>{lang === 'en' ? 'Language / زبان' : 'زبان: فارسی | English'}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-white dark:bg-[#131A29] border border-slate-200/80 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() => setLang('fa')}
                        className={`py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                          lang === 'fa'
                            ? 'bg-[#0F1E3D] text-white'
                            : 'text-slate-600 dark:text-slate-300 hover:text-[#0F1E3D]'
                        }`}
                      >
                        فارسی
                      </button>
                      <button
                        type="button"
                        onClick={() => setLang('en')}
                        className={`py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                          lang === 'en'
                            ? 'bg-[#0F1E3D] text-white'
                            : 'text-slate-600 dark:text-slate-300 hover:text-[#0F1E3D]'
                        }`}
                      >
                        English
                      </button>
                    </div>
                  </div>

                  <div className="border-t border-slate-200/70 dark:border-slate-800" />

                  <button
                    type="button"
                    onClick={() => {
                      setDotMenuOpen(false);
                      setAdminOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-[#0F1E3D] dark:text-blue-200 hover:bg-slate-100/80 dark:hover:bg-[#1E293B] transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{lang === 'en' ? 'Admin Panel' : 'پنل مدیریت (Admin)'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDotMenuOpen(false);
                      setSupportOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-[#1E293B] transition-colors cursor-pointer"
                  >
                    <HeadphonesIcon className="w-4 h-4" />
                    <span>{lang === 'en' ? 'Support & Help Center' : 'مرکز پشتیبانی و تیکت'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
    </div>
  );
};
