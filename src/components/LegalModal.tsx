import React from 'react';
import { X } from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { LegalModalType } from '../types/sanadino';

const LEGAL_CONTENT_FA: Record<
  Exclude<LegalModalType, null>,
  { title: string; paragraphs: string[] }
> = {
  terms: {
    title: 'قوانین و مقررات استفاده از سامانه دسکو پلاس',
    paragraphs: [
      '۱. استفاده از ابزارک‌های رایگان محاسباتی و پیش‌نمایش قراردادها برای عموم کاربران آزاد است.',
      '۲. مسئولیت صحت اطلاعات واردشده شامل نام طرفین، کد ملی، مبالغ، پلاک خودرو و مشخصات ملک تماماً بر عهده کاربر تنظیم‌کننده است.',
      '۳. قراردادهای تولیدشده در دسکو پلاس (deskoplus.ir) منطبق با عرف حقوقی و ماده ۱۰ قانون مدنی طراحی شده‌اند و جایگزین مشاوره حقوقی اختصاصی در پرونده‌های پیچیده قضایی نیستند.',
    ],
  },
  privacy: {
    title: 'سیاست حفظ حریم خصوصی کاربران',
    paragraphs: [
      '۱. پردازش اطلاعات فرم‌های قرارداد، امضاهای لمسی و محاسبات مالی به صورت مستقیم در مرورگر کاربر انجام می‌شود.',
      '۲. اسناد ذخیره‌شده در حساب کاربری و تنظیمات شخصی شما بدون اجازه در اختیار هیچ شخص ثالثی قرار نمی‌گیرد.',
      '۳. کاربر می‌تواند هر زمان اسناد بایگانی‌شده خود را حذف یا حساب خود را خارج نماید.',
    ],
  },
  refund: {
    title: 'رویه بازگشت وجه و ضمانت خدمات',
    paragraphs: [
      '۱. با توجه به امکان مشاهده کامل پیش‌نمایش سند پیش از پرداخت، لطفاً پیش از خرید تکی یا اشتراک، محتوای پیش‌نمایش را بررسی نمایید.',
      '۲. در صورت بروز هرگونه خطای فنی در تولید فایل نهایی PDF یا Word که توسط پشتیبانی قابل رفع نباشد، مبلغ پرداختی ظرف ۴۸ ساعت به حساب مبدا عودت داده می‌شود.',
    ],
  },
  faq: {
    title: 'سوالات متداول (FAQ)',
    paragraphs: [
      'آیا می‌توانم قرارداد را بعد از دانلود در نرم‌افزار Word ویرایش کنم؟ بله، تمام قراردادها علاوه بر PDF استاندارد و تصویر، با فرمت واقعی .docx سازگار با زبان فارسی و انگلیسی خروجی می‌دهند.',
      'چگونه از چاپ سیاه‌سفید استفاده کنم؟ در صفحه خروجی نهایی، گزینه «سیاه‌سفید» را انتخاب کرده و روی «چاپ با پرینتر» بزنید.',
      'آیا برای استفاده از محاسبه‌گر املاک یا تبدیل عدد به حروف باید ثبت‌نام کنم؟ خیر، تمام ابزارک‌ها بدون نیاز به ورود در صفحه اصلی فعال هستند.',
    ],
  },
  contact: {
    title: 'تماس با دسکو پلاس',
    paragraphs: [
      'پشتیبانی کاربران همه‌روزه از ساعت ۹ تا ۱۸ از طریق بخش ثبت تیکت در پنل پشتیبانی پاسخگوی شماست.',
      'وب‌سایت رسمی: deskoplus.ir · نشانی دفتر مرکزی: تهران، خیابان ولیعصر، مجتمع فناوری اسناد دیجیتال دسکو پلاس.',
    ],
  },
};

const LEGAL_CONTENT_EN: Record<
  Exclude<LegalModalType, null>,
  { title: string; paragraphs: string[] }
> = {
  terms: {
    title: 'Terms of Service — DeskoPlus',
    paragraphs: [
      '1. All financial calculators, utility tools, and live contract previews on DeskoPlus (deskoplus.ir) are freely accessible.',
      '2. Users remain solely responsible for verifying the accuracy of entered party names, identification numbers, amounts, and asset descriptions.',
      '3. Standard contract templates follow recognized commercial drafting conventions and do not replace tailored legal counsel in complex litigation.',
    ],
  },
  privacy: {
    title: 'Privacy & Data Protection Policy',
    paragraphs: [
      '1. Contract drafting, touch signatures, and financial calculations execute locally inside your browser for speed and privacy.',
      '2. Saved archive documents and user preferences are never shared with third parties.',
      '3. You can remove archived drafts or sign out of your browser session at any time.',
    ],
  },
  refund: {
    title: 'Refund & Quality Guarantee',
    paragraphs: [
      '1. Because full document previews are available prior to unlocking, please review your draft details before purchasing a single document or pass.',
      '2. If a technical defect prevents opening a downloaded PDF or Word (.docx) file and support cannot resolve it, a full refund is issued within 48 hours.',
    ],
  },
  faq: {
    title: 'Frequently Asked Questions',
    paragraphs: [
      'Can I edit contracts in Microsoft Word after downloading? Yes—DeskoPlus compiles genuine OpenXML .docx documents compatible with Microsoft Word and Google Docs.',
      'How do I print in monochrome/B&W? Select "B&W" in Step 3 before clicking "Print Directly".',
      'Do calculators require an account? No, all 6 calculators and invoice/receipt generators work immediately without sign-in.',
    ],
  },
  contact: {
    title: 'Contact DeskoPlus',
    paragraphs: [
      'Support agents respond daily from 9:00 AM to 6:00 PM via the in-app Support Drawer.',
      'Official Domain: deskoplus.ir · Digital Document Technology Hub, Tehran.',
    ],
  },
};

export const LegalModal: React.FC = () => {
  const { lang, activeLegalModal, setActiveLegalModal } = useSanadino();
  const isEn = lang === 'en';

  if (!activeLegalModal) return null;
  const content = (isEn ? LEGAL_CONTENT_EN : LEGAL_CONTENT_FA)[activeLegalModal];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={content.title}
    >
      <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-[#1E3A6E] shadow-2xl overflow-hidden">
        <div className="bg-[#0F1E3D] text-white px-5 py-4 flex items-center justify-between">
          <h3 className="text-base font-extrabold">{content.title}</h3>
          <button
            type="button"
            onClick={() => setActiveLegalModal(null)}
            aria-label={isEn ? 'Close' : 'بستن'}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-3 text-xs sm:text-sm leading-7 text-slate-700 dark:text-slate-200">
          {content.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      </div>
    </div>
  );
};
