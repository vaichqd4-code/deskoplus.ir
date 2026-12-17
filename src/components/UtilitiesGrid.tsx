import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  Building,
  Car,
  ChevronDown,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  FileUser,
  Gem,
  Landmark,
  Receipt,
  Scale,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { handleSheenMouseMove, useSanadino } from '../context/SanadinoContext';
import { UTILITY_GUIDES } from '../data/utilityGuidesData';
import { UtilityToolId } from '../types/sanadino';
import {
  CarTransferCalculatorTool,
  DiyehCalculatorTool,
  LoanCalculatorTool,
  MahriyehCalculatorTool,
  NumberWordsTool,
  RealEstateTool,
} from './utilities/FinancialCalculators';
import { QuickInvoiceTool, QuickReceiptTool } from './utilities/ReceiptInvoiceTools';

interface UtilityCardMeta {
  id: UtilityToolId;
  icon: React.ComponentType<{ className?: string }>;
  titleFa: string;
  titleEn: string;
  descFa: string;
  descEn: string;
  badgeStyle: string;
  isPopular?: boolean;
}

export const UTILITY_CARDS: UtilityCardMeta[] = [
  {
    id: 'receipt',
    icon: Receipt,
    titleFa: 'رسیدساز سریع (عمودی POS / بلوبانکی)',
    titleEn: 'Quick Payment Receipt',
    descFa: 'ساخت رسید فوری POS، کارت‌به‌کارت مینیمال یا A4 با اقلام ردیفی',
    descEn: 'Vertical POS, Blu-style slip & A4 receipt with itemized rows',
    badgeStyle:
      'bg-gradient-to-br from-emerald-50 to-emerald-100/90 dark:from-emerald-950/75 dark:to-emerald-900/45 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-700/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_4px_10px_-2px_rgba(16,185,129,0.2)]',
    isPopular: true,
  },
  {
    id: 'invoice',
    icon: FileSpreadsheet,
    titleFa: 'فاکتورساز حرفه‌ای و فریلنسری',
    titleEn: 'Pro & Freelance Invoice',
    descFa: 'ردیف خدمات طراحی سایت/هاست/دامنه، پیش‌پرداخت، ۱۰٪ مالیات و PDF',
    descEn: 'Freelance presets, line items, milestones, 10% VAT & PDF',
    badgeStyle:
      'bg-gradient-to-br from-blue-50 to-sky-100/90 dark:from-blue-950/75 dark:to-sky-900/45 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-700/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_4px_10px_-2px_rgba(37,99,235,0.2)]',
    isPopular: true,
  },
  {
    id: 'mahriyeh',
    icon: Gem,
    titleFa: 'محاسبه‌گر آنلاین مهریه (بانک مرکزی و سکه)',
    titleEn: 'Online Mahriyeh Calculator',
    descFa: 'شاخص رسمی بانک مرکزی (۱۳۶۰ تا ۱۴۰۵) + نرخ روز سکه',
    descEn: 'Official Central Bank CPI index (1360–1405) + gold coins',
    badgeStyle:
      'bg-gradient-to-br from-rose-50 to-pink-100/90 dark:from-rose-950/75 dark:to-pink-900/45 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-700/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_4px_10px_-2px_rgba(225,29,72,0.2)]',
  },
  {
    id: 'words',
    icon: ArrowLeftRight,
    titleFa: 'تبدیل عدد به حروف (چک صیادی)',
    titleEn: 'Number to Words',
    descFa: 'تبدیل دقیق مبالغ عددی تومان و ریال به حروف و برعکس',
    descEn: 'Convert numbers & Persian words accurately',
    badgeStyle:
      'bg-gradient-to-br from-violet-50 to-purple-100/90 dark:from-violet-950/75 dark:to-purple-900/45 text-violet-700 dark:text-violet-300 border border-violet-200/80 dark:border-violet-700/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_4px_10px_-2px_rgba(124,58,237,0.2)]',
  },
  {
    id: 'realestate',
    icon: Building,
    titleFa: 'کمیسیون املاک و تبدیل رهن',
    titleEn: 'Real Estate Commission',
    descFa: 'تعرفه قانونی خرید، اجاره، ارزش افزوده و تبدیل رهن',
    descEn: 'Brokerage fees, VAT & deposit-to-rent calculator',
    badgeStyle:
      'bg-gradient-to-br from-amber-50 to-orange-100/90 dark:from-amber-950/75 dark:to-orange-900/45 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-700/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_4px_10px_-2px_rgba(217,119,6,0.2)]',
  },
  {
    id: 'car-transfer',
    icon: Car,
    titleFa: 'هزینه انتقال سند و پلاک خودرو ۱۴۰۵',
    titleEn: '1405 Car Transfer & Plate Costs',
    descFa: 'مالیات ۰.۵٪/۱٪، تعویض پلاک ۲ میلیونی، وکالت محضر و تفکیک خریدار/فروشنده',
    descEn: '0.5%/1% transfer tax, 2M plate replacement & buyer/seller split',
    badgeStyle:
      'bg-gradient-to-br from-sky-50 to-indigo-100/90 dark:from-sky-950/75 dark:to-indigo-900/45 text-sky-700 dark:text-sky-300 border border-sky-200/80 dark:border-sky-700/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_4px_10px_-2px_rgba(2,132,199,0.2)]',
  },
  {
    id: 'diyeh',
    icon: Scale,
    titleFa: 'محاسبه‌گر آنلاین دیه و اَرش ۱۴۰۵',
    titleEn: '1405 Official Diyeh & Arsh Calculator',
    descFa: 'نرخ رسمی قوه قضائیه (۲.۱ عادی / ۲.۸ حرام) + درصد پزشکی قانونی',
    descEn: 'Official 2.1B regular / 2.8B Haram rate with forensic % split',
    badgeStyle:
      'bg-gradient-to-br from-indigo-50 to-slate-100/90 dark:from-indigo-950/75 dark:to-slate-900/45 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-700/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_4px_10px_-2px_rgba(79,70,229,0.2)]',
  },
  {
    id: 'loan',
    icon: Landmark,
    titleFa: 'اقساط وام و خسارت دیرکرد',
    titleEn: 'Loan & Interest Calculator',
    descFa: 'محاسبه قسط ماهانه، سود کل و جریمه تاخیر پرداخت',
    descEn: 'Monthly installment, total interest & penalty',
    badgeStyle:
      'bg-gradient-to-br from-teal-50 to-cyan-100/90 dark:from-teal-950/75 dark:to-cyan-900/45 text-teal-700 dark:text-teal-300 border border-teal-200/80 dark:border-teal-700/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_4px_10px_-2px_rgba(13,148,136,0.2)]',
  },
];

