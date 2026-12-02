import React from 'react';
import { ArrowLeft, ArrowRight, BookOpen, X } from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { localizeBlogPost } from '../data/translations';

export const BlogReaderModal: React.FC = () => {
  const { lang, activeBlogPost, setActiveBlogPost } = useSanadino();
  const isEn = lang === 'en';

  if (!activeBlogPost) return null;
  const post = localizeBlogPost(activeBlogPost, lang);
  const StudioArrow = isEn ? ArrowRight : ArrowLeft;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/65 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={post.title}
    >
      <article className="relative w-full max-w-3xl rounded-3xl bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-[#1E3A6E] shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
        <div className="bg-[#0F1E3D] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-blue-200">
            <BookOpen className="w-4 h-4" />
            <span>{post.category}</span>
            <span aria-hidden="true">·</span>
            <span>{post.readTime}</span>
            <span aria-hidden="true">·</span>
            <span>{post.date}</span>
          </div>

          <button
            type="button"
            onClick={() => setActiveBlogPost(null)}
            aria-label={isEn ? 'Close article' : 'بستن مقاله'}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-8 overflow-y-auto space-y-5">
          {post.coverImage && (
            <img
              src={post.coverImage}
              alt={post.title}
              referrerPolicy="no-referrer"
              className="w-full h-56 sm:h-64 object-cover rounded-2xl border border-slate-200 dark:border-slate-800"
            />
          )}

          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
            {post.title}
          </h2>

          <p className="text-sm font-semibold text-[#0F1E3D] dark:text-blue-200 bg-slate-50 dark:bg-[#0D1322] p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
            {post.excerpt}
          </p>

          <div className="space-y-4 text-sm sm:text-[15px] leading-8 text-slate-700 dark:text-slate-200">
            {post.contentParagraphs.map((para, i) => (
              <p key={i} className="text-justify">
                {para}
              </p>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <a
              href="#studio"
              onClick={() => setActiveBlogPost(null)}
              className="btn-navy-tactile text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl flex items-center gap-2"
            >
              <span>{isEn ? 'Open Related Contract Studio' : 'تنظیم قرارداد مرتبط در استودیو'}</span>
              <StudioArrow className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={() => setActiveBlogPost(null)}
              className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0F1E3D] px-3 py-2 cursor-pointer"
            >
              {isEn ? 'Back to Home' : 'بازگشت به صفحه اصلی'}
            </button>
          </div>
        </div>
      </article>
    </div>
  );
};
