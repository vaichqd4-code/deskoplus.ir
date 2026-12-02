import React, { useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Building,
  ChevronDown,
  FileSpreadsheet,
  Landmark,
  Receipt,
  Wallet,
  X,
} from 'lucide-react';
import { handleSheenMouseMove, useSanadino } from '../context/SanadinoContext';
import {
  LoanCalculatorTool,
  NumberWordsTool,
  RealEstateTool,
  SalaryCalculatorTool,
} from './utilities/FinancialCalculators';
import { QuickInvoiceTool, QuickReceiptTool } from './utilities/ReceiptInvoiceTools';

type UtilityToolId = 'receipt' | 'invoice' | 'words' | 'realestate' | 'loan' | 'salary';

interface UtilityCardMeta {
  id: UtilityToolId;
  icon: React.ComponentType<{ className?: string }>;
  titleFa: string;
  titleEn: string;
  descFa: string;
  descEn: string;
  badgeStyle: string;
}

const UTILITY_CARDS: UtilityCardMeta[] = [
  {
    id: 'receipt',
    icon: Receipt,
    titleFa: 'رسیدساز سریع',
    titleEn: 'Quick Payment Receipt',
    descFa: 'ساخت رسید فوری متنی، تصویر گالری و PDF',
    descEn: 'Instant text, PNG gallery & PDF receipt card',
    badgeStyle:
      'bg-gradient-to-br from-emerald-50 to-emerald-100/90 dark:from-emerald-950/75 dark:to-emerald-900/45 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-700/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_4px_10px_-2px_rgba(16,185,129,0.2)]',
  },
  {
    id: 'invoice',
    icon: FileSpreadsheet,
    titleFa: 'فاکتورساز فروشگاهی و رسمی',
    titleEn: 'Pro Invoice Generator',
    descFa: 'ردیف کالا، تخفیف، ۱۰٪ ارزش افزوده و A4',
    descEn: 'Line items, discounts, VAT & A4 PDF export',
    badgeStyle:
      'bg-gradient-to-br from-blue-50 to-sky-100/90 dark:from-blue-950/75 dark:to-sky-900/45 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-700/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_4px_10px_-2px_rgba(37,99,235,0.2)]',
  },
  {
    id: 'words',
    icon: ArrowLeftRight,
    titleFa: 'تبدیل عدد به حروف',
    titleEn: 'Number to Words',
    descFa: 'مخصوص نوشتن چک صیادی و قراردادها',
    descEn: 'Convert numbers & Persian words accurately',
    badgeStyle:
      'bg-gradient-to-br from-violet-50 to-purple-100/90 dark:from-violet-950/75 dark:to-purple-900/45 text-violet-700 dark:text-violet-300 border border-violet-200/80 dark:border-violet-700/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_4px_10px_-2px_rgba(124,58,237,0.2)]',
  },
  {
    id: 'realestate',
    icon: Building,
    titleFa: 'کمیسیون املاک و رهن',
    titleEn: 'Real Estate Commission',
    descFa: 'تعرفه قانونی خرید، اجاره و تبدیل رهن',
    descEn: 'Brokerage fees, VAT & deposit-to-rent calc',
    badgeStyle:
      'bg-gradient-to-br from-amber-50 to-orange-100/90 dark:from-amber-950/75 dark:to-orange-900/45 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-700/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_4px_10px_-2px_rgba(217,119,6,0.2)]',
  },
  {
    id: 'loan',
    icon: Landmark,
    titleFa: 'اقساط وام و دیرکرد',
    titleEn: 'Loan & Interest Calc',
    descFa: 'محاسبه قسط ماهانه، سود کل و خسارت تاخیر',
    descEn: 'Monthly installment, total interest & penalty',
    badgeStyle:
      'bg-gradient-to-br from-teal-50 to-cyan-100/90 dark:from-teal-950/75 dark:to-cyan-900/45 text-teal-700 dark:text-teal-300 border border-teal-200/80 dark:border-teal-700/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_4px_10px_-2px_rgba(13,148,136,0.2)]',
  },
  {
    id: 'salary',
    icon: Wallet,
    titleFa: 'حقوق، عیدی و سنوات',
    titleEn: 'Salary, Bonus & Severance',
    descFa: 'برآورد حقوق خالص، بیمه، عیدی و سنوات',
    descEn: 'Net monthly salary, 7% insurance & bonus',
    badgeStyle:
      'bg-gradient-to-br from-indigo-50 to-indigo-100/90 dark:from-indigo-950/75 dark:to-indigo-900/45 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-700/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_4px_10px_-2px_rgba(79,70,229,0.2)]',
  },
];

