import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { BrandLogoSlot } from './BrandLogoSlot';

export const Footer: React.FC = () => {
  const { settings, setActiveLegalModal, setSupportOpen, setAdminOpen, lang } = useSanadino();

  const brandName =
    lang === 'en' && settings.siteTitle === 'دسکو پلاس' ? 'DeskoPlus' : settings.siteTitle;

  return (
    <footer className="no-print mt-10 border-t border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-[#131A29]/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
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
              {lang === 'en'
                ? 'DeskoPlus is an intelligent workspace for drafting legal contracts, business agreements, invoices, and office forms with instant Word (.docx), PDF, and print exports.'
                : 'سامانه هوشمند دسکو پلاس برای تنظیم فوری قراردادهای حقوقی، ملکی، کسب‌وکار، فاکتور و ابزارک‌های کاربردی اداری و مالی با خروجی استاندارد آماده امضا و چاپ.'}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed max-w-md">
              {lang === 'en'
                ? 'Legal Disclaimer: Templates follow standard civil/commercial practice. For complex disputes or high-value transactions, review by a licensed attorney is recommended.'
                : 'سلب مسئولیت حقوقی: قالب‌های ارائه‌شده مطابق عرف حقوقی و قوانین جاری تنظیم شده‌اند؛ برای معاملات کلان و دعاوی خاص، بررسی نهایی توسط وکیل یا مشاور حقوقی توصیه می‌شود.'}
            </p>
          </div>

          {/* Legal & Help Links */}
          <div className="md:col-span-4 grid grid-cols-2 gap-3 text-xs sm:text-sm">
            <div className="space-y-2.5">
              <h4 className="font-bold text-[#0F1E3D] dark:text-white">
                {lang === 'en' ? 'Quick Links' : 'دسترسی سریع'}
              </h4>
              <ul className="space-y-2 text-slate-600 dark:text-slate-300">
                <li>
                  <a href="#studio" className="hover:text-[#0F1E3D] dark:hover:text-white">
                    {lang === 'en' ? 'Contract Studio' : 'قراردادساز هوشمند'}
                  </a>
                </li>
                <li>
                  <a href="#utilities" className="hover:text-[#0F1E3D] dark:hover:text-white">
                    {lang === 'en' ? 'Free Utilities' : 'ابزارک‌های رایگان'}
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-[#0F1E3D] dark:hover:text-white">
                    {lang === 'en' ? 'Pricing Plans' : 'تعرفه‌ها و اشتراک'}
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setAdminOpen(true)}
                    className="hover:text-[#0F1E3D] dark:hover:text-white cursor-pointer"
                  >
                    {lang === 'en' ? 'Admin Panel' : 'پنل مدیریت'}
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h4 className="font-bold text-[#0F1E3D] dark:text-white">
                {lang === 'en' ? 'Legal & Trust' : 'قوانین و اعتماد'}
              </h4>
              <ul className="space-y-2 text-slate-600 dark:text-slate-300">
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveLegalModal('terms')}
                    className="hover:text-[#0F1E3D] dark:hover:text-white cursor-pointer"
                  >
                    {lang === 'en' ? 'Terms of Service' : 'قوانین و مقررات'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveLegalModal('privacy')}
                    className="hover:text-[#0F1E3D] dark:hover:text-white cursor-pointer"
                  >
                    {lang === 'en' ? 'Privacy Policy' : 'حریم خصوصی'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveLegalModal('refund')}
                    className="hover:text-[#0F1E3D] dark:hover:text-white cursor-pointer"
                  >
                    {lang === 'en' ? 'Refund Policy' : 'رویه بازگشت وجه'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveLegalModal('faq')}
                    className="hover:text-[#0F1E3D] dark:hover:text-white cursor-pointer"
                  >
                    {lang === 'en' ? 'FAQ' : 'سوالات متداول (FAQ)'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setSupportOpen(true)}
                    className="hover:text-[#0F1E3D] dark:hover:text-white cursor-pointer"
                  >
                    {lang === 'en' ? 'Contact & Support' : 'تماس با ما و پشتیبانی'}
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Dedicated Trust-Seal Slots */}
          <div className="md:col-span-3 space-y-2.5">
            <h4 className="text-xs sm:text-sm font-bold text-[#0F1E3D] dark:text-white">
              {lang === 'en' ? 'Trust Badges & Licenses' : 'نمادهای اعتماد و مجوزها'}
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="h-24 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-[#131B2E] flex flex-col items-center justify-center p-2 text-center">
                <ShieldCheck className="w-6 h-6 text-[#0F1E3D] dark:text-blue-300 mb-1" />
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                  {lang === 'en' ? 'eNamad' : 'اینماد (eNamad)'}
                </span>
                <span className="text-[10px] text-slate-400">
                  {settings.enamadCode
                    ? lang === 'en'
                      ? 'Verified ID'
                      : 'کد ثبت‌شده'
                    : lang === 'en'
                      ? 'Trust Seal Slot'
                      : 'جایگاه نماد اعتماد'}
                </span>
              </div>

              <div className="h-24 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-[#131B2E] flex flex-col items-center justify-center p-2 text-center">
                <ShieldCheck className="w-6 h-6 text-[#0F1E3D] dark:text-blue-300 mb-1" />
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                  {lang === 'en' ? 'Samandehi' : 'ساماندهی'}
                </span>
                <span className="text-[10px] text-slate-400">
                  {settings.samandehiCode
                    ? lang === 'en'
                      ? 'Verified ID'
                      : 'کد ثبت‌شده'
                    : lang === 'en'
                      ? 'National Seal'
                      : 'جایگاه نشان ملی'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <p>
            {lang === 'en'
              ? '© 2026 DeskoPlus (deskoplus.ir). All rights reserved.'
              : 'تمامی حقوق برای سامانه هوشمند دسکو پلاس (deskoplus.ir) محفوظ است © ۱۴۰۵'}
          </p>
          <p>
            {lang === 'en'
              ? 'Crafted for instant legal & office document workflows'
              : 'طراحی‌شده با استاندارد اسناد رسمی در دسکو پلاس'}
          </p>
        </div>
      </div>
    </footer>
  );
};
