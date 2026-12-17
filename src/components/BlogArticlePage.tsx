import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  Calendar,
  CheckCircle2,
  Clock,
  FileSignature,
  FileSpreadsheet,
  FileUser,
  Lightbulb,
  PenTool,
  Scale,
  Share2,
} from 'lucide-react';
import { localizeBlogPost } from '../data/translations';
import { useSanadino } from '../context/SanadinoContext';
import { formatLocaleDigits } from '../utils/numberToPersianWords';
import { BlogTopicSvg } from './BlogTopicSvg';

interface BlogArticlePageProps {
  slug: string;
}

export const BlogArticlePage: React.FC<BlogArticlePageProps> = ({ slug }) => {
  const { lang, blogPosts, navigateTo, openTemplateInStudio, copyDeepLink } = useSanadino();
  const isEn = lang === 'en';
  const [readProgress, setReadProgress] = useState(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [failedRelated, setFailedRelated] = useState<Record<string, boolean>>({});

  const rawPost = blogPosts.find((p) => p.id === slug) ?? blogPosts[0];
  const post = rawPost ? localizeBlogPost(rawPost, lang) : null;
  const relatedPosts = blogPosts
    .filter((p) => p.id !== rawPost?.id)
    .slice(0, 3)
    .map((p) => localizeBlogPost(p, lang));

  useEffect(() => {
    setHeroImgFailed(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [slug, post?.coverImage]);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      setReadProgress(Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100))));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [slug]);

  if (!post) {
    return (
      <section className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-sm font-bold text-slate-700 dark:text-slate-200">
          {isEn ? 'Article not found.' : 'مقاله مورد نظر یافت نشد.'}
        </h1>
        <button
          type="button"
          onClick={() => navigateTo({ name: 'home' }, 'blog')}
          className="btn-navy-tactile text-white px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
        >
          {isEn ? 'Back to Articles' : 'بازگشت به مقالات'}
        </button>
      </section>
    );
  }

  const handleShare = () => {
    void copyDeepLink('article', post.id);
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(`section-${sectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const BackIcon = isEn ? ArrowLeft : ArrowRight;
  const ForwardArrow = isEn ? ArrowRight : ArrowLeft;
  const hasSections = Array.isArray(post.sections) && post.sections.length > 0;

  return (
    <div className="min-h-[80vh] pb-16">
      {/* Sticky Reading Progress & Editorial Bar */}
      <div className="sticky top-[56px] sm:top-[64px] z-30 bg-white/92 dark:bg-[#0B0F19]/92 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
        <div
          className="h-[3px] bg-gradient-to-r from-[#0F1E3D] via-blue-600 to-violet-600 transition-all duration-150"
          style={{ width: `${readProgress}%` }}
        />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigateTo({ name: 'home' }, 'blog')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F1E3D] dark:text-blue-300 hover:underline cursor-pointer"
          >
            <BackIcon className="w-4 h-4" />
            <span>{isEn ? 'Back to Home' : 'بازگشت به صفحه اصلی'}</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline text-[11px] text-slate-500 tabular-nums">
              {readProgress}%
            </span>
            <button
              type="button"
              onClick={handleShare}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] flex items-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{isEn ? 'Share' : 'اشتراک‌گذاری'}</span>
            </button>
          </div>
        </div>
      </div>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1 font-bold text-[#0F1E3D] dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 px-2.5 py-1 rounded-lg">
              <BookOpen className="w-3.5 h-3.5" />
              <span>{post.category}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{post.readTime}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>{post.date}</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
            {post.title}
          </h1>

          <p className="text-sm sm:text-base font-semibold text-[#0F1E3D] dark:text-blue-200 bg-white dark:bg-[#131B2E] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 leading-relaxed">
            {post.excerpt}
          </p>
        </header>

        {/* Instant 0ms Editorial Vector Cover or Custom Uploaded Photo */}
        <div className="relative aspect-[16/10] max-h-[440px] w-full rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-lg bg-slate-100 dark:bg-slate-800/80">
          {post.coverImage && !heroImgFailed ? (
            <img
              src={post.coverImage}
              alt=""
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <BlogTopicSvg
              topic={post.svgTopic}
              postId={post.id}
              variant={post.svgVariant}
              size="hero"
            />
          )}
        </div>

        {/* Main Article Body */}
        <div className="rounded-3xl bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-800 p-5 sm:p-8 space-y-7 text-sm sm:text-base leading-8 text-slate-700 dark:text-slate-200">
          {hasSections && post.sections!.length >= 2 && (
            <nav
              aria-label={isEn ? 'Table of Contents' : 'فهرست مطالب این راهنما'}
              className="rounded-2xl bg-slate-50/90 dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 p-4 space-y-2"
            >
              <p className="text-xs font-extrabold text-[#0F1E3D] dark:text-blue-200">
                {isEn ? 'In This Comprehensive Guide' : 'فهرست سرفصل‌های این راهنمای جامع'}
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                {post.sections!.map((sec, idx) => (
                  <li key={sec.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(sec.id)}
                      className="text-start text-slate-700 dark:text-slate-300 hover:text-[#0F1E3D] dark:hover:text-sky-300 font-semibold flex items-start gap-1.5 cursor-pointer"
                    >
                      <span className="text-[#0F1E3D] dark:text-sky-400 font-bold tabular-nums">
                        {formatLocaleDigits(idx + 1, lang)}.
                      </span>
                      <span>{sec.heading}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {hasSections ? (
            <div className="space-y-8">
              {post.sections!.map((sec, idx) => (
                <section
                  key={sec.id}
                  id={`section-${sec.id}`}
                  className="scroll-mt-32 space-y-4"
                >
                  <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-baseline gap-2">
                    <span className="text-[#0F1E3D] dark:text-sky-400 tabular-nums text-base sm:text-lg">
                      {formatLocaleDigits(idx + 1, lang)}.
                    </span>
                    <span>{sec.heading}</span>
                  </h2>

                  <div className="space-y-3.5">
                    {sec.paragraphs.map((p, pIdx) => (
                      <p key={pIdx} className="text-justify">
                        {p}
                      </p>
                    ))}
                  </div>

                  {sec.callout && (
                    <div
                      className={`rounded-2xl p-4 sm:p-5 border text-xs sm:text-sm leading-7 space-y-1.5 ${
                        sec.callout.tone === 'warning'
                          ? 'bg-amber-50/85 dark:bg-amber-950/25 border-amber-300/80 dark:border-amber-700/50 text-amber-950 dark:text-amber-100'
                          : sec.callout.tone === 'law'
                            ? 'bg-indigo-50/80 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-800/50 text-indigo-950 dark:text-indigo-100'
                            : 'bg-emerald-50/80 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-800/50 text-emerald-950 dark:text-emerald-100'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-extrabold">
                        {sec.callout.tone === 'warning' ? (
                          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                        ) : sec.callout.tone === 'law' ? (
                          <Scale className="w-4 h-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                        ) : (
                          <Lightbulb className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        )}
                        <span>{sec.callout.title}</span>
                      </div>
                      <p>{sec.callout.body}</p>
                    </div>
                  )}

                  {sec.table && (
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-50/50 dark:bg-[#0D1322]">
                      {sec.table.caption && (
                        <div className="px-4 py-2.5 bg-slate-100/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-xs font-extrabold text-[#0F1E3D] dark:text-blue-200">
                          {sec.table.caption}
                        </div>
                      )}
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs sm:text-[13px] text-start border-collapse">
                          <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-[#131A29]">
                              {sec.table.headers.map((h, hi) => (
                                <th
                                  key={hi}
                                  className="py-2.5 px-3.5 text-start font-extrabold text-slate-900 dark:text-white whitespace-nowrap"
                                >
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                            {sec.table.rows.map((row, ri) => (
                              <tr
                                key={ri}
                                className="odd:bg-white/40 dark:odd:bg-[#131A29]/40"
                              >
                                {row.map((cell, ci) => (
                                  <td
                                    key={ci}
                                    className={`py-2.5 px-3.5 ${
                                      ci === 0
                                        ? 'font-bold text-slate-900 dark:text-white'
                                        : 'text-slate-600 dark:text-slate-300'
                                    }`}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {sec.checklist && sec.checklist.length > 0 && (
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-[#0D1322] p-4 space-y-2">
                      <p className="text-xs font-extrabold text-[#0F1E3D] dark:text-blue-200">
                        {isEn ? 'Actionable Legal Checklist' : 'چک‌لیست اجرایی پیش از امضا'}
                      </p>
                      <ul className="space-y-2 text-xs sm:text-sm">
                        {sec.checklist.map((item, ci) => (
                          <li key={ci} className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              ))}
            </div>
          ) : (
            <div className="space-y-5">
              {post.contentParagraphs.map((para, i) => (
                <p key={i} className="text-justify">
                  {para}
                </p>
              ))}
            </div>
          )}

          {/* Auto-Linked CTA Box (Tool + Template Studio + Resume & Freelance Tools) */}
          <div className="pt-6 mt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {isEn
                    ? 'Apply This Guide Directly on DeskoPlus'
                    : 'اقدام عملی و فوری در ابزارک و استودیوی دسکو پلاس'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isEn
                    ? 'Launch the paired calculator or draft this exact contract with editable Word & PDF exports.'
                    : 'محاسبه فوری ارقام یا تنظیم قرارداد استاندارد با خروجی Word لایه‌باز، PDF و امضای آنلاین.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {post.id === 'ats-resume-writing-guide-1405' && (
                  <button
                    type="button"
                    onClick={() => navigateTo({ name: 'resume_builder' })}
                    className="btn-navy-tactile min-h-[42px] text-white text-xs sm:text-sm font-bold px-5 py-3 rounded-xl flex items-center gap-2 cursor-pointer"
                  >
                    <FileUser className="w-4 h-4" />
                    <span>{isEn ? 'Open Pro Resume Builder' : 'ساخت فوری رزومه در رزومه‌ساز'}</span>
                    <ForwardArrow className="w-4 h-4" />
                  </button>
                )}

                {post.linkedTool && (
                  <button
                    type="button"
                    onClick={() => navigateTo({ name: 'tool', toolId: post.linkedTool! })}
                    className="min-h-[42px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-[#0D1322] text-xs font-bold text-[#0F1E3D] dark:text-blue-200 hover:border-[#0F1E3D] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Calculator className="w-4 h-4" />
                    <span>{isEn ? 'Open Related Calculator' : 'ورود به ابزارک مرتبط'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    post.linkedTemplate
                      ? openTemplateInStudio(post.linkedTemplate)
                      : navigateTo({ name: 'home' }, 'studio')
                  }
                  className={`${
                    post.id === 'ats-resume-writing-guide-1405'
                      ? 'min-h-[42px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-[#0D1322] text-xs font-bold text-[#0F1E3D] dark:text-blue-200 hover:border-[#0F1E3D]'
                      : 'btn-navy-tactile min-h-[42px] text-white text-xs sm:text-sm font-bold px-5 py-3 rounded-xl'
                  } flex items-center gap-2 cursor-pointer`}
                >
                  <FileSignature className="w-4 h-4" />
                  <span>{isEn ? 'Draft Contract in Studio' : 'تنظیم قرارداد مرتبط در استودیو'}</span>
                  <ForwardArrow className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 px-4 py-3 text-xs">
              <span className="font-bold text-slate-700 dark:text-slate-200">
                {isEn
                  ? 'More productivity tools for freelancers & job seekers:'
                  : 'ابزارهای پرکاربرد فریلنسری و استخدامی دسکو پلاس:'}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigateTo({ name: 'resume_builder' })}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] font-bold text-[#0F1E3D] dark:text-blue-200 hover:border-[#0F1E3D] cursor-pointer"
                >
                  <FileUser className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Pro Resume Builder' : 'رزومه‌ساز پیشرفته + QR'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo({ name: 'tool', toolId: 'invoice' })}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] font-bold text-[#0F1E3D] dark:text-blue-200 hover:border-[#0F1E3D] cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Freelance Invoice Generator' : 'فاکتورساز رسمی و فریلنسری'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo({ name: 'tool', toolId: 'receipt' })}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] font-bold text-[#0F1E3D] dark:text-blue-200 hover:border-[#0F1E3D] cursor-pointer"
                >
                  <FileSignature className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Instant Payment Receipt' : 'رسیدساز فوری موبایلی'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Subtle Bottom Author Attribution Footer */}
          <footer className="pt-4 border-t border-slate-100 dark:border-slate-800/70 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <PenTool className="w-3.5 h-3.5 text-slate-400" />
              <span>
                {isEn
                  ? `Author: ${post.author || 'Younes Hayati'}`
                  : `نویسنده: ${post.author || 'یونس حیاتی'}`}
              </span>
            </span>
            <span>
              {isEn ? 'DeskoPlus Legal & Business Knowledge Base' : 'دانشنامه رسمی دسکو پلاس'}
            </span>
          </footer>
        </div>

        {/* Related Articles */}
        {relatedPosts.length > 0 && (
          <section className="pt-6 space-y-4">
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              {isEn ? 'Related Legal & Business Guides' : 'سایر مقالات مرتبط'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {relatedPosts.map((rel) => (
                <a
                  key={rel.id}
                  href={`/?article=${encodeURIComponent(rel.id)}`}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    navigateTo({ name: 'blog', slug: rel.id });
                  }}
                  className="text-start rounded-2xl liquid-glass-card border border-slate-200 dark:border-slate-800 overflow-hidden hover:border-[#0F1E3D]/60 transition-colors cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800/80">
                      {rel.coverImage && !failedRelated[rel.id] ? (
                        <img
                          src={rel.coverImage}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedRelated((prev) => ({ ...prev, [rel.id]: true }))
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <BlogTopicSvg
                          topic={rel.svgTopic}
                          postId={rel.id}
                          variant={rel.svgVariant}
                          size="thumb"
                        />
                      )}
                    </div>
                    <div className="p-3.5 space-y-1.5">
                      <span className="text-[11px] font-bold text-[#0F1E3D] dark:text-blue-300">
                        {rel.category}
                      </span>
                      <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white line-clamp-2">
                        {rel.title}
                      </h3>
                    </div>
                  </div>
                  <div className="px-3.5 pb-3 text-[11px] font-semibold text-slate-500">
                    {rel.readTime}
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
};
