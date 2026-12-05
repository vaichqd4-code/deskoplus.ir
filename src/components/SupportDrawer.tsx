import React, { useState } from 'react';
import { HeadphonesIcon, MessageSquare, PhoneCall, Send, X } from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';

export const SupportDrawer: React.FC = () => {
  const { lang, settings, isSupportOpen, setSupportOpen, showToast } = useSanadino();
  const isEn = lang === 'en';
  const [ticketTitle, setTicketTitle] = useState('');
  const [ticketPhone, setTicketPhone] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  if (!isSupportOpen) return null;

  const phoneClean = (settings.supportPhone || '09193872172').replace(/[^\d+]/g, '');
  const phoneDisplay = settings.supportPhone || '09193872172';
  const telegramHref = settings.supportTelegram?.startsWith('http')
    ? settings.supportTelegram
    : `https://t.me/${(settings.supportTelegram || '@youneshayati').replace(/^@/, '')}`;
  const telegramLabel = (settings.supportTelegram || 'https://t.me/youneshayati').startsWith('http')
    ? `@${(settings.supportTelegram || 'https://t.me/youneshayati').split('/').filter(Boolean).pop()}`
    : settings.supportTelegram || '@youneshayati';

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
                {isEn ? 'Direct Support Desk' : 'پشتیبانی مستقیم دسکو پلاس'}
              </h3>
              <p className="text-[11px] text-blue-200">
                {isEn
                  ? 'Younes Hayati · Call, Telegram or Quick Ticket'
                  : 'مدیریت و پشتیبانی: یونس حیاتی · تماس، تلگرام و تیکت سریع'}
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

        {/* Strictly 3 Clean Blocks: (1) Direct Call, (2) Direct Telegram, (3) Quick Ticket Form */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* Block 1: Direct Call */}
          <a
            href={`tel:${phoneClean}`}
            className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] p-4 flex items-center justify-between gap-3 hover:border-[#0F1E3D] transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0F1E3D] text-white flex items-center justify-center shrink-0">
                <PhoneCall className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                  {isEn ? 'Direct Phone Support' : 'تماس تلفنی مستقیم (یونس حیاتی)'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isEn ? 'Saturday – Thursday · 9:00 to 20:00' : 'شنبه تا پنج‌شنبه · پاسخگویی مستقیم'}
                </p>
              </div>
            </div>
            <span dir="ltr" className="text-sm font-extrabold text-[#0F1E3D] dark:text-blue-200 tabular-nums">
              {phoneDisplay}
            </span>
          </a>

          {/* Block 2: Direct Telegram */}
          <a
            href={telegramHref}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-2xl border border-sky-200 dark:border-sky-900/60 bg-sky-50/70 dark:bg-sky-950/30 p-4 flex items-center justify-between gap-3 hover:border-sky-500 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
                <Send className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                  {isEn ? 'Direct Telegram Desk' : 'پیام مستقیم در تلگرام'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isEn ? 'Fast guidance & receipt verification' : 'ارسال فیش و پشتیبانی سریع اسناد'}
                </p>
              </div>
            </div>
            <span dir="ltr" className="text-sm font-extrabold text-sky-700 dark:text-sky-300">
              {telegramLabel}
            </span>
          </a>

          {/* Block 3: Quick Ticket Form */}
          <form
            onSubmit={handleSubmitTicket}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50/50 dark:bg-[#0D1322]"
          >
            <h4 className="text-xs font-extrabold text-[#0F1E3D] dark:text-white flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4" />
              <span>{isEn ? 'Send Quick Ticket' : 'ارسال تیکت سریع پشتیبانی'}</span>
            </h4>

            {submittedCode && (
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 p-2.5 text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
                {isEn
                  ? `Ticket logged with tracking code ${submittedCode}.`
                  : `پیام شما با کد پیگیری ${submittedCode} ثبت شد و به زودی بررسی می‌شود.`}
              </div>
            )}

            <input
              type="text"
              value={ticketTitle}
              onChange={(e) => setTicketTitle(e.target.value)}
              placeholder={isEn ? 'Subject' : 'موضوع پیام'}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D]"
            />
            <input
              type="text"
              dir="auto"
              value={ticketPhone}
              onChange={(e) => setTicketPhone(e.target.value)}
              placeholder={isEn ? 'Phone or Email (Optional)' : 'شماره تماس یا ایمیل (اختیاری)'}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3.5 py-2.5 text-xs tabular-nums text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D]"
            />
            <textarea
              rows={4}
              value={ticketMessage}
              onChange={(e) => setTicketMessage(e.target.value)}
              placeholder={isEn ? 'Describe your question...' : 'توضیحات خود را بنویسید...'}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D]"
            />
            <button
              type="submit"
              className="btn-navy-tactile w-full text-white text-xs font-bold py-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isEn ? 'Submit Support Ticket' : 'ثبت و ارسال تیکت'}</span>
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
};
