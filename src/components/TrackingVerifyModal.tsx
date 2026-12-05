import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileSearch,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { TrackingRegistryRecord } from '../types/sanadino';

export const TrackingVerifyModal: React.FC = () => {
  const { lang, isTrackingVerifyOpen, setTrackingVerifyOpen, verifyTrackingCode } = useSanadino();
  const isEn = lang === 'en';
  const [codeInput, setCodeInput] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<TrackingRegistryRecord | null>(null);

  if (!isTrackingVerifyOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = codeInput.trim();
    if (!trimmed) return;
    setIsSearching(true);
    try {
      const found = await verifyTrackingCode(trimmed);
      setResult(found);
      setHasSearched(true);
    } finally {
      setIsSearching(false);
    }
  };

  const handleClose = () => {
    setTrackingVerifyOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Verify Document Tracking Code' : 'استعلام اصالت و کد رهگیری سند'}
    >
      <div
        className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
        onClick={handleClose}
      />

      <div className="relative z-10 w-full max-w-lg rounded-3xl liquid-glass border border-slate-200 dark:border-[#1E3A6E] shadow-2xl p-5 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-700/50 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                {isEn ? 'Document Tracking Verification' : 'استعلام اصالت و کد رهگیری سند'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isEn
                  ? 'Enter the tracking code printed on your DeskoPlus document (e.g. DSK-1405-4812).'
                  : 'کد رهگیری درج‌شده در بالای سند یا رسید را وارد کنید (مثال: DSK-1405-4812).'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={isEn ? 'Close modal' : 'بستن پنجره'}
            className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSearch} className="space-y-2">
          <label
            htmlFor="tracking-verify-input"
            className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200"
          >
            <FileSearch className="w-3.5 h-3.5 text-[#0F1E3D] dark:text-blue-300 shrink-0" />
            <span>{isEn ? 'Document Tracking Code' : 'کد رهگیری سند'}</span>
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="tracking-verify-input"
              type="text"
              dir="ltr"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="DSK-1405-XXXX"
              className="flex-1 min-w-0 min-h-[46px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-sm text-left font-bold text-slate-900 dark:text-white tabular-nums uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-[#0F1E3D]"
            />

            <button
              type="submit"
              disabled={isSearching || !codeInput.trim()}
              className="btn-navy-tactile min-h-[46px] px-5 py-2.5 rounded-xl text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shrink-0"
            >
              <Search className="w-4 h-4" />
              <span>
                {isSearching
                  ? isEn
                    ? 'Checking...'
                    : 'در حال بررسی...'
                  : isEn
                    ? 'Verify Code'
                    : 'بررسی کد رهگیری'}
              </span>
            </button>
          </div>
        </form>

        {hasSearched && result && (
          <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/80 dark:bg-emerald-950/25 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200 font-extrabold text-sm">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>
                {isEn
                  ? 'Valid DeskoPlus Document Found'
                  : 'سند معتبر در سوابق دستگاه تایید شد'}
              </span>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
              <div className="rounded-xl bg-white/85 dark:bg-[#0D1322]/85 p-2.5 border border-emerald-200/70 dark:border-emerald-900/50">
                <dt className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isEn ? 'Tracking ID' : 'کد رهگیری'}
                </dt>
                <dd dir="ltr" className="font-extrabold text-slate-900 dark:text-white tabular-nums mt-0.5 text-start">
                  {result.trackingCode}
                </dd>
              </div>
              <div className="rounded-xl bg-white/85 dark:bg-[#0D1322]/85 p-2.5 border border-emerald-200/70 dark:border-emerald-900/50">
                <dt className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isEn ? 'Document Date' : 'تاریخ تنظیم سند'}
                </dt>
                <dd className="font-extrabold text-slate-900 dark:text-white tabular-nums mt-0.5">
                  {result.dateDisplay}
                </dd>
              </div>
              <div className="sm:col-span-2 rounded-xl bg-white/85 dark:bg-[#0D1322]/85 p-2.5 border border-emerald-200/70 dark:border-emerald-900/50">
                <dt className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isEn ? 'Document Title' : 'عنوان سند'}
                </dt>
                <dd className="font-bold text-slate-900 dark:text-white mt-0.5">{result.title}</dd>
              </div>
              {(result.party1Summary || result.party2Summary) && (
                <div className="sm:col-span-2 rounded-xl bg-white/85 dark:bg-[#0D1322]/85 p-2.5 border border-emerald-200/70 dark:border-emerald-900/50 flex flex-wrap gap-4">
                  {result.party1Summary && (
                    <div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isEn ? 'Party 1: ' : 'طرف اول: '}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {result.party1Summary}
                      </span>
                    </div>
                  )}
                  {result.party2Summary && (
                    <div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isEn ? 'Party 2: ' : 'طرف دوم: '}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {result.party2Summary}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </dl>
          </div>
        )}

        {hasSearched && !result && (
          <div className="rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/85 dark:bg-amber-950/25 p-4 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">
                {isEn
                  ? 'No local record matched this tracking code.'
                  : 'سندی با این کد رهگیری در حافظه این مرورگر یافت نشد.'}
              </p>
              <p className="text-[11px] opacity-90 mt-0.5">
                {isEn
                  ? 'Note: Documents are stored privately inside the browser where they were created or saved.'
                  : 'نکته: اطلاعات اسناد به صورت محرمانه در حافظه مرورگر همان دستگاهی که سند در آن صادر شده نگهداری می‌شود.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
