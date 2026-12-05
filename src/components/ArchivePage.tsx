import React, { useState } from 'react';
import {
  Archive,
  ArrowLeft,
  ArrowRight,
  Clock,
  FolderOpen,
  Pin,
  PinOff,
  Trash2,
} from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { toPersianDigits } from '../utils/numberToPersianWords';

export const ArchivePage: React.FC = () => {
  const {
    lang,
    user,
    navigateTo,
    toggleDocumentPermanent,
    deleteSavedDocument,
    clearAllUserArchives,
    loadArchivedDocument,
  } = useSanadino();

  const isEn = lang === 'en';
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const docs = user?.savedDocs ?? [];
  const BackIcon = isEn ? ArrowLeft : ArrowRight;

  const getDaysRemaining = (expiresAtIso?: string) => {
    if (!expiresAtIso) return 7;
    const diff = new Date(expiresAtIso).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / (24 * 60 * 60 * 1000)));
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigateTo({ name: 'home' })}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F1E3D] dark:text-blue-300 hover:underline cursor-pointer"
        >
          <BackIcon className="w-4 h-4" />
          <span>{isEn ? 'Back to Home' : 'بازگشت به صفحه اصلی'}</span>
        </button>

        {docs.length > 0 && (
          <div className="flex items-center gap-2">
            {confirmClearAll ? (
              <div className="flex items-center gap-2 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-3 py-1.5 rounded-xl">
                <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300">
                  {isEn ? 'Clear all saved docs?' : 'تمام اسناد حذف شوند؟'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    clearAllUserArchives();
                    setConfirmClearAll(false);
                  }}
                  className="text-[11px] font-extrabold text-white bg-rose-600 px-2.5 py-1 rounded-lg cursor-pointer"
                >
                  {isEn ? 'Confirm' : 'بله، حذف'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 px-2 py-1 cursor-pointer"
                >
                  {isEn ? 'Cancel' : 'انصراف'}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isEn ? 'Clear Archive' : 'پاکسازی بایگانی'}</span>
              </button>
            )}
          </div>
        )}
      </div>

      <div className="rounded-3xl liquid-glass-card border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#0F1E3D] text-white flex items-center justify-center shrink-0">
              <Archive className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                {isEn ? 'My Saved Document Archive' : 'بایگانی اسناد ذخیره‌شده من'}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isEn
                  ? 'Drafts are automatically retained for 7 days. Pin any contract to store it permanently.'
                  : 'اسناد تنظیم‌شده به‌صورت خودکار تا ۷ روز نگهداری می‌شوند. با «نگه‌داری دائمی» اسناد مهم را همیشگی کنید.'}
              </p>
            </div>
          </div>

          <span className="text-xs font-extrabold text-[#0F1E3D] dark:text-blue-300 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl self-start sm:self-center tabular-nums">
            {isEn ? `${docs.length} Documents` : `${toPersianDigits(docs.length)} سند در بایگانی`}
          </span>
        </div>

        <div className="rounded-2xl bg-emerald-50/75 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/60 px-4 py-2.5 text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
          <span>🛡️</span>
          <span>
            {isEn
              ? 'Stored securely & instantaneously on your browser memory (IndexedDB) — zero server storage consumed.'
              : 'ذخیره‌سازی امن و آنی روی حافظه مرورگر شما (بدون اشغال فضای سرور)'}
          </span>
        </div>

        {docs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 sm:p-12 text-center space-y-4">
            <FolderOpen className="w-10 h-10 text-slate-400 mx-auto" />
            <div className="space-y-1">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                {isEn ? 'Your archive is currently empty' : 'بایگانی اسناد شما در حال حاضر خالی است'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                {isEn
                  ? 'Any contract you save from Step 3 of the Contract Studio appears here with full signatures, custom stamps, and clauses ready to reopen.'
                  : 'هر قراردادی که در مرحله سوم استودیو ذخیره کنید، همراه با بندهای ویرایش‌شده، مهرها و امضاها برای ویرایش مجدد در اینجا قرار می‌گیرد.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo({ name: 'home' }, 'studio')}
              className="btn-navy-tactile text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl cursor-pointer"
            >
              {isEn ? 'Draft a Contract Now' : 'شروع تنظیم قرارداد جدید'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {docs.map((doc) => {
              const daysLeft = getDaysRemaining(doc.expiresAtIso);
              return (
                <div
                  key={doc.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-4 flex flex-col justify-between gap-4 shadow-xs"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {doc.title}
                        </h3>
                        <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                          {doc.trackingCode} · {doc.createdAt}
                        </p>
                      </div>

                      {doc.isPermanent ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold shrink-0">
                          <Pin className="w-3 h-3" />
                          <span>{isEn ? 'Pinned Forever' : 'ثبت دائمی شده'}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 text-[11px] font-bold shrink-0 tabular-nums">
                          <Clock className="w-3 h-3" />
                          <span>
                            {isEn
                              ? `${daysLeft} days left`
                              : `باقی‌مانده: ${toPersianDigits(daysLeft)} روز`}
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap gap-2">
                      <span>
                        {isEn
                          ? `${doc.clauses?.length ?? 0} clauses`
                          : `${toPersianDigits(doc.clauses?.length ?? 0)} بند قرارداد`}
                      </span>
                      {(doc.party1Sig || doc.party2Sig) && (
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                          · {isEn ? 'Includes touch signatures' : 'دارای امضای دیجیتال'}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => loadArchivedDocument(doc)}
                      className="btn-navy-tactile text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Open & Edit' : 'باز کردن و ویرایش'}</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleDocumentPermanent(doc.id)}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                          doc.isPermanent
                            ? 'border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D]'
                        }`}
                      >
                        {doc.isPermanent ? (
                          <PinOff className="w-3.5 h-3.5" />
                        ) : (
                          <Pin className="w-3.5 h-3.5" />
                        )}
                        <span>{isEn ? (doc.isPermanent ? 'Unpin' : 'Pin Forever') : 'نگه‌داری دائمی'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteSavedDocument(doc.id)}
                        aria-label={isEn ? 'Delete saved document' : 'حذف سند از بایگانی'}
                        className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-600 hover:border-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
