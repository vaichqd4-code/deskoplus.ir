import React, { useEffect, useRef, useState } from 'react';
import { HeadphonesIcon, LogIn, Menu, User, X } from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { BrandLogoSlot } from './BrandLogoSlot';
import { CrownBadge } from './CrownBadge';

export const Header: React.FC = () => {
  const {
    lang,
    settings,
    user,
    navigateTo,
    setMobileDrawerOpen,
    setAuthOpen,
    setSupportOpen,
  } = useSanadino();

  const [isPromoDismissed, setPromoDismissed] = useState(false);
  const headerWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = headerWrapRef.current;
    if (!el || typeof document === 'undefined') return;
    const syncHeight = () => {
      const h = Math.round(el.getBoundingClientRect().height);
      if (h > 0) {
        document.documentElement.style.setProperty('--desko-header-height', `${h}px`);
      }
    };
    syncHeight();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(syncHeight);
    ro.observe(el);
    return () => {
      ro.disconnect();
    };
  }, [isPromoDismissed, settings.announcementEnabled, settings.announcementText]);

  const brandName = lang === 'en' ? 'DeskoPlus' : 'دسکو پلاس';

  const promoText =
    lang === 'en' && settings.announcementText.includes('دسکو پلاس')
      ? '✨ DeskoPlus: Instant contracts, invoices & official forms — Pro 3-month pass with code DESKO20 (20% off)!'
      : settings.announcementText;

  const navItems: { label: string; anchor?: string; routeName?: 'resume_builder' }[] =
    lang === 'en'
      ? [
          { label: 'Contracts', anchor: 'studio' },
          { label: 'Resume Builder', routeName: 'resume_builder' },
          { label: 'Utilities', anchor: 'utilities' },
          { label: 'Pricing', anchor: 'pricing' },
          { label: 'Blog', anchor: 'blog' },
        ]
      : [
          { label: 'قراردادساز', anchor: 'studio' },
          { label: 'رزومه‌ساز', routeName: 'resume_builder' },
          { label: 'ابزارک‌ها', anchor: 'utilities' },
          { label: 'تعرفه‌ها', anchor: 'pricing' },
          { label: 'وبلاگ', anchor: 'blog' },
        ];

  const handlePromoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = settings.announcementUrl || '#pricing';
    if (target.startsWith('#')) {
      e.preventDefault();
      navigateTo({ name: 'home' }, target.slice(1));
    }
  };

  return (
    <div ref={headerWrapRef} className="sticky top-0 z-40 no-print">
      {/* Admin-Controllable Colorful Animated Top Promotional Bar */}
      {settings.announcementEnabled &&
        !isPromoDismissed &&
        settings.announcementText.trim() !== '' && (
          <div className="promo-bar-animated text-white text-[11px] sm:text-xs py-1.5 px-8 border-b border-indigo-400/30">
            <a
              href={settings.announcementUrl || '#pricing'}
              onClick={handlePromoClick}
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2.5 sm:gap-4">
          {/* Start Zone: 3-Line Menu Trigger + DeskoPlus Circular Logo + Wordmark */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label={lang === 'en' ? 'Open main menu' : 'باز کردن منوی اصلی'}
              data-testid="drawer-trigger"
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center border border-slate-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-[#131A29]/85 text-[#0F1E3D] dark:text-slate-100 hover:border-[#0F1E3D] transition-colors shrink-0 cursor-pointer"
            >
              <Menu className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                navigateTo({ name: 'home' }, 'top');
              }}
              className="flex items-center gap-2 sm:gap-2.5 whitespace-nowrap min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F1E3D] rounded-xl"
            >
              <BrandLogoSlot size="md" />
              <span className="text-base sm:text-xl font-extrabold tracking-tight text-[#0F1E3D] dark:text-white truncate">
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
                key={item.label}
                href={item.routeName ? '#resume-builder' : `#${item.anchor}`}
                onClick={(e) => {
                  e.preventDefault();
                  if (item.routeName === 'resume_builder') {
                    navigateTo({ name: 'resume_builder' });
                  } else if (item.anchor) {
                    navigateTo({ name: 'home' }, item.anchor);
                  }
                }}
                className="whitespace-nowrap shrink-0 py-1 hover:text-[#0F1E3D] dark:hover:text-white border-b-2 border-transparent hover:border-[#0F1E3D] dark:hover:border-slate-200 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* End Zone: Support Icon + Sign In / User Account with Living Pro/Ultra Crown */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSupportOpen(true)}
              aria-label={lang === 'en' ? 'Quick support' : 'پشتیبانی سریع'}
              title={lang === 'en' ? 'Support' : 'پشتیبانی'}
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center border border-slate-200/80 dark:border-slate-700/80 bg-white/85 dark:bg-[#131A29]/85 text-[#0F1E3D] dark:text-slate-200 hover:border-[#0F1E3D] transition-colors shrink-0 cursor-pointer"
            >
              <HeadphonesIcon className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="btn-navy-tactile text-white text-xs sm:text-sm font-semibold px-2.5 sm:px-4 h-9 sm:h-11 rounded-xl flex items-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {user ? (
                <>
                  {user.plan !== 'free' ? (
                    <CrownBadge plan={user.plan} size="xs" variant="icon" />
                  ) : (
                    <User className="w-4 h-4" />
                  )}
                  <span>
                    {user.plan === 'ultra'
                      ? lang === 'en'
                        ? 'Ultra Account'
                        : 'حساب اولترا'
                      : user.plan === 'pro'
                        ? lang === 'en'
                          ? 'Pro Account'
                          : 'حساب پرو'
                        : lang === 'en'
                          ? 'Account'
                          : 'حساب کاربری'}
                  </span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>{lang === 'en' ? 'Sign In' : 'ورود / ثبت‌نام'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>
    </div>
  );
};