function renderUtilityComponent(id: UtilityToolId | null) {
  switch (id) {
    case 'receipt':
      return <QuickReceiptTool />;
    case 'invoice':
      return <QuickInvoiceTool />;
    case 'mahriyeh':
      return <MahriyehCalculatorTool />;
    case 'car-transfer':
      return <CarTransferCalculatorTool />;
    case 'diyeh':
      return <DiyehCalculatorTool />;
    case 'words':
      return <NumberWordsTool />;
    case 'realestate':
      return <RealEstateTool />;
    case 'loan':
      return <LoanCalculatorTool />;
    default:
      return null;
  }
}

export const UtilityToolPage: React.FC<{ toolId: UtilityToolId }> = ({ toolId }) => {
  const { lang, navigateTo, openTemplateInStudio, copyDeepLink, settings } = useSanadino();
  const isEn = lang === 'en';
  const meta = UTILITY_CARDS.find((c) => c.id === toolId) ?? UTILITY_CARDS[0];
  const guide = UTILITY_GUIDES[meta.id];
  const Icon = meta.icon;
  const popularSet = new Set(settings.popularToolIds ?? ['receipt', 'invoice', 'resume-builder']);
  const isToolPopular = popularSet.has(meta.id);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigateTo({ name: 'home' }, 'utilities')}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A29] text-xs sm:text-sm font-bold text-[#0F1E3D] dark:text-slate-100 hover:border-[#0F1E3D] cursor-pointer"
          >
            {isEn ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            <span>{isEn ? 'All Office Utilities' : 'بازگشت به همه ابزارک‌ها'}</span>
          </button>

          <button
            type="button"
            onClick={() => void copyDeepLink('tool', meta.id)}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A29] text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{isEn ? 'Share' : 'اشتراک‌گذاری'}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {UTILITY_CARDS.filter((c) => c.id !== toolId).map((other) => (
            <button
              key={other.id}
              type="button"
              onClick={() => navigateTo({ name: 'tool', toolId: other.id })}
              className="min-h-[40px] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#131A29] text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:border-[#0F1E3D] cursor-pointer"
            >
              {isEn ? other.titleEn : other.titleFa.split(' (')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="liquid-glass-card rounded-3xl border border-slate-200 dark:border-[#1E3A6E] p-5 sm:p-8 space-y-6">
        <div className="flex items-center gap-3.5 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${meta.badgeStyle}`}
          >
            <Icon className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                {isEn ? meta.titleEn : meta.titleFa}
              </h1>
              {isToolPopular && (
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-700 dark:text-amber-300">
                  <Sparkles className="w-3 h-3" />
                  <span>{isEn ? 'Popular' : 'پرطرفدار'}</span>
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {isEn ? meta.descEn : meta.descFa}
            </p>
          </div>
        </div>

        <div>{renderUtilityComponent(meta.id)}</div>
      </div>

      {guide && (
        <div className="liquid-glass-card rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                {isEn ? 'How to Use This Tool' : 'راهنمای گام‌به‌گام استفاده'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-7">
                {isEn ? guide.howToEn : guide.howToFa}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50/90 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
              <h3 className="text-xs sm:text-sm font-extrabold text-[#0F1E3D] dark:text-blue-200">
                {isEn ? guide.formulaTitleEn : guide.formulaTitleFa}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {isEn ? guide.formulaBodyEn : guide.formulaBodyFa}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
            <h2 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
              {isEn ? 'Important Legal Notes' : 'نکات حقوقی و اجرایی مهم'}
            </h2>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc list-inside">
              {(isEn ? guide.tipsEn : guide.tipsFa).map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <a
              href={`/?article=${encodeURIComponent(guide.linkedBlogSlug)}`}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                navigateTo({ name: 'blog', slug: guide.linkedBlogSlug });
              }}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A29] text-xs font-bold text-[#0F1E3D] dark:text-blue-200 hover:border-[#0F1E3D] flex items-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>{isEn ? 'Read Full Legal Guide' : 'مطالعه مقاله کامل آموزشی'}</span>
            </a>

            {guide.linkedTemplateId && (
              <button
                type="button"
                onClick={() => openTemplateInStudio(guide.linkedTemplateId!)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0F1E3D] text-white text-xs font-bold hover:bg-[#162C5A] flex items-center gap-2 cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>{isEn ? 'Draft Contract in Studio' : 'تنظیم قرارداد مرتبط در استودیو'}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const UtilitiesGrid: React.FC = () => {
  const { lang, navigateTo, copyDeepLink, settings } = useSanadino();
  const isEn = lang === 'en';
  const [activeToolId, setActiveToolId] = useState<UtilityToolId | null>(null);
  const workspaceRef = useRef<HTMLDivElement | null>(null);

  const activeMeta = UTILITY_CARDS.find((c) => c.id === activeToolId) ?? null;
  const [utilityFilter, setUtilityFilter] = useState<'all' | 'popular'>('all');

  const popularIdsKey = (settings.popularToolIds ?? ['receipt', 'invoice', 'resume-builder']).join(',');

  const combinedUtilityCards = React.useMemo(() => {
    const popularSet = new Set(popularIdsKey.split(',').filter(Boolean));
    const toolCards = UTILITY_CARDS.map((card) => ({
      kind: 'tool' as const,
      id: card.id,
      isPopular: popularSet.has(card.id),
      meta: card,
    }));
    const resumeCard = {
      kind: 'resume' as const,
      id: 'resume-builder',
      isPopular: popularSet.has('resume-builder'),
    };
    const merged = [...toolCards, resumeCard];
    if (utilityFilter === 'popular') {
      return merged.filter((item) => item.isPopular);
    }
    return merged.sort((a, b) => Number(b.isPopular) - Number(a.isPopular));
  }, [utilityFilter, popularIdsKey]);

  const handleToggleTool = (id: UtilityToolId) => {
    if (activeToolId === id) {
      setActiveToolId(null);
      return;
    }
    setActiveToolId(id);
    setTimeout(() => {
      workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  return (
    <section
      id="utilities"
      className="scroll-mt-24 py-12 sm:py-16 border-t border-slate-200/75 dark:border-slate-800/75"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold text-[#0F1E3D] dark:text-blue-300 mb-1">
              {isEn
                ? 'DeskoPlus Freelance & Office Utilities · Free Live Preview'
                : 'ابزارک‌های جمع‌شونده دسکو پلاس · پیش‌نمایش زنده و رایگان'}
            </p>
            <h2 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white">
              {isEn
                ? 'Freelance Invoicing, Receipts, Resume & Legal Calculators'
                : 'فاکتورساز فریلنسری، رسیدساز، رزومه‌ساز و محاسبه‌گرهای هوشمند'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
              {isEn
                ? 'Click any card to open it inline or switch to its dedicated SEO-ready page (#tool/...).'
                : 'روی هر یک از کارت‌های زیر بزنید تا ابزار مربوطه در فضای کاری باز شود یا در صفحه اختصاصی خودش استفاده کنید.'}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={isEn ? 'Filter utilities' : 'فیلتر ابزارک‌ها'}
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-[#0E1525] border border-slate-200 dark:border-slate-800 self-start shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={utilityFilter === 'all'}
              onClick={() => setUtilityFilter('all')}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                utilityFilter === 'all'
                  ? 'bg-[#0F1E3D] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-[#1E293B]'
              }`}
            >
              {isEn ? 'All Tools' : 'همه ابزارک‌ها'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={utilityFilter === 'popular'}
              onClick={() => setUtilityFilter('popular')}
              data-testid="utilities-filter-popular"
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors flex items-center gap-1 ${
                utilityFilter === 'popular'
                  ? 'bg-[#0F1E3D] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-[#1E293B]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>{isEn ? 'Popular' : 'پرطرفدارها'}</span>
            </button>
          </div>
        </div>

        {/* Focused Workspace Panel Above the Grid when a Utility Card is Selected */}
        {activeMeta && (
          <div
            ref={workspaceRef}
            data-testid="active-utility-workspace"
            className="liquid-glass-card rounded-3xl border-2 border-[#0F1E3D]/25 dark:border-blue-400/35 p-4 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/75 dark:border-slate-800">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${activeMeta.badgeStyle}`}
                >
                  <activeMeta.icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                      {isEn ? activeMeta.titleEn : activeMeta.titleFa}
                    </h3>
                    {popularIdsKey.split(',').includes(activeMeta.id) && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-amber-700 dark:text-amber-300 shrink-0">
                        <Sparkles className="w-3 h-3" />
                        <span>{isEn ? 'Popular' : 'پرطرفدار'}</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {isEn ? activeMeta.descEn : activeMeta.descFa}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void copyDeepLink('tool', activeMeta.id)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-[#0D1322] text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] flex items-center gap-1.5 cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Share' : 'اشتراک‌گذاری'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo({ name: 'tool', toolId: activeMeta.id })}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#0F1E3D]/25 dark:border-blue-400/40 bg-white/90 dark:bg-[#0D1322] text-xs font-bold text-[#0F1E3D] dark:text-blue-200 hover:border-[#0F1E3D] flex items-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Dedicated Page' : 'صفحه اختصاصی ابزارک'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveToolId(null)}
                  aria-label={isEn ? 'Close utility' : 'بستن ابزارک'}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-[#0D1322] text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] flex items-center gap-1.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Close' : 'بستن'}</span>
                </button>
              </div>
            </div>

            <div>{renderUtilityComponent(activeToolId)}</div>
          </div>
        )}

        {/* Compact Collapsible Closed Launcher Cards Grid + Flagship Resume Builder Card */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {combinedUtilityCards.map((entry) => {
            if (entry.kind === 'resume') {
              return (
                <button
                  key="resume-builder"
                  type="button"
                  data-testid="utility-card-resume-builder"
                  onMouseMove={handleSheenMouseMove}
                  onClick={() => navigateTo({ name: 'resume_builder' })}
                  className="sheen-card liquid-glass-card rounded-2xl p-4 sm:p-5 text-start transition-all flex items-center justify-between gap-3.5 min-h-[84px] border border-amber-300/60 dark:border-amber-700/45 hover:border-amber-500 cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 bg-gradient-to-br from-amber-50 to-orange-100 dark:from-amber-950/75 dark:to-amber-900/45 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-700/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_4px_10px_-2px_rgba(217,119,6,0.2)]">
                      <FileUser className="w-5 h-5" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                          {isEn ? 'Pro Resume Builder (10 Templates)' : 'رزومه‌ساز پیشرفته (۱۰ قالب رنگی)'}
                        </h3>
                        {entry.isPopular && (
                          <span className="shrink-0 text-[10px] font-extrabold text-amber-700 dark:text-amber-300">
                            {isEn ? '· Popular' : '· پرطرفدار'}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                        {isEn
                          ? 'ATS score, live QR code & clean bilingual PDF'
                          : 'امتیاز ATS، بارکد QR زنده و خروجی PDF دوزبانه'}
                      </p>
                    </div>
                  </div>

                  <span className="w-9 h-9 rounded-xl border border-amber-300/70 dark:border-amber-700/50 bg-amber-50/80 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                    <ExternalLink className="w-4 h-4" />
                  </span>
                </button>
              );
            }

            const card = entry.meta;
            const Icon = card.icon;
            const isOpen = activeToolId === card.id;

            return (
              <button
                key={card.id}
                type="button"
                data-testid={`utility-card-${card.id}`}
                aria-expanded={isOpen}
                onMouseMove={handleSheenMouseMove}
                onClick={() => handleToggleTool(card.id)}
                className={`sheen-card liquid-glass-card rounded-2xl p-4 sm:p-5 text-start transition-all flex items-center justify-between gap-3.5 min-h-[84px] cursor-pointer ${
                  isOpen
                    ? 'border-2 border-[#0F1E3D] dark:border-blue-400'
                    : 'border border-slate-200/85 dark:border-slate-800/90 hover:border-[#0F1E3D]/45 dark:hover:border-blue-400/50'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform ${card.badgeStyle}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                        {isEn ? card.titleEn : card.titleFa}
                      </h3>
                      {entry.isPopular && (
                        <span className="shrink-0 text-[10px] font-extrabold text-amber-700 dark:text-amber-300">
                          {isEn ? '· Popular' : '· پرطرفدار'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                      {isEn ? card.descEn : card.descFa}
                    </p>
                  </div>
                </div>

                <span
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
                    isOpen
                      ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                      : 'border-slate-200 dark:border-slate-700 bg-white/75 dark:bg-[#0D1322] text-slate-500 dark:text-slate-300'
                  }`}
                >
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </span>
              </button>
            );
          })}
        </div>
        <nav aria-label={isEn ? 'Dedicated utility pages' : 'صفحه‌های مستقل ابزارها'} className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-300">
          {UTILITY_CARDS.map((card) => (
            <a
              key={card.id}
              href={`/?tool=${encodeURIComponent(card.id)}`}
              onClick={(event) => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
                event.preventDefault();
                navigateTo({ name: 'tool', toolId: card.id });
              }}
              className="py-1 underline decoration-slate-300 underline-offset-4 hover:text-[#0F1E3D] dark:hover:text-white"
            >
              {isEn ? card.titleEn : card.titleFa.split(' (')[0]}
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
};
