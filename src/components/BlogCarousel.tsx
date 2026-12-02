import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Megaphone,
} from 'lucide-react';
import { DESKOPLUS_LOGO_URL } from '../data/defaultData';
import { localizeBlogPost } from '../data/translations';
import { handleSheenMouseMove, useSanadino } from '../context/SanadinoContext';
import { BlogPost } from '../types/sanadino';

const ArticleCoverVisual: React.FC<{ post: BlogPost; logoSrc: string }> = ({
  post,
  logoSrc,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative">
      {post.coverImage && !imgFailed ? (
        <img
          src={post.coverImage}
          alt={post.title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-44 object-cover"
        />
      ) : (
        <div className="w-full h-44 bg-[#F8FAFC] dark:bg-[#0E1525] border-b border-slate-100 dark:border-slate-800 flex items-center justify-center p-6 text-[#0F1E3D] dark:text-blue-300">
          <svg
            width="76"
            height="76"
            viewBox="0 0 64 64"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
            className="opacity-90"
          >
            <rect x="12" y="8" width="40" height="48" rx="6" />
            <line x1="20" y1="20" x2="44" y2="20" />
            <line x1="20" y1="28" x2="44" y2="28" />
            <line x1="20" y1="36" x2="35" y2="36" />
            <circle cx="40" cy="44" r="6" />
          </svg>
        </div>
      )}

      {/* Subtle DeskoPlus Brand Watermark Badge */}
      <div className="absolute bottom-2.5 end-2.5 w-7 h-7 rounded-lg bg-white/95 border border-slate-200/80 shadow-xs p-0.5 flex items-center justify-center">
        <img
          src={logoSrc || DESKOPLUS_LOGO_URL}
          alt="DeskoPlus"
          className="w-full h-full object-contain rounded-md"
        />
      </div>
    </div>
  );
};

export const BlogCarousel: React.FC = () => {
  const { lang, blogPosts, setActiveBlogPost, settings } = useSanadino();
  const isEn = lang === 'en';
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const logoSrc = settings.logoDataUrl || DESKOPLUS_LOGO_URL;
  const localizedPosts = blogPosts.map((p) => localizeBlogPost(p, lang));

  const adTitle =
    isEn && settings.blogAdTitle.includes('دسکو پلاس')
      ? 'Pro & Ultra Passes — Unlimited Exports + 20% Off'
      : settings.blogAdTitle;
  const adText =
    isEn && settings.blogAdText.includes('DESKO20')
      ? 'Use code DESKO20 at checkout for 20% off your 3-month pass and remove all preview watermarks.'
      : settings.blogAdText;

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = setInterval(() => {
      if (isPaused || !scrollRef.current) return;
      const container = scrollRef.current;
      const step = 320;
      const maxScroll = container.scrollWidth - container.clientWidth;
      if (maxScroll <= 10) return;

      const currentPos = Math.abs(container.scrollLeft);
      if (currentPos + step >= maxScroll - 10) {
        container.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        container.scrollBy({ left: isEn ? step : -step, behavior: 'smooth' });
      }
    }, 3600);

    return () => clearInterval(timer);
  }, [isPaused, blogPosts.length, isEn]);

  const scrollByCard = (dir: 'prev' | 'next') => {
    if (!scrollRef.current) return;
    const step = 330;
    const offset = isEn ? (dir === 'next' ? step : -step) : dir === 'next' ? -step : step;
    scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const ViewOfferArrow = isEn ? ArrowRight : ArrowLeft;

  return (
    <section
      id="blog"
      className="scroll-mt-24 py-12 sm:py-16 border-t border-slate-200/70 dark:border-slate-800/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#0F1E3D] dark:text-blue-300 mb-1">
              {isEn ? 'DeskoPlus Legal & Business Knowledge Base' : 'وبلاگ آموزشی و راهنمای حقوقی دسکو پلاس'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {isEn
                ? 'Practical Guides on Contracts, Invoicing & Finance'
                : 'دانشنامه کاربردی قراردادنویسی و امور مالی'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCard('prev')}
              aria-label={isEn ? 'Previous articles' : 'اسلاید قبلی وبلاگ'}
              className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] flex items-center justify-center text-[#0F1E3D] dark:text-slate-100 hover:border-[#0F1E3D] cursor-pointer"
            >
              {isEn ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => scrollByCard('next')}
              aria-label={isEn ? 'Next articles' : 'اسلاید بعدی وبلاگ'}
              className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] flex items-center justify-center text-[#0F1E3D] dark:text-slate-100 hover:border-[#0F1E3D] cursor-pointer"
            >
              {isEn ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Admin-Editable In-Blog Promotional Banner Slot */}
        {settings.blogAdEnabled && (
          <a
            href={settings.blogAdLink || '#pricing'}
            className="block rounded-2xl liquid-glass-card text-slate-900 dark:text-white p-4 sm:p-5 hover:border-[#0F1E3D]/50 transition-colors"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] dark:bg-[#0E1525] border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                  <Megaphone className="w-5 h-5 text-[#0F1E3D] dark:text-blue-300" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold">{adTitle}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{adText}</p>
                </div>
              </div>
              <span className="btn-navy-tactile inline-flex items-center gap-1.5 text-xs font-bold text-white px-4 py-2.5 rounded-xl whitespace-nowrap shrink-0 self-start sm:self-center">
                <span>{isEn ? 'View Offer' : 'مشاهده پیشنهاد'}</span>
                <ViewOfferArrow className="w-3.5 h-3.5" />
              </span>
            </div>
          </a>
        )}

        {/* Auto-Scrolling Boxed Blog Carousel */}
        <div
          ref={scrollRef}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
          className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory scroll-smooth"
        >
          {localizedPosts.map((post, idx) => (
            <article
              key={post.id}
              onMouseMove={handleSheenMouseMove}
              className="sheen-card snap-start shrink-0 w-[290px] sm:w-[320px] rounded-3xl liquid-glass-card overflow-hidden flex flex-col justify-between"
            >
              <div>
                <ArticleCoverVisual post={post} logoSrc={logoSrc} />
                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-[#0F1E3D] dark:text-blue-300">
                      {post.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readTime}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.date}</span>
                  </div>

                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug line-clamp-2">
                    {post.title}
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-4 pb-4">
                <button
                  type="button"
                  onClick={() => setActiveBlogPost(blogPosts[idx])}
                  className="w-full py-2.5 px-3 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-[#0F1E3D] dark:text-blue-200 hover:bg-[#0F1E3D] hover:text-white hover:border-[#0F1E3D] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Read Full Article' : 'مطالعه کامل مقاله'}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
