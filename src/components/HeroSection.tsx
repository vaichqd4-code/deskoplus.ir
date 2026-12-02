import React from 'react';
import { ArrowLeft, ArrowRight, Calculator, CheckCircle2, FileSignature } from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';

export const HeroSection: React.FC = () => {
  const { settings, lang } = useSanadino();

  const bannerTitle =
    lang === 'en' && settings.heroBannerTitle.includes('دسکو پلاس')
      ? 'DeskoPlus Executive Desk — Always Ready to Sign & Print'
      : settings.heroBannerTitle;

  const bannerSubtitle =
    lang === 'en' && settings.heroBannerSubtitle.includes('پیش‌نمایش')
      ? 'Live A4, A3 & Custom sizing preview, alignment guides, touch signatures, and instant Word & PDF export'
      : settings.heroBannerSubtitle;

  return (
    <section id="top" className="pt-10 pb-14 sm:pt-14 sm:pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Start Column: Core Proposition & Primary CTAs */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-semibold text-[#0F1E3D] dark:text-blue-300 mb-3">
              {lang === 'en'
                ? 'DeskoPlus Smart Document Platform · Built for Mobile & Desktop'
                : 'سامانه هوشمند دسکو پلاس · تنظیم فوری اسناد و ابزارک‌های کاربردی'}
            </p>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.32] text-slate-900 dark:text-white mb-4">
              {lang === 'en'
                ? 'Draft Contracts, Invoices & Official Forms in Minutes'
                : 'تنظیم دقیق قرارداد، فاکتور و اسناد رسمی روی گوشی و دسکتاپ'}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-7 max-w-2xl">
              {lang === 'en'
                ? 'Customize legal, lease, freelance, and corporate templates on an interactive wooden desk, add touch signatures, and download valid Word (.docx), PDF, PNG, or print-ready sheets instantly.'
                : 'قراردادهای ملکی، فریلنسری، شراکت و نامه‌های اداری را در دسکو پلاس روی میز کار تعاملی تنظیم کنید، با امضای لمسی و کد رهگیری نهایی‌سازی کنید و خروجی واقعی Word، PDF و گالری بگیرید.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 mb-7">
              <a
                href="#studio"
                className="btn-navy-tactile text-white font-semibold text-sm sm:text-base px-6 py-3.5 rounded-xl flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <FileSignature className="w-5 h-5" />
                <span>
                  {lang === 'en' ? 'Open Document Studio' : 'شروع تنظیم قرارداد و سند'}
                </span>
              </a>

              <a
                href="#utilities"
                className="liquid-glass-card px-5 py-3.5 rounded-xl text-sm sm:text-base font-semibold border border-slate-200/90 dark:border-slate-700/80 text-[#0F1E3D] dark:text-slate-100 hover:border-[#0F1E3D] dark:hover:border-blue-400 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Calculator className="w-4 h-4" />
                <span>{lang === 'en' ? 'Explore Free Utilities' : 'استفاده از ابزارک‌های رایگان'}</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#0F1E3D] dark:text-blue-400 shrink-0" />
                <span>
                  {lang === 'en' ? 'No sign-up needed for utilities' : 'بدون نیاز به ورود برای ابزارک‌ها'}
                </span>
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#0F1E3D] dark:text-blue-400 shrink-0" />
                <span>
                  {lang === 'en'
                    ? 'A4 / A3 / A5 / Letter & Custom Sizes'
                    : 'خروجی A4 / A3 / A5 / Letter و سایز دستی'}
                </span>
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#0F1E3D] dark:text-blue-400 shrink-0" />
                <span>
                  {lang === 'en'
                    ? 'Valid Word (.docx), PDF & Print'
                    : 'خروجی واقعی Word، PDF و پرینتر'}
                </span>
              </span>
            </div>
          </div>

          {/* End Column: Admin-Editable Hero Banner */}
          <div className="lg:col-span-6 flex">
            <a
              href={settings.heroBannerLink || '#studio'}
              className="group relative w-full min-h-[260px] sm:min-h-[340px] rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-slate-100 dark:bg-[#131A29] block shadow-sm"
            >
              {settings.heroBannerImage ? (
                <img
                  src={settings.heroBannerImage}
                  alt={bannerTitle}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#0F1E3D] to-[#1A3263]" />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#090D16]/90 via-[#0F1E3D]/35 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 text-white">
                <p className="text-xs text-blue-200 font-medium mb-1.5">
                  {lang === 'en'
                    ? 'Interactive Legal Desk · Live Scaled Preview'
                    : 'میز کار اسناد رسمی · پیش‌نمایش زنده'}
                </p>
                <h2 className="text-lg sm:text-xl font-bold leading-snug mb-1.5">{bannerTitle}</h2>
                <div className="flex items-center justify-between gap-4">
                  <p className="text-xs sm:text-sm text-slate-200 line-clamp-2">
                    {bannerSubtitle}
                  </p>
                  <span className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-xs border border-white/25 flex items-center justify-center shrink-0 group-hover:bg-white group-hover:text-[#0F1E3D] transition-colors">
                    {lang === 'en' ? (
                      <ArrowRight className="w-4 h-4" />
                    ) : (
                      <ArrowLeft className="w-4 h-4" />
                    )}
                  </span>
                </div>
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
