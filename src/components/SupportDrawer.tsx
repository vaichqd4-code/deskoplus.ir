import React, { useState } from 'react';
import {
  HeadphonesIcon,
  MessageSquare,
  PhoneCall,
  Search,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';

const SUPPORT_FAQS_FA = [
  {
    q: 'آیا قراردادهای دسکو پلاس بدون مراجعه به دفترخانه معتبرند؟',
    a: 'مطابق ماده ۱۰ قانون مدنی، قراردادهای عادی با امضای طرفین و شهود دارای اعتبار قانونی هستند. اسناد انتقال مالکیت رسمی املاک پس از مبایعه‌نامه در دفترخانه ثبت می‌شوند.',
  },
  {
    q: 'چگونه لوگوی کسب‌وکار خود را روی فاکتور و قرارداد قرار دهم؟',
    a: 'در مرحله اول قراردادساز (بخش «لوگوی کسب‌وکار») تصویر خود را انتخاب کنید تا بلافاصله در سربرگ سند و فایل PDF/Word قرار گیرد.',
  },
  {
    q: 'امضای آنلاین طرف دوم چگونه کار می‌کند؟',
    a: 'در مرحله دوم روی «ارسال لینک امضای آنلاین به طرف دوم» بزنید و لینک ساخته‌شده را برای طرف قرارداد بفرستید؛ امضای او پس از ثبت در سند شما همگام‌سازی می‌شود.',
  },
  {
    q: 'تفاوت خروجی گالری، PDF و Word چیست؟',
    a: 'خروجی گالری برای ارسال سریع در پیام‌رسان‌ها، خروجی PDF برای چاپ استاندارد A4/A3، و خروجی Word (.docx) برای ویرایش تکمیلی در مایکروسافت ورد است.',
  },
];

const SUPPORT_FAQS_EN = [
  {
    q: 'Are DeskoPlus agreements legally valid without visiting a notary office?',
    a: 'Private agreements duly signed by both parties carry civil binding validity. Formal real-estate title deeds are finalized at a public notary following the initial sale contract.',
  },
  {
    q: 'How do I add my business logo to contracts and invoices?',
    a: 'In Step 1 of the Contract Studio (or inside Receipt/Invoice utilities), upload your logo image and it renders immediately on letterheads and PDF/Word exports.',
  },
  {
    q: 'How does remote Party 2 online signing work?',
    a: 'In Step 2, click "Send Remote Signing Link" and share the generated URL. When Party 2 signs and submits, their signature syncs back seamlessly.',
  },
  {
    q: 'What is the difference between PNG Gallery, PDF, and Word (.docx) exports?',
    a: 'PNG Gallery is ideal for quick mobile sharing, PDF preserves exact A4/A3/A5/Letter print formatting, and Word (.docx) generates a valid editable OpenXML file.',
  },
];

export const SupportDrawer: React.FC = () => {
  const { lang, settings, isSupportOpen, setSupportOpen, navigateTo, showToast } = useSanadino();
  const isEn = lang === 'en';
  const [searchQuery, setSearchQuery] = useState('');
  const [ticketTitle, setTicketTitle] = useState('');
  const [ticketPhone, setTicketPhone] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  if (!isSupportOpen) return null;

  const faqs = isEn ? SUPPORT_FAQS_EN : SUPPORT_FAQS_FA;
  const filteredFaqs = faqs.filter(
    (item) =>
      searchQuery.trim() === '' ||
      item.q.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
      item.a.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketTitle.trim() || !ticketMessage.trim()) {
      showToast(
        isEn
          ? 'Please enter a subject and message for your support ticket.'
          : 'لطفاً عنوان و متن پیام پشتیبانی را وارد کنید.'
      );
      return;
    }
    const code = `TKT-${Math.floor(1000 + Math.random() * 8999)}`;
    setSubmittedCode(code);
    setTicketTitle('');
    setTicketMessage('');
    showToast(
      isEn ? `Ticket submitted with ID ${code}.` : `تیکت شما با کد ${code} ثبت شد.`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'DeskoPlus Support Center' : 'پنل پشتیبانی دسکو پلاس'}
    >
      <div className="fixed inset-0" onClick={() => setSupportOpen(false)} />

      <aside className="relative z-10 w-full max-w-md h-full bg-white dark:bg-[#131B2E] border-s border-slate-200 dark:border-[#1E3A6E] shadow-2xl flex flex-col">
        <div className="bg-[#0F1E3D] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <HeadphonesIcon className="w-5 h-5 text-blue-300" />
            <div>
              <h3 className="text-base font-extrabold">
                {isEn ? 'Help & Support Center' : 'مرکز پشتیبانی و راهنما'}
              </h3>
              <p className="text-[11px] text-blue-200">
                {isEn
                  ? 'Managed by Younes Hayati · Phone, Telegram & ticket desk'
                  : 'مدیریت و پشتیبانی: یونس حیاتی · تماس، تلگرام و تیکت'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSupportOpen(false)}
            aria-label={isEn ? 'Close support' : 'بستن پشتیبانی'}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {/* Direct Admin-Configurable Contact Channels */}
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={`tel:${(settings.supportPhone || '09193872172').replace(/[^\d+]/g, '')}`}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] p-3 flex flex-col gap-1 hover:border-[#0F1E3D] transition-colors"
            >
              <span className="flex items-center gap-1.5 text-[11px] font-bold text-[#0F1E3D] dark:text-blue-300">
                <PhoneCall className="w-3.5 h-3.5" />
                <span>{isEn ? 'Call Support' : 'تماس تلفنی'}</span>
              </span>
              <span dir="ltr" className="text-xs font-extrabold text-slate-900 dark:text-white tabular-nums">
                {settings.supportPhone || '09193872172'}
              </span>
            </a>

            <a
              href={
                settings.supportTelegram?.startsWith('http')
                  ? settings.supportTelegram
                  : `https://t.me/${(settings.supportTelegram || '@youneshayati').replace(/^@/, '')}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-sky-200 dark:border-sky-900/60 bg-sky-50/60 dark:bg-sky-950/30 p-3 flex flex-col gap-1 hover:border-sky-500 transition-colors"
            >
              <span className="flex items-center gap-1.5 text-[11px] font-bold text-sky-700 dark:text-sky-300">
                <Send className="w-3.5 h-3.5" />
                <span>{isEn ? 'Telegram Desk' : 'پشتیبانی تلگرام'}</span>
              </span>
              <span dir="ltr" className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                {(settings.supportTelegram || 'https://t.me/youneshayati').startsWith('http')
                  ? `@${(settings.supportTelegram || 'https://t.me/youneshayati').split('/').filter(Boolean).pop()}`
                  : settings.supportTelegram || '@youneshayati'}
              </span>
            </a>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-100">
                {isEn ? 'Search Frequently Asked Questions' : 'جستجو در سوالات متداول'}
              </label>
              <button
                type="button"
                onClick={() => {
                  setSupportOpen(false);
                  navigateTo({ name: 'legal', legalType: 'faq' });
                }}
                className="text-[11px] font-semibold text-[#0F1E3D] dark:text-blue-300 hover:underline cursor-pointer"
              >
                {isEn ? 'Full FAQ Page' : 'صفحه کامل سوالات'}
              </button>
            </div>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isEn
                    ? 'e.g., Print, Word, Remote sign...'
                    : 'مثلاً: چاپ، Word، امضای آنلاین...'
                }
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] ps-9 pe-3 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D]"
              />
              <Search className="w-4 h-4 text-slate-400 absolute start-3 top-3" />
            </div>

            <div className="space-y-2">
              {filteredFaqs.map((faq, idx) => (
                <details
                  key={idx}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D1322] p-3 text-xs"
                >
                  <summary className="font-bold text-[#0F1E3D] dark:text-blue-200 cursor-pointer">
                    {faq.q}
                  </summary>
                  <p className="mt-2 text-slate-600 dark:text-slate-300 leading-relaxed">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleSubmitTicket}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50/50 dark:bg-[#0D1322]"
          >
            <h4 className="text-xs font-extrabold text-[#0F1E3D] dark:text-white flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4" />
              <span>{isEn ? 'Send a Direct Support Ticket' : 'ارسال تیکت مستقیم به پشتیبانی'}</span>
            </h4>

            {submittedCode && (
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 p-2.5 text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
                {isEn
                  ? `Ticket logged with tracking code ${submittedCode}. Our team will reply shortly.`
                  : `پیام شما با کد پیگیری ${submittedCode} ثبت شد و به زودی بررسی می‌شود.`}
              </div>
            )}

            <input
              type="text"
              value={ticketTitle}
              onChange={(e) => setTicketTitle(e.target.value)}
              placeholder={isEn ? 'Subject' : 'موضوع پیام'}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={ticketPhone}
              onChange={(e) => setTicketPhone(e.target.value)}
              placeholder={isEn ? 'Phone or Email (Optional)' : 'شماره تماس یا ایمیل (اختیاری)'}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
            <textarea
              rows={3}
              value={ticketMessage}
              onChange={(e) => setTicketMessage(e.target.value)}
              placeholder={isEn ? 'Describe your question...' : 'توضیحات خود را بنویسید...'}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="btn-navy-tactile w-full text-white text-xs font-bold py-2.5 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isEn ? 'Submit Support Ticket' : 'ثبت و ارسال تیکت'}</span>
            </button>
          </form>

          <div className="rounded-2xl border border-dashed border-[#274685]/50 dark:border-blue-500/40 p-4 space-y-1.5 bg-[#0F1E3D]/5 dark:bg-[#0F1E3D]/30">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0F1E3D] dark:text-blue-200">
              <Sparkles className="w-4 h-4" />
              <span>
                {isEn
                  ? 'DeskoPlus Legal Help Desk'
                  : 'پشتیبانی تخصصی تنظیم قرارداد دسکو پلاس'}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              {isEn
                ? 'Managed by Younes Hayati. Reach us directly at 09193872172, @youneshayati on Telegram, or submit a ticket above.'
                : 'مدیر و پشتیبانی دسکو پلاس: یونس حیاتی · برای راهنمایی درباره بندهای قرارداد، پرینت و خروجی Word می‌توانید از طریق شماره ۰۹۱۹۳۸۷۲۱۷۲، تلگرام @youneshayati یا تیکت بالا در ارتباط باشید.'}
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
};
