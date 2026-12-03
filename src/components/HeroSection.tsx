import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Compass,
  FileSignature,
  Printer,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { DEFAULT_HERO_SLIDES } from '../data/defaultData';
import { UtilityToolId } from '../types/sanadino';

type QuickActionItem =
  | { kind: 'template'; id: string; labelFa: string; labelEn: string }
  | { kind: 'tool'; toolId: UtilityToolId; labelFa: string; labelEn: string };

const QUICK_FINDER_GROUPS: {
  id: 'contracts' | 'calculators';
  labelFa: string;
  labelEn: string;
  items: QuickActionItem[];
}[] = [
  {
    id: 'contracts',
    labelFa: 'قرارداد و سند فوری',
    labelEn: 'Quick Contract',
    items: [
      { kind: 'template', id: 'rent-residential', labelFa: 'اجاره‌نامه مسکونی', labelEn: 'Home Lease' },
      { kind: 'template', id: 'vehicle-sale', labelFa: 'مبایعه‌نامه خودرو', labelEn: 'Vehicle Sale' },
      { kind: 'template', id: 'property-sale-formal', labelFa: 'مبایعه‌نامه ملک', labelEn: 'Property Sale' },
      { kind: 'template', id: 'freelance-design', labelFa: 'قرارداد طراحی/فریلنس', labelEn: 'Freelance Service' },
      { kind: 'template', id: 'promissory-receipt', labelFa: 'رسید سفته و تعهد', labelEn: 'Promissory Receipt' },
      { kind: 'template', id: 'termination-settlement', labelFa: 'تسویه‌حساب کارگری', labelEn: 'HR Settlement' },
    ],
  },
  {
    id: 'calculators',
    labelFa: 'محاسبه‌گر ۱۴۰۵ و فاکتور',
    labelEn: '1405 Tool / Invoice',
    items: [
      { kind: 'tool', toolId: 'mahriyeh', labelFa: 'محاسبه مهریه ۱۴۰۵', labelEn: 'Mahriyeh 1405' },
      { kind: 'tool', toolId: 'car-transfer', labelFa: 'انتقال خودرو ۱۴۰۵', labelEn: 'Car Transfer 1405' },
      { kind: 'tool', toolId: 'diyeh', labelFa: 'دیه ۱۴۰۵ (عادی/حرام)', labelEn: 'Diyeh 1405' },
      { kind: 'tool', toolId: 'realestate', labelFa: 'کمیسیون و رهن/اجاره', labelEn: 'Property Commission' },
      { kind: 'tool', toolId: 'invoice', labelFa: 'فاکتور رسمی فروش', labelEn: 'Pro Invoice' },
      { kind: 'tool', toolId: 'receipt', labelFa: 'رسید کارتخوان POS', labelEn: 'POS Receipt' },
    ],
  },
];

