import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  Download,
  FileCheck2,
  FileText,
  ImageDown,
  ImagePlus,
  Lock,
  Maximize2,
  Plus,
  Printer,
  RefreshCw,
  Scale,
  Share2,
} from 'lucide-react';
import { AVAILABLE_HEADER_TAGS, DESKOPLUS_LOGO_URL } from '../data/defaultData';
import { localizeTag, localizeTemplate } from '../data/translations';
import { handleSheenMouseMove, useSanadino } from '../context/SanadinoContext';
import {
  ContractCategory,
  CustomPaperDimensions,
  LanguageMode,
  PaperOrientation,
  PaperSize,
} from '../types/sanadino';
import {
  downloadContractAsDocx,
  downloadElementAsPdf,
  downloadElementAsPng,
  shareElementAsImage,
} from '../utils/exporters';
import {
  formatLocaleDigits,
  formatNumberWithCommas,
  numberToEnglishWords,
  numberToPersianWords,
  toPersianDigits,
} from '../utils/numberToPersianWords';
import { clampCustomDimensionMm, formatPaperSizeLabel } from '../utils/paperSizes';
import { DocumentSheet } from './DocumentSheet';
import { FullscreenPreviewModal } from './FullscreenPreviewModal';
import { ScaledPaperFrame } from './ScaledPaperFrame';
import { SignaturePad } from './SignaturePad';

function generateTrackingCode(lang: LanguageMode): string {
  const num = Math.floor(10000 + Math.random() * 89999);
  return lang === 'en' ? `DSK-2026-${num}` : `DSK-1405-${toPersianDigits(num)}`;
}

function interpolateClause(
  templateStr: string,
  values: Record<string, string>,
  lang: LanguageMode
): string {
  const isEn = lang === 'en';
  return templateStr.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
    if (key.endsWith('Words')) {
      const baseKey = key.slice(0, -5);
      const rawVal = values[baseKey] ?? '';
      const words = isEn ? numberToEnglishWords(rawVal) : numberToPersianWords(rawVal);
      return words || '—';
    }
    const val = values[key];
    if (!val || val.trim() === '') return '........';
    if (/^\d+$/.test(val.trim()) && val.length >= 4) {
      return formatNumberWithCommas(val, !isEn);
    }
    return val;
  });
}

type StudioStep = 1 | 2 | 3;