export const UtilitiesGrid: React.FC = () => {
  const { lang } = useSanadino();
  const [activeToolId, setActiveToolId] = useState<UtilityToolId | null>(null);
  const workspaceRef = useRef<HTMLDivElement | null>(null);

  const activeMeta = UTILITY_CARDS.find((c) => c.id === activeToolId) ?? null;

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

  const renderActiveTool = () => {
    switch (activeToolId) {
      case 'receipt':
        return <QuickReceiptTool />;
      case 'invoice':
        return <QuickInvoiceTool />;
      case 'words':
        return <NumberWordsTool />;
      case 'realestate':
        return <RealEstateTool />;
      case 'loan':
        return <LoanCalculatorTool />;
      case 'salary':
        return <SalaryCalculatorTool />;
      default:
        return null;
    }
  };

  return (
    <section
      id="utilities"
      className="scroll-mt-24 py-12 sm:py-16 border-t border-slate-200/75 dark:border-slate-800/75"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold text-[#0F1E3D] dark:text-blue-300 mb-1">
            {lang === 'en'
              ? 'DeskoPlus Free Utilities · No Sign-In Required'
              : 'ابزارک‌های جمع‌شونده دسکو پلاس · رایگان و بدون نیاز به ورود'}
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {lang === 'en'
              ? 'Essential Office & Financial Calculators'
              : 'ابزارک‌های کاربردی و محاسبه‌گرهای هوشمند'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
            {lang === 'en'
              ? 'Select any tool card below to launch it cleanly in the focused workspace panel.'
              : 'روی هر یک از کارت‌های زیر بزنید تا ابزار مربوطه در فضای کاری بالای شبکه باز شود.'}
          </p>
        </div>

        {/* Focused Workspace Panel Above the Grid when a Utility Card is Selected */}
        {activeMeta && (
          <div
            ref={workspaceRef}
            data-testid="active-utility-workspace"
            className="liquid-glass-card rounded-3xl border-2 border-[#0F1E3D]/25 dark:border-blue-400/35 p-4 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200/75 dark:border-slate-800">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${activeMeta.badgeStyle}`}
                >
                  <activeMeta.icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                    {lang === 'en' ? activeMeta.titleEn : activeMeta.titleFa}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {lang === 'en' ? activeMeta.descEn : activeMeta.descFa}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveToolId(null)}
                aria-label={lang === 'en' ? 'Close utility' : 'بستن ابزارک'}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-[#0D1322] text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>{lang === 'en' ? 'Close' : 'بستن ابزارک'}</span>
              </button>
            </div>

            <div>{renderActiveTool()}</div>
          </div>
        )}

        {/* Compact Collapsible Closed Launcher Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {UTILITY_CARDS.map((card) => {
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
                className={`sheen-card liquid-glass-card rounded-2xl p-4 sm:p-5 text-start transition-all flex items-center justify-between gap-3.5 cursor-pointer ${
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
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                      {lang === 'en' ? card.titleEn : card.titleFa}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                      {lang === 'en' ? card.descEn : card.descFa}
                    </p>
                  </div>
                </div>

                <span
                  className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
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
      </div>
    </section>
  );
};