export const HeroSection: React.FC = () => {
  const { settings, lang, navigateTo, openTemplateInStudio } = useSanadino();
  const isEn = lang === 'en';

  const slides =
    settings.heroSlides && settings.heroSlides.length > 0
      ? settings.heroSlides
      : DEFAULT_HERO_SLIDES;

  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [finderGroup, setFinderGroup] = useState<'contracts' | 'calculators'>('contracts');

  useEffect(() => {
    if (activeSlideIdx >= slides.length) {
      setActiveSlideIdx(0);
    }
  }, [slides.length, activeSlideIdx]);

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [isPaused, slides.length]);

  const currentFinder =
    QUICK_FINDER_GROUPS.find((g) => g.id === finderGroup) ?? QUICK_FINDER_GROUPS[0];

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 6).toFixed(2)),
      ry: Number((px * 6).toFixed(2)),
    });
  };

  const handleStageMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
    setIsPaused(false);
  };

  const handleSlideLink = (e: React.MouseEvent, targetUrl: string) => {
    if (targetUrl.startsWith('#tool/')) {
      e.preventDefault();
      navigateTo({ name: 'tool', toolId: targetUrl.replace('#tool/', '') as UtilityToolId });
    } else if (targetUrl.startsWith('#plan/')) {
      e.preventDefault();
      const pid = targetUrl.replace('#plan/', '');
      if (pid === 'pro' || pid === 'ultra') {
        navigateTo({ name: 'plan', planId: pid });
      }
    } else if (targetUrl.startsWith('#')) {
      e.preventDefault();
      navigateTo({ name: 'home' }, targetUrl.slice(1));
    }
  };

  return (
    <section id="top" className="relative overflow-hidden pt-8 pb-12 sm:pt-12 sm:pb-16">
      {/* Subtle 60fps Aurora Glass Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -start-16 w-72 h-72 rounded-full bg-sky-400/15 dark:bg-sky-500/15 blur-3xl aurora-orb-1"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -end-16 w-80 h-80 rounded-full bg-violet-500/12 dark:bg-violet-500/15 blur-3xl aurora-orb-2"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Start Column: Crisp Headline, Primary CTAs & 2-Click Contract/Tool Finder */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#0F1E3D] dark:text-blue-300 mb-3">
              <Sparkles className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
              <span>
                {isEn
                  ? 'DeskoPlus Smart Document Desk · Mobile & Desktop'
                  : 'میز کار اسناد هوشمند دسکو پلاس · نسخه موبایل و دسکتاپ'}
              </span>
            </p>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.32] text-slate-900 dark:text-white mb-4">
              {isEn
                ? 'Draft Contracts, Invoices & Official Forms with Zero Hassle'
                : 'تنظیم استاندارد قرارداد، فاکتور و اسناد رسمی در چند دقیقه'}
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-6 max-w-xl">
              {isEn
                ? 'Customize 27+ legal, lease, and corporate templates on a live desk with direct sheet editing, 30+ draggable stamps, and authentic Word (.docx), PDF & printer exports.'
                : 'بیش از ۲۷ قالب حقوقی، ملکی و اداری را روی میز کار واقعی مستقیماً ویرایش کنید، از ۳۰+ مهر آماده استفاده نمایید و خروجی واقعی Word لایه‌باز، PDF یا پرینت مستقیم بگیرید.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 mb-6">
              <a
                href="#studio"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo({ name: 'home' }, 'studio');
                }}
                className="btn-navy-tactile text-white font-semibold text-sm sm:text-base px-6 py-3.5 rounded-xl flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <FileSignature className="w-5 h-5" />
                <span>{isEn ? 'Open Document Studio' : 'شروع تنظیم قرارداد و سند'}</span>
              </a>

              <a
                href="#utilities"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo({ name: 'home' }, 'utilities');
                }}
                className="liquid-glass-card px-5 py-3.5 rounded-xl text-sm sm:text-base font-semibold border border-slate-200/90 dark:border-slate-700/80 text-[#0F1E3D] dark:text-slate-100 hover:border-[#0F1E3D] dark:hover:border-blue-400 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Calculator className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                <span>{isEn ? 'Free Utilities' : 'ابزارک‌های کاربردی رایگان'}</span>
              </a>
            </div>

            {/* Quick 2-Click Contract & Tool Finder */}
            <div className="rounded-2xl liquid-glass-card border border-slate-200/85 dark:border-[#1E3A6E]/70 p-3.5 space-y-3 mb-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#0F1E3D] dark:text-sky-200 flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                  <span>{isEn ? 'What document do you need?' : 'چه سندی نیاز دارید؟ (دسترسی دوکلیکی)'}</span>
                </span>

                <div className="flex items-center gap-1 p-0.5 rounded-xl bg-slate-100 dark:bg-[#0E1525] border border-slate-200 dark:border-slate-800 text-[11px] font-bold">
                  {QUICK_FINDER_GROUPS.map((grp) => (
                    <button
                      key={grp.id}
                      type="button"
                      onClick={() => setFinderGroup(grp.id)}
                      className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                        finderGroup === grp.id
                          ? 'bg-[#0F1E3D] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isEn ? grp.labelEn : grp.labelFa}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {currentFinder.items.map((item) => (
                  <button
                    key={item.kind === 'template' ? item.id : item.toolId}
                    type="button"
                    onClick={() =>
                      item.kind === 'template'
                        ? openTemplateInStudio(item.id)
                        : navigateTo({ name: 'tool', toolId: item.toolId })
                    }
                    className="px-2.5 py-2 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-[#0E1525] hover:border-[#0F1E3D] dark:hover:border-sky-400 text-[11px] font-bold text-slate-800 dark:text-slate-100 flex items-center justify-between gap-1.5 transition-colors cursor-pointer"
                  >
                    <span className="truncate">{isEn ? item.labelEn : item.labelFa}</span>
                    {isEn ? (
                      <ArrowRight className="w-3 h-3 shrink-0 text-slate-400" />
                    ) : (
                      <ArrowLeft className="w-3 h-3 shrink-0 text-slate-400" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* 3 Sleek Feature Points */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-white/80 dark:bg-[#131A29]/80 border border-slate-200/70 dark:border-slate-800">
                <span className="w-8 h-8 rounded-xl bg-blue-500/12 text-blue-600 dark:text-sky-300 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </span>
                <span className="font-semibold text-slate-700 dark:text-slate-200 leading-snug">
                  {isEn ? 'Editable Layered Word' : 'خروجی Word لایه‌باز و استاندارد'}
                </span>
              </div>

              <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-white/80 dark:bg-[#131A29]/80 border border-slate-200/70 dark:border-slate-800">
                <span className="w-8 h-8 rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
                  <Printer className="w-4 h-4" />
                </span>
                <span className="font-semibold text-slate-700 dark:text-slate-200 leading-snug">
                  {isEn ? 'Color / B&W Print Engine' : 'چاپ رنگی و سیاه‌وسفید'}
                </span>
              </div>

              <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-white/80 dark:bg-[#131A29]/80 border border-slate-200/70 dark:border-slate-800">
                <span className="w-8 h-8 rounded-xl bg-violet-500/12 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0">
                  <Calculator className="w-4 h-4" />
                </span>
                <span className="font-semibold text-slate-700 dark:text-slate-200 leading-snug">
                  {isEn ? '1405 Diyeh, Mahriyeh & Car' : 'محاسبه دیه، مهریه و خودرو ۱۴۰۵'}
                </span>
              </div>
            </div>
          </div>

          {/* End Column: Interactive 3D Parallax & Animated Multi-Slide Hero Carousel */}
          <div className="lg:col-span-6">
            <div
              className="hero-3d-stage"
              onMouseEnter={() => setIsPaused(true)}
              onMouseMove={handleStageMouseMove}
              onMouseLeave={handleStageMouseLeave}
            >
              <div
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  transition: 'transform 0.22s ease-out',
                }}
                className="hero-3d-tilt-card hero-float-mobile relative rounded-3xl overflow-hidden border border-slate-200/90 dark:border-[#1E3A6E] bg-slate-900 shadow-2xl min-h-[310px] sm:min-h-[390px]"
              >
                {/* Floating 3D Parallax Document Verification Layer */}
                <div className="hero-3d-float-layer pointer-events-none absolute top-4 start-4 z-20 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/65 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>
                    {isEn
                      ? 'Editable Word · 30+ Seals · Digital Sign'
                      : 'Word لایه‌باز · ۳۰+ مهر · چاپ مستقیم'}
                  </span>
                </div>
                {slides.map((slide, idx) => {
                  const isActive = idx === activeSlideIdx;
                  const slideTitle = isEn ? slide.titleEn : slide.titleFa;
                  const slideSubtitle = isEn ? slide.subtitleEn : slide.subtitleFa;
                  const slideBadge = isEn ? slide.badgeEn : slide.badgeFa;
                  const slideCta = isEn ? slide.ctaEn : slide.ctaFa;

                  return (
                    <a
                      key={slide.id}
                      href={slide.targetUrl || '#studio'}
                      onClick={(e) => handleSlideLink(e, slide.targetUrl || '#studio')}
                      aria-hidden={!isActive}
                      tabIndex={isActive ? 0 : -1}
                      className={`absolute inset-0 block transition-opacity duration-700 ${
                        isActive ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none z-0'
                      }`}
                    >
                      <img
                        src={slide.image}
                        alt={slideTitle}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#090D16]/95 via-[#0F1E3D]/45 to-transparent" />

                      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 text-white space-y-2.5">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-sky-200">
                          <Sparkles className="w-3.5 h-3.5 text-sky-300" />
                          <span>{slideBadge}</span>
                        </span>

                        <h2 className="text-lg sm:text-xl font-extrabold leading-snug">
                          {slideTitle}
                        </h2>

                        <div className="flex items-end justify-between gap-4">
                          <p className="text-xs sm:text-sm text-slate-200/95 line-clamp-2 max-w-md">
                            {slideSubtitle}
                          </p>
                          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white hover:text-[#0F1E3D] backdrop-blur-sm border border-white/25 text-xs font-bold whitespace-nowrap shrink-0 transition-colors">
                            <span>{slideCta}</span>
                            {isEn ? (
                              <ArrowRight className="w-3.5 h-3.5" />
                            ) : (
                              <ArrowLeft className="w-3.5 h-3.5" />
                            )}
                          </span>
                        </div>
                      </div>
                    </a>
                  );
                })}

                {/* Slide Selector Dots Bar */}
                {slides.length > 1 && (
                  <div className="absolute top-4 end-4 z-20 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-slate-950/55 backdrop-blur-sm border border-white/15">
                    {slides.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setActiveSlideIdx(idx);
                        }}
                        aria-label={isEn ? `Slide ${idx + 1}` : `اسلاید ${idx + 1}`}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          idx === activeSlideIdx
                            ? 'w-6 bg-white'
                            : 'w-2 bg-white/45 hover:bg-white/75'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