export const ContractStudio: React.FC = () => {
  const {
    lang,
    templates,
    selectedTemplateId,
    setSelectedTemplateId,
    isTemplateUnlocked,
    setCheckoutTarget,
    saveDocumentToUser,
    showToast,
    settings,
  } = useSanadino();

  const isEn = lang === 'en';
  const studioTopRef = useRef<HTMLElement | null>(null);
  const finalSheetRef = useRef<HTMLDivElement | null>(null);

  const [currentStep, setCurrentStep] = useState<StudioStep>(1);
  const [categoryFilter, setCategoryFilter] = useState<'all' | ContractCategory>('all');

  const rawActiveTemplate = useMemo(
    () => templates.find((t) => t.id === selectedTemplateId) ?? templates[0],
    [templates, selectedTemplateId]
  );

  const activeTemplate = useMemo(
    () => localizeTemplate(rawActiveTemplate, lang),
    [rawActiveTemplate, lang]
  );

  // Document Data State
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [customTitle, setCustomTitle] = useState<string>(activeTemplate.title);
  const [customClauses, setCustomClauses] = useState<string[]>([]);
  const [newClauseText, setNewClauseText] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>(rawActiveTemplate.defaultTags);
  const [trackingCode, setTrackingCode] = useState<string>(() => generateTrackingCode(lang));
  const [dateLabel, setDateLabel] = useState<string>(() =>
    lang === 'en' ? '2026/04/14' : '۱۴۰۵/۰۱/۲۵'
  );
  const [businessLogoUrl, setBusinessLogoUrl] = useState<string>('');
  const [party1Sig, setParty1Sig] = useState<string>('');
  const [party2Sig, setParty2Sig] = useState<string>('');

  // Paper & Desk Configuration
  const [woodenDeskMode, setWoodenDeskMode] = useState<boolean>(true);
  const [paperSize, setPaperSize] = useState<PaperSize>('A4');
  const [orientation, setOrientation] = useState<PaperOrientation>('portrait');
  const [customPaper, setCustomPaper] = useState<CustomPaperDimensions>({
    width: 210,
    height: 297,
    unit: 'mm',
  });
  const [printColorMode, setPrintColorMode] = useState<'color' | 'bw'>('color');
  const [isFullscreenOpen, setFullscreenOpen] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<string | null>(null);

  // Stamp State
  const [stampPos, setStampPos] = useState<{ x: number; y: number }>({ x: 50, y: 74 });
  const [showStampBadge, setShowStampBadge] = useState<boolean>(true);

  useEffect(() => {
    const defaults: Record<string, string> = {};
    for (const f of activeTemplate.fields) {
      defaults[f.key] = f.defaultValue;
    }
    setFieldValues(defaults);
    setCustomTitle(activeTemplate.title);
    setCustomClauses(activeTemplate.clauses);
    setSelectedTags(rawActiveTemplate.defaultTags);
  }, [activeTemplate, rawActiveTemplate.defaultTags]);

  useEffect(() => {
    setDateLabel((prev) => {
      if (isEn && prev === '۱۴۰۵/۰۱/۲۵') return '2026/04/14';
      if (!isEn && prev === '2026/04/14') return '۱۴۰۵/۰۱/۲۵';
      return prev;
    });
    setTrackingCode((prev) => {
      const numMatch = prev.match(/\d+|[\u06F0-\u06F9]+/g);
      const suffix = numMatch ? numMatch[numMatch.length - 1] : '10428';
      return isEn
        ? `DSK-2026-${formatLocaleDigits(suffix, 'en')}`
        : `DSK-1405-${formatLocaleDigits(suffix, 'fa')}`;
    });
  }, [isEn]);

  const resolvedClauses = useMemo(
    () => customClauses.map((c) => interpolateClause(c, fieldValues, lang)),
    [customClauses, fieldValues, lang]
  );

  const localizedTemplates = useMemo(
    () => templates.map((t) => localizeTemplate(t, lang)),
    [templates, lang]
  );

  const filteredTemplates = useMemo(() => {
    if (categoryFilter === 'all') return localizedTemplates;
    return localizedTemplates.filter((t) => t.category === categoryFilter);
  }, [localizedTemplates, categoryFilter]);

  const unlocked = isTemplateUnlocked(activeTemplate.id);
  const partyOneName = fieldValues.party1Name || activeTemplate.partyOneRole;
  const partyOneId = fieldValues.party1Id || '—';
  const partyTwoName = fieldValues.party2Name || activeTemplate.partyTwoRole;
  const partyTwoId = fieldValues.party2Id || '—';

  const effectiveLogo = businessLogoUrl || settings.logoDataUrl || DESKOPLUS_LOGO_URL;
  const displayBrand = isEn && settings.siteTitle === 'دسکو پلاس' ? 'DeskoPlus' : settings.siteTitle;

  const goToStep = (step: StudioStep) => {
    setCurrentStep(step);
    if (studioTopRef.current) {
      studioTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleToggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleAddClause = () => {
    const trimmed = newClauseText.trim();
    if (!trimmed) return;
    setCustomClauses((prev) => [...prev, trimmed]);
    setNewClauseText('');
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBusinessLogoUrl(reader.result);
        showToast(isEn ? 'Business logo added to document.' : 'لوگوی اختصاصی روی سند قرار گرفت.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUnitChange = (nextUnit: 'mm' | 'cm') => {
    if (nextUnit === customPaper.unit) return;
    const factor = nextUnit === 'cm' ? 0.1 : 10;
    setCustomPaper({
      unit: nextUnit,
      width: Math.round(customPaper.width * factor * 10) / 10,
      height: Math.round(customPaper.height * factor * 10) / 10,
    });
  };

  const handleCustomDimChange = (axis: 'width' | 'height', rawVal: string) => {
    const num = Number(rawVal);
    if (!Number.isFinite(num)) return;
    setCustomPaper((prev) => ({
      ...prev,
      [axis]: num,
    }));
  };

  const normalizeCustomOnBlur = () => {
    setCustomPaper((prev) => {
      const wMm = clampCustomDimensionMm(prev.width, prev.unit);
      const hMm = clampCustomDimensionMm(prev.height, prev.unit);
      return {
        ...prev,
        width: prev.unit === 'cm' ? Math.round((wMm / 10) * 10) / 10 : wMm,
        height: prev.unit === 'cm' ? Math.round((hMm / 10) * 10) / 10 : hMm,
      };
    });
  };

  const centerStamp = () => {
    setStampPos({ x: 50, y: 74 });
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(15);
    }
    showToast(isEn ? 'Stamp aligned to horizontal center.' : 'مهر سند در مرکز افقی تراز شد.');
  };

  const getCategoryIcon = (cat: ContractCategory) => {
    if (cat === 'legal') return Scale;
    if (cat === 'business') return Briefcase;
    return Building2;
  };

  const promptUnlockCheckout = () => {
    setCheckoutTarget({
      type: 'single_doc',
      id: activeTemplate.id,
      title: isEn
        ? `Unlock Final File: ${activeTemplate.title}`
        : `دریافت نسخه نهایی «${activeTemplate.title}»`,
      priceToman: activeTemplate.priceToman,
    });
  };

  const handleSaveGallery = async () => {
    if (!unlocked) {
      promptUnlockCheckout();
      return;
    }
    if (!finalSheetRef.current) return;
    setIsExporting('png');
    try {
      await downloadElementAsPng(
        finalSheetRef.current,
        `deskoplus-${trackingCode}-${activeTemplate.id}.png`
      );
      showToast(
        isEn
          ? 'High-resolution document image saved.'
          : 'تصویر باکیفیت سند در گالری / دستگاه ذخیره شد.'
      );
    } catch {
      showToast(
        isEn ? 'Could not generate image; please retry.' : 'خطا در تولید تصویر؛ لطفاً مجدد تلاش کنید.'
      );
    } finally {
      setIsExporting(null);
    }
  };

  const handleShare = async () => {
    if (!unlocked) {
      promptUnlockCheckout();
      return;
    }
    if (!finalSheetRef.current) return;
    setIsExporting('share');
    try {
      const mode = await shareElementAsImage(
        finalSheetRef.current,
        customTitle,
        isEn
          ? `Prepared on ${displayBrand} — Tracking ID: ${trackingCode}`
          : `سند تنظیم‌شده در سامانه ${displayBrand} - کد رهگیری: ${trackingCode}`
      );
      showToast(
        mode === 'shared'
          ? isEn
            ? 'Share sheet opened.'
            : 'پنجره اشتراک‌گذاری با موفقیت باز شد.'
          : isEn
            ? 'Document image downloaded and details copied.'
            : 'فایل تصویر سند دانلود و مشخصات در حافظه کپی شد.'
      );
    } catch {
      showToast(
        isEn
          ? 'Direct sharing is unavailable in this browser.'
          : 'امکان اشتراک‌گذاری مستقیم در این مرورگر فعال نشد.'
      );
    } finally {
      setIsExporting(null);
    }
  };

  const handlePdf = async () => {
    if (!unlocked) {
      promptUnlockCheckout();
      return;
    }
    if (!finalSheetRef.current) return;
    setIsExporting('pdf');
    try {
      await downloadElementAsPdf(
        finalSheetRef.current,
        `deskoplus-${trackingCode}-${activeTemplate.id}.pdf`,
        paperSize,
        orientation,
        customPaper
      );
      showToast(
        isEn
          ? `PDF downloaded (${formatPaperSizeLabel(paperSize, orientation, customPaper, lang)}).`
          : `فایل PDF (${formatPaperSizeLabel(paperSize, orientation, customPaper, lang)}) دانلود شد.`
      );
    } catch {
      showToast(isEn ? 'Failed to generate PDF.' : 'خطا در تولید فایل PDF.');
    } finally {
      setIsExporting(null);
    }
  };

  const handleDocx = async () => {
    if (!unlocked) {
      promptUnlockCheckout();
      return;
    }
    setIsExporting('docx');
    try {
      await downloadContractAsDocx({
        title: customTitle,
        trackingCode,
        dateLabel,
        tags: selectedTags.map((t) => localizeTag(t, lang)),
        partyOneRole: activeTemplate.partyOneRole,
        partyOneName,
        partyOneId,
        partyTwoRole: activeTemplate.partyTwoRole,
        partyTwoName,
        partyTwoId,
        clauses: resolvedClauses,
        filename: `deskoplus-${trackingCode}-${activeTemplate.id}.docx`,
        lang,
        paperSize,
        orientation,
        customPaper,
        logoUrl: effectiveLogo,
        party1SigUrl: party1Sig,
        party2SigUrl: party2Sig,
      });
      showToast(
        isEn
          ? 'Standard Microsoft Word (.docx) file downloaded.'
          : 'فایل Word (.docx) استاندارد با موفقیت دانلود شد.'
      );
    } catch {
      showToast(isEn ? 'Failed to build Word document.' : 'خطا در تولید فایل Word.');
    } finally {
      setIsExporting(null);
    }
  };

  const handlePrint = () => {
    if (!unlocked) {
      promptUnlockCheckout();
      return;
    }
    window.print();
  };

  const handleArchiveSave = () => {
    saveDocumentToUser({
      id: `doc-${Date.now()}`,
      templateId: activeTemplate.id,
      title: customTitle,
      trackingCode,
      createdAt: dateLabel,
      values: fieldValues,
      clauses: resolvedClauses,
    });
  };

  const steps: { id: StudioStep; title: string; short: string }[] = isEn
    ? [
        { id: 1, title: 'Template & Details', short: 'Details' },
        { id: 2, title: 'Desk & Signatures', short: 'Desk & Sign' },
        { id: 3, title: 'Preview, Export & Print', short: 'Export' },
      ]
    : [
        { id: 1, title: 'انتخاب قالب و تکمیل اطلاعات', short: 'اطلاعات سند' },
        { id: 2, title: 'تنظیم برگه روی میز و امضا', short: 'میز کار و امضا' },
        { id: 3, title: 'پیش‌نمایش نهایی، دانلود و چاپ', short: 'خروجی نهایی' },
      ];

  const NextArrow = isEn ? ArrowRight : ArrowLeft;
  const PrevArrow = isEn ? ArrowLeft : ArrowRight;

  return (
    <section
      id="studio"
      ref={studioTopRef}
      className="scroll-mt-24 py-12 sm:py-16 border-t border-slate-200/70 dark:border-slate-800/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Section Title & Clean 3-Step Wizard Progress Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#0F1E3D] dark:text-blue-300 mb-1">
              {isEn ? 'DeskoPlus Contract & Document Builder' : 'قراردادساز و تنظیم اسناد رسمی دسکو پلاس'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {isEn ? 'Step-by-Step Document Studio' : 'تنظیم گام‌به‌گام سند روی میز کار'}
            </h2>
          </div>

          <nav
            aria-label={isEn ? 'Document setup steps' : 'مراحل تنظیم سند'}
            className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl liquid-glass-card"
          >
            {steps.map((st) => {
              const isActive = currentStep === st.id;
              const isCompleted = currentStep > st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => goToStep(st.id)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                    isActive
                      ? 'bg-[#0F1E3D] text-white'
                      : isCompleted
                        ? 'text-[#0F1E3D] dark:text-blue-300 bg-slate-50/80 dark:bg-[#0E1525]'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : isCompleted
                          ? 'bg-[#0F1E3D]/10 text-[#0F1E3D] dark:bg-blue-400/20 dark:text-blue-200'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {isCompleted ? <Check className="w-3 h-3" /> : formatLocaleDigits(st.id, lang)}
                  </span>
                  <span className="hidden sm:inline truncate">{st.title}</span>
                  <span className="sm:hidden truncate">{st.short}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* ============================================================
            STEP 1: TEMPLATE SELECTION & FOCUSED FORM INPUTS
        ============================================================ */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {isEn ? '1. Select Contract or Document Template' : '۱. انتخاب نوع قرارداد یا سند'}
                </span>
                <div
                  role="tablist"
                  aria-label={isEn ? 'Contract template categories' : 'دسته‌بندی قالب‌های قرارداد'}
                  className="flex flex-wrap items-center gap-1 p-1 rounded-xl liquid-glass-card"
                >
                  {(isEn
                    ? [
                        { id: 'all', label: 'All Docs' },
                        { id: 'legal', label: 'Legal & Property' },
                        { id: 'business', label: 'Business' },
                        { id: 'admin', label: 'Admin & Finance' },
                      ]
                    : [
                        { id: 'all', label: 'همه اسناد' },
                        { id: 'legal', label: 'حقوقی و ملکی' },
                        { id: 'business', label: 'کسب‌وکار' },
                        { id: 'admin', label: 'اداری و مالی' },
                      ]
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={categoryFilter === tab.id}
                      onClick={() => setCategoryFilter(tab.id as 'all' | ContractCategory)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        categoryFilter === tab.id
                          ? 'bg-[#0F1E3D] text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1E293B]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {filteredTemplates.map((tpl) => {
                  const Icon = getCategoryIcon(tpl.category);
                  const active = tpl.id === activeTemplate.id;
                  const tplUnlocked = isTemplateUnlocked(tpl.id);
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onMouseMove={handleSheenMouseMove}
                      onClick={() => setSelectedTemplateId(tpl.id)}
                      className={`sheen-card ${isEn ? 'text-left' : 'text-right'} p-3.5 rounded-2xl transition-all cursor-pointer flex items-center gap-3 ${
                        active
                          ? 'border-2 border-[#0F1E3D] dark:border-blue-400 bg-white dark:bg-[#182238] shadow-sm'
                          : 'liquid-glass-card hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          active
                            ? 'bg-[#0F1E3D] text-white'
                            : 'bg-slate-50 dark:bg-[#0E1525] border border-slate-200 dark:border-slate-700 text-[#0F1E3D] dark:text-slate-200'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                            {tpl.title}
                          </h3>
                          <span className="text-[11px] font-semibold tabular-nums shrink-0 text-slate-500 dark:text-slate-400">
                            {tpl.isFree || tpl.priceToman === 0
                              ? isEn
                                ? 'Free'
                                : 'رایگان'
                              : tplUnlocked
                                ? isEn
                                  ? 'Unlocked'
                                  : 'بازشده'
                                : isEn
                                  ? `${tpl.priceToman.toLocaleString('en-US')} T`
                                  : `${tpl.priceToman.toLocaleString('fa-IR')} ت`}
                          </span>
                        </div>
                        <p className="text-[11px] mt-0.5 text-slate-500 dark:text-slate-400 truncate">
                          {tpl.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clean Focused Liquid Glass Form Card */}
            <div className="rounded-3xl liquid-glass-card p-5 sm:p-7 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                    {isEn
                      ? `2. Parties & Terms — ${activeTemplate.title}`
                      : `۲. مشخصات و مفاد «${activeTemplate.title}»`}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {isEn
                      ? 'Complete the parties and clauses below, then continue to the studio desk'
                      : 'اطلاعات طرفین و بندها را تکمیل کنید و به میز کار بروید'}
                  </p>
                </div>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                  {unlocked
                    ? isEn
                      ? 'Active Template'
                      : 'قالب فعال'
                    : isEn
                      ? `Final export fee: ${activeTemplate.priceToman.toLocaleString('en-US')} Toman`
                      : `هزینه فایل نهایی: ${activeTemplate.priceToman.toLocaleString('fa-IR')} تومان`}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="sm:col-span-2 lg:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                    {isEn ? 'Document Title on Letterhead' : 'عنوان سند روی سربرگ'}
                  </label>
                  <input
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                    {isEn ? 'Document Date' : 'تاریخ تنظیم سند'}
                  </label>
                  <input
                    type="text"
                    value={dateLabel}
                    onChange={(e) => setDateLabel(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white tabular-nums focus:outline-none focus:border-[#0F1E3D]"
                  />
                </div>

                {activeTemplate.fields.map((field) => {
                  const val = fieldValues[field.key] ?? '';
                  const wordsPreview =
                    field.isCurrency && val
                      ? isEn
                        ? numberToEnglishWords(val, 'toman')
                        : numberToPersianWords(val, 'toman')
                      : '';
                  const isWide =
                    field.key.includes('Address') ||
                    field.key.includes('Spec') ||
                    field.key.includes('Scope') ||
                    field.key.includes('Summary') ||
                    field.key.includes('Agenda') ||
                    field.key.includes('Body') ||
                    field.key.includes('Subject');

                  return (
                    <div key={field.key} className={isWide ? 'sm:col-span-2' : ''}>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                        {field.label}
                      </label>
                      <input
                        type="text"
                        value={val}
                        placeholder={field.placeholder}
                        onChange={(e) =>
                          setFieldValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                        }
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white tabular-nums focus:outline-none focus:border-[#0F1E3D]"
                      />
                      {wordsPreview && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                          {isEn ? `In words: ${wordsPreview}` : `به حروف: ${wordsPreview}`}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Optional Extras Row: Logo, Tags, Custom Clause */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-4 space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {isEn ? 'Business Logo (Optional)' : 'لوگوی کسب‌وکار (اختیاری)'}
                  </label>
                  <label className="flex items-center justify-center gap-2 w-full rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] px-3 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] cursor-pointer">
                    <ImagePlus className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300" />
                    <span>
                      {businessLogoUrl
                        ? isEn
                          ? 'Change Business Logo'
                          : 'تغییر تصویر لوگو'
                        : isEn
                          ? 'Upload Business Logo'
                          : 'بارگذاری تصویر لوگو'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="lg:col-span-8 space-y-2">
                  <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {isEn ? 'Header Stamp Tags (Optional)' : 'برچسب‌های سربرگ (اختیاری)'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {AVAILABLE_HEADER_TAGS.map((tag) => {
                      const selected = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => handleToggleTag(tag)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                              : 'bg-[#F8FAFC] dark:bg-[#0E1525] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {localizeTag(tag, lang)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-12 space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {isEn ? 'Add Custom Clause or Condition' : 'افزودن بند یا شرط اختصاصی جدید'}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newClauseText}
                      onChange={(e) => setNewClauseText(e.target.value)}
                      placeholder={
                        isEn
                          ? 'e.g., Title transfer fees shall be shared equally between both parties...'
                          : 'مثلاً: هزینه انتقال سند به صورت مساوی بین طرفین تقسیم می‌شود...'
                      }
                      className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D]"
                    />
                    <button
                      type="button"
                      onClick={handleAddClause}
                      className="btn-navy-tactile text-white px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{isEn ? 'Add Clause' : 'افزودن بند'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Step 1 Next Button */}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="btn-navy-tactile text-white font-bold text-sm px-6 py-3.5 rounded-xl flex items-center gap-2 cursor-pointer"
                >
                  <span>
                    {isEn ? 'Next: Paper Desk & Signatures' : 'مرحله بعدی: تنظیم برگه و امضا'}
                  </span>
                  <NextArrow className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 2: WOODEN DESK PAPER SIZING, ALIGNMENT & SIGNATURE PAD
        ============================================================ */}
        {currentStep === 2 && (
          <div className="space-y-5">
            <div className="rounded-2xl liquid-glass-card p-3.5 sm:p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <div
                    role="group"
                    aria-label={isEn ? 'Paper size selection' : 'انتخاب سایز کاغذ'}
                    className="flex flex-wrap items-center p-1 rounded-xl bg-[#F8FAFC] dark:bg-[#0E1525] border border-slate-200 dark:border-slate-800 gap-0.5"
                  >
                    {(
                      [
                        { id: 'A4', label: 'A4' },
                        { id: 'A3', label: 'A3' },
                        { id: 'A5', label: 'A5' },
                        { id: 'Letter', label: isEn ? 'Letter' : 'Letter (نامه)' },
                        { id: 'Custom', label: isEn ? 'Custom' : 'سایز دستی' },
                      ] as const
                    ).map((ps) => (
                      <button
                        key={ps.id}
                        type="button"
                        onClick={() => setPaperSize(ps.id)}
                        className={`px-2.5 py-1.5 rounded-lg font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          paperSize === ps.id
                            ? 'bg-[#0F1E3D] text-white'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                        }`}
                      >
                        {ps.label}
                      </button>
                    ))}
                  </div>

                  {/* Orientation */}
                  <div className="flex items-center p-1 rounded-xl bg-[#F8FAFC] dark:bg-[#0E1525] border border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setOrientation('portrait')}
                      className={`px-2.5 py-1.5 rounded-lg font-semibold cursor-pointer ${
                        orientation === 'portrait'
                          ? 'bg-[#0F1E3D] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isEn ? 'Portrait' : 'عمودی'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrientation('landscape')}
                      className={`px-2.5 py-1.5 rounded-lg font-semibold cursor-pointer ${
                        orientation === 'landscape'
                          ? 'bg-[#0F1E3D] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isEn ? 'Landscape' : 'افقی'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setWoodenDeskMode((v) => !v)}
                    className={`px-3 py-2 rounded-xl font-semibold border transition-colors cursor-pointer ${
                      woodenDeskMode
                        ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                        : 'bg-[#F8FAFC] dark:bg-[#0E1525] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {woodenDeskMode
                      ? isEn
                        ? 'Wooden Desk'
                        : 'نمای میز چوبی'
                      : isEn
                        ? 'Clean Canvas'
                        : 'صفحه سفید'}
                  </button>

                  {showStampBadge && (
                    <button
                      type="button"
                      onClick={centerStamp}
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] flex items-center gap-1.5 cursor-pointer"
                    >
                      <AlignCenter className="w-3.5 h-3.5 text-[#0F1E3D] dark:text-blue-300" />
                      <span>{isEn ? 'Center Stamp' : 'تراز وسط مهر'}</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setFullscreenOpen(true)}
                  className="px-3.5 py-2 rounded-xl border border-[#0F1E3D]/30 dark:border-blue-400/40 bg-white dark:bg-[#0E1525] text-[#0F1E3D] dark:text-blue-200 hover:bg-[#0F1E3D]/5 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                  <span>{isEn ? 'Fullscreen Preview' : 'پیش‌نمایش تمام‌صفحه'}</span>
                </button>
              </div>

              {paperSize === 'Custom' && (
                <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-bold text-slate-800 dark:text-slate-100">
                    {isEn ? 'Custom Dimensions:' : 'ابعاد دستی کاغذ:'}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <label htmlFor="custom-paper-w" className="text-slate-500">
                      {isEn ? 'Width:' : 'عرض:'}
                    </label>
                    <input
                      id="custom-paper-w"
                      type="number"
                      step={customPaper.unit === 'cm' ? '0.5' : '1'}
                      value={customPaper.width}
                      onChange={(e) => handleCustomDimChange('width', e.target.value)}
                      onBlur={normalizeCustomOnBlur}
                      className="w-20 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] px-2.5 py-1.5 text-xs font-bold tabular-nums text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="flex items-center gap-1.5">
                    <label htmlFor="custom-paper-h" className="text-slate-500">
                      {isEn ? 'Height:' : 'ارتفاع:'}
                    </label>
                    <input
                      id="custom-paper-h"
                      type="number"
                      step={customPaper.unit === 'cm' ? '0.5' : '1'}
                      value={customPaper.height}
                      onChange={(e) => handleCustomDimChange('height', e.target.value)}
                      onBlur={normalizeCustomOnBlur}
                      className="w-20 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] px-2.5 py-1.5 text-xs font-bold tabular-nums text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="flex items-center p-0.5 rounded-lg bg-[#F8FAFC] dark:bg-[#0E1525] border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => handleUnitChange('mm')}
                      className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                        customPaper.unit === 'mm'
                          ? 'bg-[#0F1E3D] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isEn ? 'mm' : 'میلی‌متر (mm)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUnitChange('cm')}
                      className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                        customPaper.unit === 'cm'
                          ? 'bg-[#0F1E3D] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isEn ? 'cm' : 'سانتی‌متر (cm)'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8">
                <div
                  className={`rounded-3xl p-3 sm:p-6 border transition-colors ${
                    woodenDeskMode
                      ? 'wooden-desk-surface border-[#8C6239]/35 dark:border-[#1E150F] shadow-inner'
                      : 'liquid-glass-card'
                  }`}
                >
                  <ScaledPaperFrame
                    paperSize={paperSize}
                    orientation={orientation}
                    customPaper={customPaper}
                  >
                    <DocumentSheet
                      dataTestId="contract-paper-sheet"
                      template={activeTemplate}
                      documentTitle={customTitle}
                      onChangeTitle={setCustomTitle}
                      trackingCode={trackingCode}
                      dateLabel={dateLabel}
                      tags={selectedTags}
                      siteTitle={settings.siteTitle}
                      logoUrl={effectiveLogo}
                      partyOneName={partyOneName}
                      partyOneId={partyOneId}
                      partyTwoName={partyTwoName}
                      partyTwoId={partyTwoId}
                      clauses={resolvedClauses}
                      rawClauses={customClauses}
                      onChangeRawClause={(idx, value) => {
                        const updated = [...customClauses];
                        updated[idx] = value;
                        setCustomClauses(updated);
                      }}
                      onDeleteClause={(idx) =>
                        setCustomClauses((prev) => prev.filter((_, i) => i !== idx))
                      }
                      party1Sig={party1Sig}
                      party2Sig={party2Sig}
                      paperSize={paperSize}
                      orientation={orientation}
                      customPaper={customPaper}
                      editable={true}
                      unlocked={true}
                      showStampBadge={showStampBadge}
                      stampPos={stampPos}
                      onStampPosChange={setStampPos}
                    />
                  </ScaledPaperFrame>
                </div>
              </div>

              <div className="lg:col-span-4 space-y-4">
                <div className="rounded-2xl liquid-glass-card p-4 space-y-4">
                  <div className="flex items-center justify-between text-xs pb-3 border-b border-slate-100 dark:border-slate-800">
                    <span className="font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                      {isEn ? `Tracking ID: ${trackingCode}` : `کد رهگیری: ${trackingCode}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTrackingCode(generateTrackingCode(lang))}
                      aria-label={isEn ? 'Generate new tracking ID' : 'تولید کد رهگیری جدید'}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#0F1E3D] flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>{isEn ? 'New ID' : 'کد جدید'}</span>
                    </button>
                  </div>

                  <label className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                    <span>
                      {isEn ? 'Show Digital Stamp Seal on Sheet' : 'نمایش مهر تایید دیجیتال روی برگه'}
                    </span>
                    <input
                      type="checkbox"
                      checked={showStampBadge}
                      onChange={(e) => setShowStampBadge(e.target.checked)}
                      className="accent-[#0F1E3D]"
                    />
                  </label>

                  <SignaturePad
                    partyOneRole={activeTemplate.partyOneRole}
                    partyTwoRole={activeTemplate.partyTwoRole}
                    onApplySignature={(party, url) => {
                      if (party === 'party1') setParty1Sig(url);
                      else setParty2Sig(url);
                      showToast(
                        isEn ? 'Signature placed onto the document.' : 'امضا با موفقیت روی سند درج شد.'
                      );
                    }}
                    party1Sig={party1Sig}
                    party2Sig={party2Sig}
                    onClearSavedSignature={(party) => {
                      if (party === 'party1') setParty1Sig('');
                      else setParty2Sig('');
                    }}
                  />

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {isEn
                      ? 'Drag the verification seal on the paper to trigger center alignment guides. Click any clause to edit inline.'
                      : 'مهر تاییدیه روی برگه را بکشید تا خط تراز وسط فعال شود. برای تغییر متن بندها، روی هر بند کلیک کنید.'}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="btn-navy-tactile w-full text-white font-bold text-sm py-3.5 px-5 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FileCheck2 className="w-4 h-4" />
                    <span>{isEn ? 'Confirm & Next Step' : 'تایید و مرحله بعدی'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="w-full py-3 px-4 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A29] text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <PrevArrow className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Previous: Edit Details' : 'مرحله قبلی: ویرایش اطلاعات'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 3: DISTRACTION-FREE FINAL SCREEN & EXPORTS
        ============================================================ */}
        {currentStep === 3 && (
          <div className="max-w-4xl mx-auto space-y-5">
            <div className="no-print rounded-2xl liquid-glass-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-[#0E1525] border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#0F1E3D] dark:text-blue-300 shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                    {isEn ? `${customTitle} is ready` : `${customTitle} آماده دریافت است`}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                    {isEn ? `Tracking ID: ${trackingCode}` : `کد رهگیری: ${trackingCode}`} ·{' '}
                    {formatPaperSizeLabel(paperSize, orientation, customPaper, lang)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFullscreenOpen(true)}
                  className="px-3.5 py-2 rounded-xl border border-[#0F1E3D]/30 dark:border-blue-400/40 bg-white dark:bg-[#0E1525] text-[#0F1E3D] dark:text-blue-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                  <span>{isEn ? 'Fullscreen' : 'پیش‌نمایش تمام‌صفحه'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleArchiveSave}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] flex items-center gap-1.5 cursor-pointer"
                >
                  <BookmarkCheck className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300" />
                  <span>{isEn ? 'Save to Archive' : 'ذخیره در بایگانی'}</span>
                </button>
              </div>
            </div>

            {!unlocked && (
              <div className="no-print rounded-2xl liquid-glass-card p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Lock className="w-5 h-5 text-[#0F1E3D] dark:text-blue-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {isEn
                        ? 'Preview ready — unlock to export watermark-free files'
                        : 'نسخه پیش‌نمایش آماده است — برای خروجی بدون واترمارک سند را باز کنید'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                      {isEn
                        ? `Single document unlock (${activeTemplate.priceToman.toLocaleString('en-US')} Toman) or Pro/Ultra pass`
                        : `خرید تکی این سند (${activeTemplate.priceToman.toLocaleString('fa-IR')} تومان) یا اشتراک پرو/اولترا`}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={promptUnlockCheckout}
                  className="btn-navy-tactile text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isEn ? 'Unlock & Export' : 'پرداخت و دریافت فایل نهایی'}
                </button>
              </div>
            )}

            <div className="rounded-3xl bg-slate-100/80 dark:bg-[#0E1525] border border-slate-200 dark:border-slate-800 p-4 sm:p-7">
              <ScaledPaperFrame
                paperSize={paperSize}
                orientation={orientation}
                customPaper={customPaper}
              >
                <DocumentSheet
                  id="printable-document-sheet"
                  sheetRef={finalSheetRef}
                  template={activeTemplate}
                  documentTitle={customTitle}
                  trackingCode={trackingCode}
                  dateLabel={dateLabel}
                  tags={selectedTags}
                  siteTitle={settings.siteTitle}
                  logoUrl={effectiveLogo}
                  partyOneName={partyOneName}
                  partyOneId={partyOneId}
                  partyTwoName={partyTwoName}
                  partyTwoId={partyTwoId}
                  clauses={resolvedClauses}
                  party1Sig={party1Sig}
                  party2Sig={party2Sig}
                  paperSize={paperSize}
                  orientation={orientation}
                  customPaper={customPaper}
                  editable={false}
                  unlocked={unlocked}
                  grayscale={printColorMode === 'bw'}
                  showStampBadge={showStampBadge}
                  stampPos={stampPos}
                />
              </ScaledPaperFrame>
            </div>

            <div className="no-print rounded-2xl liquid-glass-card p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    {isEn ? 'Print Color:' : 'حالت چاپ:'}
                  </span>
                  <div className="flex items-center p-1 rounded-xl bg-[#F8FAFC] dark:bg-[#0E1525] border border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setPrintColorMode('color')}
                      className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                        printColorMode === 'color'
                          ? 'bg-[#0F1E3D] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isEn ? 'Color' : 'رنگی'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrintColorMode('bw')}
                      className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                        printColorMode === 'bw'
                          ? 'bg-[#0F1E3D] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isEn ? 'B&W' : 'سیاه‌سفید'}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0F1E3D] dark:hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  <PrevArrow className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Back to Desk Editor' : 'مرحله قبلی: بازگشت به میز کار'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={isExporting !== null}
                  onClick={handleSaveGallery}
                  className="btn-navy-tactile text-white py-3.5 px-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ImageDown className="w-5 h-5" />
                  <span>
                    {isExporting === 'png'
                      ? isEn
                        ? 'Preparing PNG...'
                        : 'در حال آماده‌سازی...'
                      : isEn
                        ? 'Save PNG to Gallery'
                        : 'ذخیره در گالری'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isExporting !== null}
                  onClick={handleShare}
                  className="py-3.5 px-4 rounded-2xl font-bold text-sm border-2 border-[#0F1E3D] dark:border-blue-400 text-[#0F1E3D] dark:text-white bg-white dark:bg-[#0E1525] hover:bg-[#0F1E3D]/5 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Share2 className="w-5 h-5" />
                  <span>
                    {isExporting === 'share'
                      ? isEn
                        ? 'Sharing...'
                        : 'در حال اشتراک...'
                      : isEn
                        ? 'Share Document'
                        : 'اشتراک‌گذاری'}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  disabled={isExporting !== null}
                  onClick={handlePdf}
                  className="py-3 px-3 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] text-slate-800 dark:text-slate-100 hover:border-[#0F1E3D] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300" />
                  <span>
                    {isExporting === 'pdf'
                      ? isEn
                        ? 'Building PDF...'
                        : 'در حال ساخت PDF...'
                      : isEn
                        ? 'Download PDF'
                        : 'دانلود PDF'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isExporting !== null}
                  onClick={handleDocx}
                  className="py-3 px-3 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] text-slate-800 dark:text-slate-100 hover:border-[#0F1E3D] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300" />
                  <span>
                    {isExporting === 'docx'
                      ? isEn
                        ? 'Building Word...'
                        : 'در حال ساخت Word...'
                      : isEn
                        ? 'Download Word (.docx)'
                        : 'دانلود Word (.docx)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="py-3 px-3 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0E1525] text-slate-800 dark:text-slate-100 hover:border-[#0F1E3D] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300" />
                  <span>{isEn ? 'Print Directly' : 'چاپ با پرینتر'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <FullscreenPreviewModal
        isOpen={isFullscreenOpen}
        onClose={() => setFullscreenOpen(false)}
        template={activeTemplate}
        documentTitle={customTitle}
        trackingCode={trackingCode}
        dateLabel={dateLabel}
        tags={selectedTags}
        siteTitle={settings.siteTitle}
        logoUrl={effectiveLogo}
        partyOneName={partyOneName}
        partyOneId={partyOneId}
        partyTwoName={partyTwoName}
        partyTwoId={partyTwoId}
        clauses={resolvedClauses}
        party1Sig={party1Sig}
        party2Sig={party2Sig}
        paperSize={paperSize}
        orientation={orientation}
        customPaper={customPaper}
        unlocked={currentStep === 3 ? unlocked : true}
        grayscale={currentStep === 3 && printColorMode === 'bw'}
        showStampBadge={showStampBadge}
        stampPos={stampPos}
      />
    </section>
  );
};
