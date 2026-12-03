import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Megaphone, PenTool } from 'lucide-react';
import { DESKOPLUS_LOGO_URL } from '../data/defaultData';
import { localizeBlogPost } from '../data/translations';
import { handleSheenMouseMove, useSanadino } from '../context/SanadinoContext';
import { BlogPost } from '../types/sanadino';
import { BlogTopicSvg } from './BlogTopicSvg';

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
          loading="lazy"
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setImgFailed(true)}
          className="w-full h-44 object-cover select-none"
        />
      ) : (
        <BlogTopicSvg topic={post.svgTopic} variant={post.svgVariant} size="card" />
      )}

      {/* Subtle DeskoPlus Brand Watermark Badge */}
      <div className="absolute bottom-2.5 end-2.5 w-7 h-7 rounded-lg bg-white/95 border border-slate-200/80 shadow-xs p-0.5 flex items-center justify-center">
        <img
          src={logoSrc || DESKOPLUS_LOGO_URL}
          alt="DeskoPlus"
          draggable={false}
          className="w-full h-full object-contain rounded-md"
        />
      </div>
    </div>
  );
};

export const BlogCarousel: React.FC = () => {
  const { lang, blogPosts, navigateTo, settings } = useSanadino();
  const isEn = lang === 'en';
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef(0);
  const halfWidthRef = useRef(0);
  const isPausedRef = useRef(false);
  const dragStateRef = useRef<{ active: boolean; startX: number; startOffset: number; moved: boolean }>({
    active: false,
    startX: 0,
    startOffset: 0,
    moved: false,
  });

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

  // Measure half-width of the duplicated infinite track
  useEffect(() => {
    const measure = () => {
      if (!trackRef.current) return;
      halfWidthRef.current = trackRef.current.scrollWidth / 2;
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [blogPosts.length, lang]);

  // Smooth continuous auto-glide loop (pauses on hover, touch, or drag)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || blogPosts.length === 0) return;

    let rafId = 0;
    let lastTs = performance.now();
    const speedPxPerSec = 28; // calm readable glide

    const step = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;

      const halfW = halfWidthRef.current;
      if (!isPausedRef.current && !dragStateRef.current.active && halfW > 0 && trackRef.current) {
        offsetRef.current += speedPxPerSec * dt;
        if (offsetRef.current >= halfW) {
          offsetRef.current -= halfW;
        }
        trackRef.current.style.transform = `translate3d(-${offsetRef.current.toFixed(2)}px, 0, 0)`;
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [blogPosts.length]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Allow button clicks without starting aggressive drag unless moved
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startOffset: offsetRef.current,
      moved: false,
    };
    isPausedRef.current = true;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active || !trackRef.current) return;
    const dx = e.clientX - dragStateRef.current.startX;
    if (Math.abs(dx) > 6) {
      dragStateRef.current.moved = true;
    }
    const halfW = halfWidthRef.current || 1;
    let next = (dragStateRef.current.startOffset - dx) % halfW;
    if (next < 0) next += halfW;
    offsetRef.current = next;
    trackRef.current.style.transform = `translate3d(-${next.toFixed(2)}px, 0, 0)`;
  };

  const handlePointerEnd = () => {
    dragStateRef.current.active = false;
    isPausedRef.current = false;
  };

  const handlePromoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const link = (settings.blogAdLink || '#pricing').trim();
    if (link.startsWith('#plan/')) {
      e.preventDefault();
      const id = link.slice(6);
      if (id === 'pro' || id === 'ultra') navigateTo({ name: 'plan', planId: id });
    } else if (link.startsWith('#')) {
      e.preventDefault();
      navigateTo({ name: 'home' }, link.slice(1));
    }
  };

  const ViewOfferArrow = isEn ? ArrowRight : ArrowLeft;
  const duplicatedPosts = [...localizedPosts, ...localizedPosts];

  return (
    <section
      id="blog"
      className="scroll-mt-24 py-12 sm:py-16 border-t border-slate-200/70 dark:border-slate-800/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#0F1E3D] dark:text-blue-300 mb-1">
              {isEn
                ? 'DeskoPlus Legal & Business Knowledge Base'
                : 'وبلاگ آموزشی و راهنمای حقوقی دسکو پلاس'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {isEn
                ? 'Practical Guides on Contracts, Invoicing & Finance'
                : 'دانشنامه کاربردی قراردادنویسی و امور مالی'}
            </h2>
          </div>

          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {isEn
              ? 'Hover or swipe to pause · Click any article to read'
              : 'با اشاره ماوس یا لمس متوقف می‌شود · برای مطالعه کلیک کنید'}
          </span>
        </div>

        {/* Admin-Editable In-Blog Promotional Banner Slot */}
        {settings.blogAdEnabled && (
          <a
            href={settings.blogAdLink || '#pricing'}
            onClick={handlePromoClick}
            className="block rounded-2xl liquid-glass-card text-slate-900 dark:text-white p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800 hover:border-[#0F1E3D]/50 transition-colors"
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

        {/* Smooth Auto-Gliding Infinite Carousel (No buttons, No scrollbar) */}
        <div
          ref={viewportRef}
          dir="ltr"
          onMouseEnter={() => {
            isPausedRef.current = true;
          }}
          onMouseLeave={() => {
            isPausedRef.current = false;
            dragStateRef.current.active = false;
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          className="overflow-hidden no-scrollbar cursor-grab active:cursor-grabbing py-1 select-none touch-pan-y"
        >
          <div ref={trackRef} className="flex gap-4 w-max will-change-transform">
            {duplicatedPosts.map((post, idx) => (
              <article
                key={`${post.id}-${idx}`}
                dir={isEn ? 'ltr' : 'rtl'}
                onMouseMove={handleSheenMouseMove}
                className="sheen-card shrink-0 w-[285px] sm:w-[320px] rounded-3xl liquid-glass-card border border-slate-200/80 dark:border-slate-800 overflow-hidden flex flex-col justify-between"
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

                    <div className="pt-1 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <PenTool className="w-3 h-3 text-[#0F1E3D] dark:text-blue-300 shrink-0" />
                      <span>
                        {isEn
                          ? `By ${post.author || 'Younes Hayati'}`
                          : `نویسنده: ${post.author || 'یونس حیاتی'}`}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (!dragStateRef.current.moved) {
                        navigateTo({ name: 'blog', slug: post.id });
                      }
                    }}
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
      </div>
    </section>
  );
};
