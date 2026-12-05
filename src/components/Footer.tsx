import React from 'react';
import { PhoneCall, Send, ShieldCheck } from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { BrandLogoSlot } from './BrandLogoSlot';

export const Footer: React.FC = () => {
  const { settings, navigateTo, setSupportOpen, lang } = useSanadino();

  const isEn = lang === 'en';
  const brandName = isEn ? 'DeskoPlus' : 'دسکو پلاس';

  return (
    <footer className="no-print mt-10 border-t border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-[#131A29]/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="space-y-6 md:space-y-0 md:grid md:grid-cols-12 md:gap-8 items-start">
          {/* Brand Info */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <BrandLogoSlot size="md" />
              <div>
                <span className="text-xl font-extrabold text-[#0F1E3D] dark:text-white block leading-tight">
                  {brandName}
                </span>
                <span className="text-[11px] font-medium text-slate-400">deskoplus.ir</span>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-md">
              {isEn
                ? 'DeskoPlus is an intelligent workspace for drafting legal contracts, business agreements, invoices, and office forms with instant Word (.docx), PDF, and direct print exports.'
                : 'سامانه هوشمند دسکو پلاس برای تنظیم فوری قراردادهای حقوقی، ملکی، کسب‌وکار، فاکتور و ابزارک‌های کاربردی اداری و مالی با خروجی استاندارد آماده امضا و چاپ.'}
            </p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-x-4 sm:gap-y-2 pt-1 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {isEn ? 'Manager & Support: Younes Hayati' : 'مدیر و پشتیبانی دسکو پلاس: یونس حیاتی'}
              </span>
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href={`tel:${(settings.supportPhone || '09193872172').replace(/[^\d+]/g, '')}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0F1E3D] dark:text-blue-200 hover:underline tabular-nums"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span dir="ltr">{settings.supportPhone || '09193872172'}</span>
                </a>
                <a
                  href={
                    (settings.supportTelegram || '@youneshayati').startsWith('http')
                      ? settings.supportTelegram
                      : `https://t.me/${(settings.supportTelegram || '@youneshayati').replace(/^@/, '')}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-sky-600 dark:text-sky-300 hover:underline"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span dir="ltr">
                    {(settings.supportTelegram || '@youneshayati').startsWith('http')
                      ? `@${(settings.supportTelegram || '').split('/').filter(Boolean).pop()}`
                      : settings.supportTelegram || '@youneshayati'}
                  </span>
                </a>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed max-w-md">
              {isEn
                ? 'Legal & Regulatory Disclaimer: DeskoPlus is a private software platform for preparing standard contract drafts, invoices, and resumes—it is NOT an official notary office or judicial authority. For high-value transactions or legal disputes, review by a licensed attorney or official notary registration is required.'
                : 'سلب مسئولیت حقوقی و شفافیت (اینماد): دسکو پلاس یک سامانه نرم‌افزاری بخش خصوصی جهت تسهیل تنظیم پیش‌نویس قراردادها، فاکتورها و رزومه است و دفترخانه اسناد رسمی یا مرجع قضایی محسوب نمی‌شود. برای معاملات رسمی یا دعاوی خاص، تایید وکیل دادگستری یا ثبت در دفتر اسناد رسمی ضروری است.'}
            </p>
          </div>

          {/* Quick & Legal Links (Stacked cleanly on mobile, 2 columns on sm+) */}
          <div className="md:col-span-4 grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-3 text-xs sm:text-sm pt-2 md:pt-0 border-t border-slate-200/70 dark:border-slate-800/70 md:border-t-0">
            <div className="space-y-2.5">
              <h4 className="font-bold text-[#0F1E3D] dark:text-white">
                {isEn ? 'Quick Links' : 'دسترسی سریع'}
              </h4>
              <ul className="space-y-2 text-slate-600 dark:text-slate-300">
                <li>
                  <a
                    href="#studio"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo({ name: 'home' }, 'studio');
                    }}
                    className="hover:text-[#0F1E3D] dark:hover:text-white"
                  >
                    {isEn ? 'Contract Studio' : 'قراردادساز هوشمند'}
                  </a>
                </li>
                <li>
                  <a
                    href="#utilities"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo({ name: 'home' }, 'utilities');
                    }}
                    className="hover:text-[#0F1E3D] dark:hover:text-white"
                  >
                    {isEn ? 'Free Utilities' : 'ابزارک‌های رایگان'}
                  </a>
                </li>
                <li>
                  <a
                    href="#pricing"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo({ name: 'home' }, 'pricing');
                    }}
                    className="hover:text-[#0F1E3D] dark:hover:text-white"
                  >
                    {isEn ? 'Pricing Plans' : 'تعرفه‌ها و اشتراک'}
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo({ name: 'resume_builder' })}
                    className="hover:text-[#0F1E3D] dark:hover:text-white cursor-pointer"
                  >
                    {isEn ? 'Pro Resume Builder' : 'رزومه‌ساز پیشرفته'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo({ name: 'archive' })}
                    className="hover:text-[#0F1E3D] dark:hover:text-white cursor-pointer"
                  >
                    {isEn ? 'My Saved Archive' : 'بایگانی اسناد من'}
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h4 className="font-bold text-[#0F1E3D] dark:text-white">
                {isEn ? 'Legal & Trust' : 'قوانین و اعتماد'}
              </h4>
              <ul className="space-y-2 text-slate-600 dark:text-slate-300">
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo({ name: 'legal', legalType: 'terms' })}
                    className="hover:text-[#0F1E3D] dark:hover:text-white cursor-pointer"
                  >
                    {isEn ? 'Terms of Service' : 'قوانین و مقررات'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo({ name: 'legal', legalType: 'privacy' })}
                    className="hover:text-[#0F1E3D] dark:hover:text-white cursor-pointer"
                  >
                    {isEn ? 'Privacy Policy' : 'حریم خصوصی'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo({ name: 'legal', legalType: 'refund' })}
                    className="hover:text-[#0F1E3D] dark:hover:text-white cursor-pointer"
                  >
                    {isEn ? 'Refund Policy' : 'رویه بازگشت وجه'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo({ name: 'legal', legalType: 'faq' })}
                    className="hover:text-[#0F1E3D] dark:hover:text-white cursor-pointer"
                  >
                    {isEn ? 'FAQ' : 'سوالات متداول (FAQ)'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo({ name: 'legal', legalType: 'contact' })}
                    className="hover:text-[#0F1E3D] dark:hover:text-white cursor-pointer"
                  >
                    {isEn ? 'Contact Us' : 'تماس با ما'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setSupportOpen(true)}
                    className="hover:text-[#0F1E3D] dark:hover:text-white cursor-pointer"
                  >
                    {isEn ? 'Quick Ticket' : 'ارسال تیکت پشتیبانی'}
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Dedicated Trust-Seal Slots */}
          <div className="md:col-span-3 space-y-2.5">
            <h4 className="text-xs sm:text-sm font-bold text-[#0F1E3D] dark:text-white">
              {isEn ? 'Trust Badges & Licenses' : 'نمادهای اعتماد و مجوزها'}
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="h-24 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-[#131B2E] flex flex-col items-center justify-center p-2 text-center">
                <ShieldCheck className="w-6 h-6 text-[#0F1E3D] dark:text-blue-300 mb-1" />
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                  {isEn ? 'eNamad' : 'اینماد (eNamad)'}
                </span>
                <span className="text-[10px] text-slate-400">
                  {settings.enamadCode
                    ? isEn
                      ? 'Verified ID'
                      : 'کد ثبت‌شده'
                    : isEn
                      ? 'Trust Seal Slot'
                      : 'جایگاه نماد اعتماد'}
                </span>
              </div>

              <div className="h-24 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-[#131B2E] flex flex-col items-center justify-center p-2 text-center">
                <ShieldCheck className="w-6 h-6 text-[#0F1E3D] dark:text-blue-300 mb-1" />
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                  {isEn ? 'Samandehi' : 'ساماندهی'}
                </span>
                <span className="text-[10px] text-slate-400">
                  {settings.samandehiCode
                    ? isEn
                      ? 'Verified ID'
                      : 'کد ثبت‌شده'
                    : isEn
                      ? 'National Seal'
                      : 'جایگاه نشان ملی'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <p>
            {isEn
              ? '© 2026 DeskoPlus (deskoplus.ir). All rights reserved.'
              : 'تمامی حقوق برای سامانه هوشمند دسکو پلاس (deskoplus.ir) محفوظ است © ۱۴۰۵'}
          </p>
          <p>
            {isEn
              ? 'Crafted for instant legal & office document workflows'
              : 'طراحی‌شده با استاندارد اسناد رسمی در دسکو پلاس'}
          </p>
        </div>
      </div>
    </footer>
  );
};
