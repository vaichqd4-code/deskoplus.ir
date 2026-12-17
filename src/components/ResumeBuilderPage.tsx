import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  Check,
  Crown,
  Download,
  Eye,
  FileDown,
  FileImage,
  FileText,
  FolderKanban,
  Gauge,
  GraduationCap,
  ImagePlus,
  LayoutTemplate,
  Loader2,
  Lock,
  Minus,
  MousePointerClick,
  Palette,
  PenLine,
  Plus,
  Printer,
  QrCode,
  RotateCcw,
  Sparkles,
  Trash2,
  Type,
  UserCheck,
} from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import {
  computeResumeAtsScore,
  DEFAULT_RESUME_EN,
  DEFAULT_RESUME_FA,
  findResumeTemplate,
  normalizeResumeData,
  RESUME_ACCENT_SWATCHES,
  RESUME_TEMPLATES,
  ResumeData,
  ResumePaperSize,
  ResumePhotoShape,
  ResumeTemplateDef,
} from '../data/resumeTemplates';
import {
  downloadElementAsJpg,
  downloadElementAsPdf,
  downloadElementAsPng,
  downloadResumeAsDocx,
} from '../utils/exporters';
import { toPersianDigits } from '../utils/numberToPersianWords';
import { getEffectivePaperDimensionsMm } from '../utils/paperSizes';
import { ScaledPaperFrame } from './ScaledPaperFrame';
import { ResumeSheetView, ResumeTierMode } from './resume/ResumeSheetView';

const RESUME_DRAFT_STORAGE_KEY = 'deskoplus_resume_draft_v1';

type ResumeWizardStep = 1 | 2 | 3 | 4 | 5;

export const ResumeBuilderPage: React.FC = () => {
  const {
    lang,
    navigateTo,
    hasActiveTier,
    canExportResume,
    recordResumeGeneration,
    setCheckoutTarget,
    showToast,
    setPrintPortalState,
  } = useSanadino();

  const isEn = lang === 'en';
  const previewSheetRef = useRef<HTMLDivElement | null>(null);
  const editorColumnRef = useRef<HTMLDivElement | null>(null);
  const previewColumnRef = useRef<HTMLDivElement | null>(null);

  const [resume, setResume] = useState<ResumeData>(() => {
    try {
      const saved = localStorage.getItem(RESUME_DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ResumeData>;
        if (parsed && typeof parsed === 'object') {
          return normalizeResumeData(parsed, lang);
        }
      }
    } catch {
      // ignore storage errors
    }
    return lang === 'en' ? DEFAULT_RESUME_EN : DEFAULT_RESUME_FA;
  });

  const [activeStep, setActiveStep] = useState<ResumeWizardStep>(1);
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [manualEditMode, setManualEditMode] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [langInput, setLangInput] = useState('');
  const [isExporting, setIsExporting] = useState<'pdf' | 'jpg' | 'png' | 'docx' | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [printFallbackOpen, setPrintFallbackOpen] = useState(false);
  const [aiSectionTarget, setAiSectionTarget] = useState<'summary' | 'experience'>('summary');

  useEffect(() => {
    const onAfterPrint = () => {
      setIsPrinting(false);
      if (document.documentElement.dataset.activePrintPortal === 'resume') {
        delete document.documentElement.dataset.activePrintPortal;
      }
    };
    window.addEventListener('afterprint', onAfterPrint);
    return () => window.removeEventListener('afterprint', onAfterPrint);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(RESUME_DRAFT_STORAGE_KEY, JSON.stringify(resume));
    } catch {
      // ignore storage errors
    }
  }, [resume]);

  const selectedTemplate = useMemo(
    () => findResumeTemplate(resume.templateId),
    [resume.templateId]
  );

  const isUltra = hasActiveTier('ultra');
  const isPro = hasActiveTier('pro');
  const exportAccess = canExportResume(resume.id, selectedTemplate.isVip);

  const tierMode: ResumeTierMode = isUltra
    ? 'ultra'
    : exportAccess.allowed && isPro
      ? 'pro'
      : exportAccess.allowed
        ? 'single_unlocked'
        : 'free';

  const ats = useMemo(() => computeResumeAtsScore(resume, lang), [resume, lang]);
  const formatNum = (n: number) => (isEn ? String(n) : toPersianDigits(n));

  const wizardSteps: { id: ResumeWizardStep; labelFa: string; labelEn: string }[] = [
    { id: 1, labelFa: '۱. قالب و ابعاد', labelEn: '1. Design & Paper' },
    { id: 2, labelFa: '۲. هویت و عکس', labelEn: '2. Identity & Photo' },
    { id: 3, labelFa: '۳. سوابق و مهارت', labelEn: '3. Experience & Skills' },
    { id: 4, labelFa: '۴. تحصیلات و پروژه', labelEn: '4. Education & Projects' },
    { id: 5, labelFa: '۵. ویرایش دستی و خروجی', labelEn: '5. Canvas, QR & Export' },
  ];

  const handleSelectTemplate = (tpl: ResumeTemplateDef) => {
    setResume((prev) => ({
      ...prev,
      templateId: tpl.id,
      accentColor: tpl.defaultAccent,
    }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setResume((prev) => ({ ...prev, photoDataUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSwitchResumeLang = (targetLang: 'fa' | 'en') => {
    setResume((prev) => {
      const isCurrentlyDefaultFa = prev.fullName === DEFAULT_RESUME_FA.fullName;
      const isCurrentlyDefaultEn = prev.fullName === DEFAULT_RESUME_EN.fullName;
      if (targetLang === 'en' && isCurrentlyDefaultFa) {
        return {
          ...DEFAULT_RESUME_EN,
          templateId: prev.templateId,
          accentColor: prev.accentColor,
          paperSize: prev.paperSize,
          orientation: prev.orientation,
          photoShape: prev.photoShape,
          qrEnabled: prev.qrEnabled,
          qrPlacement: prev.qrPlacement,
          photoDataUrl: prev.photoDataUrl,
        };
      }
      if (targetLang === 'fa' && isCurrentlyDefaultEn) {
        return {
          ...DEFAULT_RESUME_FA,
          templateId: prev.templateId,
          accentColor: prev.accentColor,
          paperSize: prev.paperSize,
          orientation: prev.orientation,
          photoShape: prev.photoShape,
          qrEnabled: prev.qrEnabled,
          qrPlacement: prev.qrPlacement,
          photoDataUrl: prev.photoDataUrl,
        };
      }
      return { ...prev, lang: targetLang };
    });
  };

  const handleResetSample = () => {
    const base = resume.lang === 'en' ? DEFAULT_RESUME_EN : DEFAULT_RESUME_FA;
    setManualEditMode(false);
    setResume({ ...base, id: `resume-${Date.now()}` });
    showToast(isEn ? 'Reset to clean sample resume.' : 'رزومه به نمونه استاندارد بازنشانی شد.');
  };

  const handleAddExperience = () => {
    setResume((prev) => ({
      ...prev,
      experiences: [
        ...prev.experiences,
        {
          id: `exp-${Date.now()}`,
          role: prev.lang === 'en' ? 'Role Title' : 'عنوان شغلی',
          company: prev.lang === 'en' ? 'Company Name' : 'نام شرکت یا سازمان',
          period: prev.lang === 'en' ? '2024 – Present' : '۱۴۰۳ تا اکنون',
          highlights:
            prev.lang === 'en'
              ? 'Delivered measurable project milestone (+25% impact).'
              : 'اجرای موفق پروژه و بهبود ۲۵٪ شاخص‌های عملکرد.',
        },
      ],
    }));
  };

  const handleAddEducation = () => {
    setResume((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          id: `edu-${Date.now()}`,
          degree: prev.lang === 'en' ? 'Degree / Certification' : 'مقطع و رشته تحصیلی',
          school: prev.lang === 'en' ? 'University / Institute' : 'نام دانشگاه یا موسسه',
          year: prev.lang === 'en' ? '2022' : '۱۴۰۱',
        },
      ],
    }));
  };

  const handleAddCourse = () => {
    setResume((prev) => ({
      ...prev,
      courses: [
        ...prev.courses,
        {
          id: `crs-${Date.now()}`,
          title: prev.lang === 'en' ? 'Specialized Certificate' : 'عنوان دوره یا گواهینامه تخصصی',
          provider: prev.lang === 'en' ? 'Academy' : 'موسسه برگزارکننده',
          year: prev.lang === 'en' ? '2024' : '۱۴۰۳',
        },
      ],
    }));
  };

  const handleAddProject = () => {
    setResume((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        {
          id: `prj-${Date.now()}`,
          title: prev.lang === 'en' ? 'Key Project Name' : 'عنوان پروژه شاخص',
          roleOrStack: prev.lang === 'en' ? 'Lead · Architecture' : 'نقش و فناوری‌های کلیدی',
          year: prev.lang === 'en' ? '2024' : '۱۴۰۳',
          summary:
            prev.lang === 'en'
              ? 'Concise outcome achieved for client or product.'
              : 'شرح کوتاه دستاورد عددی و خروجی نهایی پروژه.',
        },
      ],
    }));
  };

  const handleAddSkill = () => {
    const clean = skillInput.trim();
    if (!clean) return;
    setResume((prev) => ({
      ...prev,
      skills: [...prev.skills, clean],
      skillLevels: { ...(prev.skillLevels || {}), [clean]: 85 },
    }));
    setSkillInput('');
  };

  const handleAddLanguage = () => {
    const clean = langInput.trim();
    if (!clean) return;
    setResume((prev) => ({ ...prev, languages: [...prev.languages, clean] }));
    setLangInput('');
  };

  const handleAddCustomBlock = (kind: 'text' | 'divider') => {
    setManualEditMode(true);
    setResume((prev) => ({
      ...prev,
      customBlocks: [
        ...(prev.customBlocks || []),
        kind === 'text'
          ? {
              id: `blk-${Date.now()}`,
              kind: 'text',
              text: prev.lang === 'en' ? 'Custom Highlight Note' : 'کادر متن دلخواه (قابل جابجایی و ویرایش)',
              xPct: 50,
              yPct: 86,
              widthPct: 48,
              bold: true,
              fontSizePx: 11,
              color: '#0F172A',
              align: prev.lang === 'en' ? 'left' : 'right',
              showBorder: true,
            }
          : {
              id: `div-${Date.now()}`,
              kind: 'divider',
              xPct: 50,
              yPct: 82,
              widthPct: 58,
              color: prev.accentColor || selectedTemplate.defaultAccent,
            },
      ],
    }));
  };

  const handlePromptUpgradeOrSingleUnlock = () => {
    if (exportAccess.reason === 'vip_template') {
      setCheckoutTarget({
        type: 'ultra',
        id: 'ultra',
        title: isEn
          ? 'DeskoPlus Ultra — All 10 Designer Templates (5 VIP) + Zero Branding'
          : 'اشتراک اولترا — بازگشایی تمام ۱۰ قالب رزومه (۵ طرح VIP) + حذف کامل واترمارک',
        priceToman: 590000,
        durationDays: 90,
      });
      return;
    }
    setCheckoutTarget({
      type: 'single_resume',
      id: resume.id,
      title: isEn
        ? `Clean Export: ${resume.fullName || 'Resume'} (No Watermark)`
        : `خروجی تمیز و بدون واترمارک رزومه (${resume.fullName || 'رزومه من'})`,
      priceToman: 99000,
    });
  };

  const handleExportPdf = async () => {
    if (!exportAccess.allowed) {
      handlePromptUpgradeOrSingleUnlock();
      return;
    }
    if (!previewSheetRef.current) return;
    setManualEditMode(false);
    setIsExporting('pdf');
    try {
      await downloadElementAsPdf(
        previewSheetRef.current,
        `${resume.fullName || 'resume'}-deskoplus`,
        resume.paperSize,
        resume.orientation,
        undefined,
        false,
        {
          paperSize: resume.paperSize,
          orientation: resume.orientation,
        }
      );
      recordResumeGeneration(resume.id);
      showToast(
        isEn ? 'Resume PDF downloaded cleanly!' : 'فایل PDF رزومه با کیفیت چاپ دانلود شد!'
      );
    } catch {
      showToast(
        isEn
          ? 'Could not generate PDF. Try Print -> Save as PDF.'
          : 'خطا در تولید PDF؛ می‌توانید از دکمه چاپ مستقیم استفاده کنید.'
      );
    } finally {
      setIsExporting(null);
    }
  };

  const handleExportImage = async (format: 'jpg' | 'png') => {
    if (!exportAccess.allowed) {
      handlePromptUpgradeOrSingleUnlock();
      return;
    }
    if (!previewSheetRef.current) return;
    setManualEditMode(false);
    setIsExporting(format);
    try {
      const captureOpts = {
        paperSize: resume.paperSize,
        orientation: resume.orientation,
      };
      if (format === 'jpg') {
        await downloadElementAsJpg(
          previewSheetRef.current,
          `${resume.fullName || 'resume'}-deskoplus`,
          false,
          captureOpts
        );
      } else {
        await downloadElementAsPng(
          previewSheetRef.current,
          `${resume.fullName || 'resume'}-deskoplus`,
          false,
          captureOpts
        );
      }
      recordResumeGeneration(resume.id);
      showToast(
        isEn
          ? `Resume exported as clean ${format.toUpperCase()} image.`
          : `تصویر باکیفیت ${format.toUpperCase()} رزومه با موفقیت ذخیره شد.`
      );
    } catch {
      showToast(isEn ? 'Failed to export image.' : 'خطا در ذخیره تصویر رزومه.');
    } finally {
      setIsExporting(null);
    }
  };

  const handleExportDocx = async () => {
    if (!exportAccess.allowed) {
      handlePromptUpgradeOrSingleUnlock();
      return;
    }
    setManualEditMode(false);
    setIsExporting('docx');
    try {
      await downloadResumeAsDocx(
        resume,
        `${resume.fullName || 'resume'}-deskoplus`,
        !isUltra
      );
      recordResumeGeneration(resume.id);
      showToast(
        isEn
          ? 'Editable Word (.docx) resume downloaded!'
          : 'فایل Word (.docx) لایه‌باز رزومه با چیدمان راست‌به‌چپ دانلود شد!'
      );
    } catch {
      showToast(
        isEn ? 'Could not generate Word (.docx) file.' : 'خطا در تولید فایل Word (.docx).'
      );
    } finally {
      setIsExporting(null);
    }
  };

  const handlePrintResume = () => {
    if (!exportAccess.allowed) {
      handlePromptUpgradeOrSingleUnlock();
      return;
    }
    setManualEditMode(false);
    setPrintPortalState(null);
    setIsPrinting(true);
    document.documentElement.dataset.activePrintPortal = 'resume';

    const { widthMm, heightMm } = getEffectivePaperDimensionsMm(
      resume.paperSize,
      resume.orientation
    );
    const styleId = 'deskoplus-dynamic-page-style';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    const orientToken = resume.orientation === 'landscape' ? ' landscape' : '';
    styleEl.textContent = `@media print { @page { size: ${widthMm}mm ${heightMm}mm${orientToken}; margin: 5mm; } }`;
    recordResumeGeneration(resume.id);

    const runPrint = async () => {
      try {
        if (document.fonts && typeof document.fonts.ready?.then === 'function') {
          await Promise.race([
            document.fonts.ready,
            new Promise<void>((r) => window.setTimeout(r, 400)),
          ]);
        }
      } catch {
        // ignore font wait errors
      }
      await new Promise<void>((r) =>
        requestAnimationFrame(() => requestAnimationFrame(() => window.setTimeout(r, 90)))
      );
      try {
        window.print();
        showToast(
          isEn
            ? 'System print dialog sent. If no printer is attached, choose Save as PDF.'
            : 'دستور چاپ سیستمی ارسال شد؛ در صورت نبود پرینتر گزینه Save as PDF را انتخاب کنید.'
        );
      } catch {
        showToast(
          isEn
            ? 'Direct print dialog was blocked in this frame — download the Print-Ready PDF below.'
            : 'پنجره چاپ مستقیم در این پیش‌نمایش محدود است؛ فایل PDF آماده چاپ را مستقیماً دانلود کنید.'
        );
      } finally {
        setPrintFallbackOpen(true);
        window.setTimeout(() => {
          setIsPrinting(false);
          if (document.documentElement.dataset.activePrintPortal === 'resume') {
            delete document.documentElement.dataset.activePrintPortal;
          }
        }, 1600);
      }
    };
    void runPrint();
  };

  const NextIcon = isEn ? ArrowRight : ArrowLeft;
  const PrevIcon = isEn ? ArrowLeft : ArrowRight;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-5">
      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigateTo({ name: 'home' }, 'utilities')}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A29] text-xs sm:text-sm font-bold text-[#0F1E3D] dark:text-slate-100 hover:border-[#0F1E3D] cursor-pointer"
          >
            {isEn ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            <span>{isEn ? 'Back' : 'بازگشت'}</span>
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white">
                {isEn ? 'Pro 5-Step ATS Resume Studio' : 'رزومه‌ساز ۵ مرحله‌ای و گرافیکی دسکو پلاس'}
              </h1>
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-700 dark:text-amber-300">
                <Sparkles className="w-3 h-3" />
                <span>{isEn ? '10 Designer Templates' : '۱۰ قالب حرفه‌ای'}</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isEn
                ? '10 SVG designer layouts · A4/A5/A3 · Direct canvas editing · Clean PDF/JPG · AI Polish (Coming Soon)'
                : '۱۰ قالب گرافیکی · سایزهای A4/A5/A3 · ویرایش مستقیم روی برگه · خروجی PDF و گالری · دستیار AI (به‌زودی)'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A29] tabular-nums">
            {isUltra
              ? isEn
                ? 'Ultra: Unlimited · Zero Branding'
                : 'اشتراک اولترا: نامحدود · بدون برندینگ'
              : isPro
                ? isEn
                  ? `Pro Quota: ${exportAccess.remainingThisMonth}/3 left`
                  : `سهمیه پرو: ${formatNum(exportAccess.remainingThisMonth)} از ۳ ماهانه`
                : isEn
                  ? 'Free Preview · Unlock 99,000 T'
                  : 'پیش‌نمایش رایگان · خروجی تمیز ۹۹٬۰۰۰ ت'}
          </div>

          <button
            type="button"
            onClick={handleExportPdf}
            disabled={isExporting !== null}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F1E3D] hover:bg-[#183163] text-white text-xs sm:text-sm font-bold shadow-sm cursor-pointer disabled:opacity-60"
          >
            {isExporting === 'pdf' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : exportAccess.allowed ? (
              <FileDown className="w-4 h-4" />
            ) : (
              <Lock className="w-4 h-4 text-amber-300" />
            )}
            <span>
              {isExporting === 'pdf'
                ? isEn
                  ? 'Preparing file...'
                  : 'در حال آماده‌سازی فایل...'
                : exportAccess.allowed
                  ? isEn
                    ? 'Download PDF'
                    : 'دانلود PDF تمیز'
                  : isEn
                    ? 'Unlock Clean PDF'
                    : 'خروجی تمیز PDF'}
            </span>
          </button>

          <button
            type="button"
            onClick={handlePrintResume}
            disabled={isPrinting}
            data-testid="resume-top-print-btn"
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A29] text-slate-800 dark:text-slate-100 hover:border-[#0F1E3D] text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-70"
          >
            {isPrinting ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#0F1E3D] dark:text-sky-400" />
            ) : (
              <Printer className="w-4 h-4" />
            )}
            <span>
              {isPrinting
                ? isEn
                  ? 'Preparing Print...'
                  : 'در حال آماده‌سازی چاپ...'
                : isEn
                  ? `Print ${resume.paperSize}`
                  : `چاپ ${resume.paperSize}`}
            </span>
          </button>
        </div>
      </div>

      {/* 5-Step Interactive Stepper Bar */}
      <nav
        aria-label={isEn ? 'Resume builder steps' : 'مراحل ساخت رزومه'}
        className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 p-1.5 rounded-2xl liquid-glass-card border border-slate-200 dark:border-slate-800"
      >
        {wizardSteps.map((st) => {
          const isActive = activeStep === st.id;
          return (
            <button
              key={st.id}
              type="button"
              data-testid={`resume-step-${st.id}`}
              onClick={() => {
                setActiveStep(st.id);
                setMobileTab('edit');
              }}
              aria-current={isActive ? 'step' : undefined}
              className={`min-h-[42px] px-2.5 py-2 rounded-xl text-[11px] sm:text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                isActive
                  ? 'bg-[#0F1E3D] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <span className="truncate">{isEn ? st.labelEn : st.labelFa}</span>
            </button>
          );
        })}
      </nav>

      {/* Permanently Sticky Top Settings & Sheet Preview Switcher */}
      <div
        data-testid="resume-sticky-action-bar"
        style={{ top: 'var(--desko-header-height, 56px)' }}
        className="sticky z-40 grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white/95 dark:bg-[#0D1322]/95 backdrop-blur-md shadow-sm"
      >
        <button
          type="button"
          data-testid="sticky-settings-btn"
          onClick={() => {
            setMobileTab('edit');
            window.setTimeout(() => {
              editorColumnRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 30);
          }}
          className={`min-h-[44px] flex items-center justify-center gap-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
            mobileTab === 'edit'
              ? 'bg-[#0F1E3D] text-white shadow-xs'
              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <PenLine className="w-4 h-4 shrink-0" />
          <span>{isEn ? 'Settings' : 'تنظیمات'}</span>
        </button>
        <button
          type="button"
          data-testid="sticky-preview-btn"
          onClick={() => {
            setMobileTab('preview');
            window.setTimeout(() => {
              previewColumnRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 30);
          }}
          className={`min-h-[44px] flex items-center justify-center gap-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
            mobileTab === 'preview'
              ? 'bg-[#0F1E3D] text-white shadow-xs'
              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Eye className="w-4 h-4 shrink-0" />
          <span>{isEn ? 'Sheet Preview' : 'پیش‌نمایش برگه'}</span>
        </button>
      </div>

      {printFallbackOpen && (
        <div
          data-testid="resume-print-fallback-banner"
          className="rounded-2xl border border-sky-300 dark:border-sky-800 bg-sky-50/90 dark:bg-sky-950/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
        >
          <div className="space-y-0.5 text-slate-800 dark:text-slate-100">
            <p className="font-extrabold">
              {isEn
                ? 'No printer detected or embedded preview blocked native print?'
                : 'اگر پرینتر متصل نیست یا پنجره چاپ در مرورگر باز نشد:'}
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-300">
              {isEn
                ? 'Click Save Print-Ready PDF below, or use Ctrl+P (Desktop) / Share -> Print -> Save as PDF (Mobile).'
                : 'می‌توانید همین الان PDF آماده چاپ را مستقیم ذخیره کنید یا در مرورگر از Ctrl+P (ویندوز/مک) یا دکمه Share ← Print (موبایل) استفاده نمایید.'}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={isExporting !== null}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F1E3D] hover:bg-[#183163] text-white font-bold cursor-pointer"
            >
              {isExporting === 'pdf' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>{isEn ? 'Save Print-Ready PDF' : 'دانلود PDF آماده چاپ'}</span>
            </button>
            <button
              type="button"
              onClick={() => setPrintFallbackOpen(false)}
              className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold cursor-pointer"
            >
              {isEn ? 'Dismiss' : 'بستن'}
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* WIZARD EDITOR COLUMN */}
        <div
          ref={editorColumnRef}
          className={`lg:col-span-5 min-w-0 space-y-4 scroll-mt-28 ${
            mobileTab === 'preview' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* STEP 1: DESIGNER TEMPLATES (10), COLORS, PAPER SIZE & ORIENTATION */}
          {activeStep === 1 && (
            <div className="liquid-glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <LayoutTemplate className="w-4 h-4 text-[#0F1E3D] dark:text-sky-400" />
                  <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {isEn ? '10 Designer Templates (5 VIP)' : '۱۰ قالب گرافیکی حرفه‌ای (۵ طرح VIP)'}
                  </h2>
                </div>
                <div className="flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-[#0D1322]">
                  <button
                    type="button"
                    onClick={() => handleSwitchResumeLang('fa')}
                    className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                      resume.lang === 'fa'
                        ? 'bg-[#0F1E3D] text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    فارسی RTL
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchResumeLang('en')}
                    className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                      resume.lang === 'en'
                        ? 'bg-[#0F1E3D] text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    English LTR
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {RESUME_TEMPLATES.map((tpl) => {
                  const active = resume.templateId === tpl.id;
                  const locked = tpl.isVip && !isUltra;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      data-testid={`resume-tpl-${tpl.id}`}
                      onClick={() => handleSelectTemplate(tpl)}
                      className={`min-h-[58px] text-start p-2.5 rounded-xl border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#0F1E3D] dark:border-blue-400 bg-blue-50/70 dark:bg-blue-950/35'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="flex items-center gap-1.5 min-w-0">
                          <span
                            className="w-3 h-3 rounded-full shrink-0 border border-black/10"
                            style={{ backgroundColor: tpl.defaultAccent }}
                          />
                          <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {isEn ? tpl.nameEn : tpl.nameFa}
                          </span>
                        </span>
                        {tpl.isVip && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-amber-600 dark:text-amber-300 shrink-0">
                            {locked ? <Lock className="w-3 h-3" /> : <Crown className="w-3 h-3" />}
                            <span>VIP</span>
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-1">
                        {isEn ? tpl.descEn : tpl.descFa}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Accent Palette */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <Palette className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Primary Accent' : 'رنگ اصلی قالب'}</span>
                </span>
                <div className="flex items-center gap-1.5">
                  {RESUME_ACCENT_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`Color ${hex}`}
                      onClick={() => setResume((prev) => ({ ...prev, accentColor: hex }))}
                      className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                        resume.accentColor.toLowerCase() === hex.toLowerCase()
                          ? 'scale-110 border-slate-900 dark:border-white'
                          : 'border-white dark:border-slate-700'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <label className="inline-flex items-center cursor-pointer ms-1">
                    <input
                      type="color"
                      value={resume.accentColor}
                      onChange={(e) =>
                        setResume((prev) => ({ ...prev, accentColor: e.target.value }))
                      }
                      className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                    />
                  </label>
                </div>
              </div>

              {/* Paper Size & Orientation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    {isEn ? 'Paper Size' : 'سایز کاغذ'}
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['A4', 'A5', 'A3'] as ResumePaperSize[]).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setResume((p) => ({ ...p, paperSize: sz }))}
                        className={`min-h-[38px] rounded-xl text-xs font-bold border cursor-pointer ${
                          resume.paperSize === sz
                            ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                            : 'bg-white dark:bg-[#0D1322] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    {isEn ? 'Orientation' : 'جهت برگه'}
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['portrait', 'landscape'] as const).map((or) => (
                      <button
                        key={or}
                        type="button"
                        onClick={() => setResume((p) => ({ ...p, orientation: or }))}
                        className={`min-h-[38px] rounded-xl text-xs font-bold border cursor-pointer ${
                          resume.orientation === or
                            ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                            : 'bg-white dark:bg-[#0D1322] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {or === 'portrait'
                          ? isEn
                            ? 'Portrait'
                            : 'عمودی'
                          : isEn
                            ? 'Landscape'
                            : 'افقی'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: IDENTITY, PHOTO SHAPE, SUMMARY & AI COMING SOON */}
          {activeStep === 2 && (
            <div className="space-y-4">
              <div className="liquid-glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {isEn ? 'Personal Info & Avatar Shape' : 'مشخصات فردی، عکس و خلاصه حرفه‌ای'}
                  </h2>
                  <button
                    type="button"
                    onClick={handleResetSample}
                    className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Sample' : 'بازنشانی نمونه'}</span>
                  </button>
                </div>

                {/* Photo upload & Photo shape selector */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-50/80 dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <label className="min-h-[40px] inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-[#0F1E3D] text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
                      <ImagePlus className="w-4 h-4" />
                      <span>{isEn ? 'Upload Photo' : 'آپلود عکس'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                    {resume.photoDataUrl && (
                      <button
                        type="button"
                        onClick={() => setResume((prev) => ({ ...prev, photoDataUrl: '' }))}
                        className="min-h-[38px] inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Remove' : 'حذف'}</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    {(
                      [
                        { id: 'circle', fa: 'دایره', en: 'Circle' },
                        { id: 'square', fa: 'مربع', en: 'Square' },
                        { id: 'diamond', fa: 'لوزی', en: 'Diamond' },
                      ] as { id: ResumePhotoShape; fa: string; en: string }[]
                    ).map((sp) => (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => setResume((p) => ({ ...p, photoShape: sp.id }))}
                        className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                          resume.photoShape === sp.id
                            ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                            : 'bg-white dark:bg-[#131A29] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {isEn ? sp.en : sp.fa}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={resume.fullName}
                    onChange={(e) => setResume((p) => ({ ...p, fullName: e.target.value }))}
                    placeholder={isEn ? 'Full Name' : 'نام و نام خانوادگی'}
                    className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs sm:text-sm text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={resume.jobTitle}
                    onChange={(e) => setResume((p) => ({ ...p, jobTitle: e.target.value }))}
                    placeholder={isEn ? 'Target Job Title' : 'عنوان شغلی هدف'}
                    className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs sm:text-sm text-slate-900 dark:text-white"
                  />
                  <input
                    type="tel"
                    inputMode="tel"
                    dir="ltr"
                    value={resume.phone}
                    onChange={(e) => setResume((p) => ({ ...p, phone: e.target.value }))}
                    placeholder={isEn ? 'Phone Number' : 'شماره تماس'}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs sm:text-sm text-left tabular-nums text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D]"
                  />
                  <input
                    type="email"
                    dir="ltr"
                    value={resume.email}
                    onChange={(e) => setResume((p) => ({ ...p, email: e.target.value }))}
                    placeholder={isEn ? 'Email Address' : 'ایمیل معتبر'}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs sm:text-sm text-left text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D]"
                  />
                  <input
                    type="text"
                    value={resume.location}
                    onChange={(e) => setResume((p) => ({ ...p, location: e.target.value }))}
                    placeholder={isEn ? 'City / Country' : 'شهر و موقعیت مکانی'}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D]"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    value={resume.website}
                    onChange={(e) => setResume((p) => ({ ...p, website: e.target.value }))}
                    placeholder={isEn ? 'LinkedIn / Website' : 'لینکدین یا وب‌سایت'}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs sm:text-sm text-left text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D]"
                  />
                </div>

                <input
                  type="text"
                  dir="ltr"
                  value={resume.portfolioUrl}
                  onChange={(e) => setResume((p) => ({ ...p, portfolioUrl: e.target.value }))}
                  placeholder={isEn ? 'Portfolio / QR Link URL' : 'لینک پورتفولیو برای بارکد QR'}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs sm:text-sm text-left text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D]"
                />

                <textarea
                  rows={3}
                  value={resume.summary}
                  onChange={(e) => setResume((p) => ({ ...p, summary: e.target.value }))}
                  placeholder={isEn ? 'Concise professional summary...' : 'خلاصه سوابق و توانمندی‌های کلیدی...'}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs sm:text-sm text-slate-900 dark:text-white leading-relaxed"
                />
              </div>

              {/* AI Resume Polisher (Disabled Coming Soon Gate) */}
              <div className="liquid-glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 opacity-90">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                    <h2 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                      {isEn ? 'AI Resume Polisher' : 'بازنویسی هوشمند رزومه با AI'}
                    </h2>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10.5px] font-extrabold">
                    {isEn ? 'Coming Soon' : 'به‌زودی'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isEn
                    ? 'The AI Resume Polisher will be activated soon in DeskoPlus Ultra.'
                    : 'دستیار هوشمند به زودی در پلن اولترا فعال می‌شود.'}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={aiSectionTarget}
                    disabled
                    aria-disabled="true"
                    onChange={(e) =>
                      setAiSectionTarget(e.target.value === 'experience' ? 'experience' : 'summary')
                    }
                    className="min-h-[40px] flex-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#0D1322] text-xs font-semibold text-slate-500 dark:text-slate-400 cursor-not-allowed opacity-70"
                  >
                    <option value="summary">
                      {isEn ? 'Polish Professional Summary' : 'بهینه‌سازی خلاصه حرفه‌ای'}
                    </option>
                    <option value="experience">
                      {isEn ? 'Polish Work Experience' : 'بهینه‌سازی شرح سابقه شغلی'}
                    </option>
                  </select>
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    data-testid="resume-ai-coming-soon-btn"
                    title={
                      isEn
                        ? 'AI assistant will launch soon in Ultra'
                        : 'دستیار هوشمند به زودی در پلن اولترا فعال می‌شود'
                    }
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-300 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold cursor-not-allowed"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>{isEn ? 'به‌زودی · Soon' : 'به‌زودی'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: WORK EXPERIENCE + SKILLS SLIDERS + LANGUAGES */}
          {activeStep === 3 && (
            <div className="space-y-4">
              {/* Experiences */}
              <div className="liquid-glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-[#0F1E3D] dark:text-sky-400" />
                    <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {isEn ? 'Work Experience' : 'سوابق شغلی و دستاوردها'}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddExperience}
                    className="min-h-[38px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-[#0F1E3D] dark:text-blue-200 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Add Role' : 'افزودن سابقه'}</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {resume.experiences.map((exp, idx) => (
                    <div
                      key={exp.id}
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0D1322] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-500">
                          #{formatNum(idx + 1)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setResume((p) => ({
                              ...p,
                              experiences: p.experiences.filter((x) => x.id !== exp.id),
                            }))
                          }
                          className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                          aria-label="Remove experience"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={exp.role}
                          onChange={(e) =>
                            setResume((p) => ({
                              ...p,
                              experiences: p.experiences.map((x) =>
                                x.id === exp.id ? { ...x, role: e.target.value } : x
                              ),
                            }))
                          }
                          placeholder={isEn ? 'Job Title' : 'سمت شغلی'}
                          className="min-h-[40px] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A29] text-xs"
                        />
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) =>
                            setResume((p) => ({
                              ...p,
                              experiences: p.experiences.map((x) =>
                                x.id === exp.id ? { ...x, company: e.target.value } : x
                              ),
                            }))
                          }
                          placeholder={isEn ? 'Company' : 'شرکت'}
                          className="min-h-[40px] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A29] text-xs"
                        />
                      </div>
                      <input
                        type="text"
                        value={exp.period}
                        onChange={(e) =>
                          setResume((p) => ({
                            ...p,
                            experiences: p.experiences.map((x) =>
                              x.id === exp.id ? { ...x, period: e.target.value } : x
                            ),
                          }))
                        }
                        placeholder={isEn ? 'Date Period' : 'بازه زمانی (مثلاً ۱۴۰۰ تا ۱۴۰۳)'}
                        className="w-full min-h-[38px] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A29] text-xs"
                      />
                      <textarea
                        rows={2}
                        value={exp.highlights}
                        onChange={(e) =>
                          setResume((p) => ({
                            ...p,
                            experiences: p.experiences.map((x) =>
                              x.id === exp.id ? { ...x, highlights: e.target.value } : x
                            ),
                          }))
                        }
                        placeholder={isEn ? 'One achievement per line...' : 'هر دستاورد در یک خط...'}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A29] text-xs leading-relaxed"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Skills with Proficiency Sliders & Languages */}
              <div className="liquid-glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {isEn ? 'Skills, Proficiency Gauges & Languages' : 'مهارت‌ها (با سطح تسلط) و زبان‌ها'}
                </h2>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill();
                      }
                    }}
                    placeholder={isEn ? 'Add a skill & press Enter...' : 'افزودن مهارت جدید...'}
                    className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddSkill}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#0F1E3D] text-white text-xs font-bold cursor-pointer"
                  >
                    {isEn ? 'Add' : 'افزودن'}
                  </button>
                </div>

                <div className="space-y-2">
                  {resume.skills.map((skill, idx) => {
                    const level = Math.max(20, Math.min(100, resume.skillLevels?.[skill] ?? 85));
                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50/80 dark:bg-[#0D1322] border border-slate-200/70 dark:border-slate-800"
                      >
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate flex-1">
                          {skill}
                        </span>
                        <input
                          type="range"
                          min={20}
                          max={100}
                          step={5}
                          value={level}
                          onChange={(e) =>
                            setResume((p) => ({
                              ...p,
                              skillLevels: {
                                ...(p.skillLevels || {}),
                                [skill]: Number(e.target.value),
                              },
                            }))
                          }
                          aria-label={`Skill level for ${skill}`}
                          className="w-20 sm:w-24 accent-[#0F1E3D] cursor-pointer"
                        />
                        <span className="text-[11px] font-bold text-slate-500 tabular-nums w-9 text-end">
                          {isEn ? `${level}%` : `${toPersianDigits(level)}٪`}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setResume((p) => ({
                              ...p,
                              skills: p.skills.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                          aria-label={`Remove skill ${skill}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Languages */}
                <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={langInput}
                      onChange={(e) => setLangInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddLanguage();
                        }
                      }}
                      placeholder={
                        isEn ? 'Add language (e.g. English C1)' : 'افزودن زبان (مثلاً انگلیسی پیشرفته)'
                      }
                      className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddLanguage}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold cursor-pointer"
                    >
                      {isEn ? 'Add' : 'افزودن'}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {resume.languages.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setResume((p) => ({
                            ...p,
                            languages: p.languages.filter((_, i) => i !== idx),
                          }))
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      >
                        <span>{item}</span>
                        <span className="text-slate-400">×</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: EDUCATION, COURSES & SELECTED PROJECTS */}
          {activeStep === 4 && (
            <div className="space-y-4">
              {/* Education */}
              <div className="liquid-glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-[#0F1E3D] dark:text-sky-400" />
                    <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {isEn ? 'Academic Education' : 'سوابق تحصیلی'}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddEducation}
                    className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-[#0F1E3D] dark:text-blue-200 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Add Degree' : 'افزودن مدرک'}</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {resume.education.map((edu) => (
                    <div key={edu.id} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={(e) =>
                          setResume((p) => ({
                            ...p,
                            education: p.education.map((x) =>
                              x.id === edu.id ? { ...x, degree: e.target.value } : x
                            ),
                          }))
                        }
                        placeholder={isEn ? 'Degree' : 'مقطع و رشته'}
                        className="col-span-5 min-h-[38px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs"
                      />
                      <input
                        type="text"
                        value={edu.school}
                        onChange={(e) =>
                          setResume((p) => ({
                            ...p,
                            education: p.education.map((x) =>
                              x.id === edu.id ? { ...x, school: e.target.value } : x
                            ),
                          }))
                        }
                        placeholder={isEn ? 'University' : 'دانشگاه'}
                        className="col-span-4 min-h-[38px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs"
                      />
                      <input
                        type="text"
                        value={edu.year}
                        onChange={(e) =>
                          setResume((p) => ({
                            ...p,
                            education: p.education.map((x) =>
                              x.id === edu.id ? { ...x, year: e.target.value } : x
                            ),
                          }))
                        }
                        placeholder={isEn ? 'Year' : 'سال'}
                        className="col-span-2 min-h-[38px] px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setResume((p) => ({
                            ...p,
                            education: p.education.filter((x) => x.id !== edu.id),
                          }))
                        }
                        className="col-span-1 text-rose-500 flex justify-center cursor-pointer"
                        aria-label="Remove education"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Courses & Certifications */}
              <div className="liquid-glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {isEn ? 'Courses & Certifications' : 'دوره‌ها و گواهینامه‌ها'}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddCourse}
                    className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-[#0F1E3D] dark:text-blue-200 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Add Course' : 'افزودن دوره'}</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {(resume.courses || []).map((course) => (
                    <div key={course.id} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={course.title}
                        onChange={(e) =>
                          setResume((p) => ({
                            ...p,
                            courses: p.courses.map((c) =>
                              c.id === course.id ? { ...c, title: e.target.value } : c
                            ),
                          }))
                        }
                        placeholder={isEn ? 'Course Title' : 'نام دوره یا مدرک'}
                        className="col-span-5 min-h-[38px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs"
                      />
                      <input
                        type="text"
                        value={course.provider}
                        onChange={(e) =>
                          setResume((p) => ({
                            ...p,
                            courses: p.courses.map((c) =>
                              c.id === course.id ? { ...c, provider: e.target.value } : c
                            ),
                          }))
                        }
                        placeholder={isEn ? 'Provider' : 'موسسه'}
                        className="col-span-4 min-h-[38px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs"
                      />
                      <input
                        type="text"
                        value={course.year}
                        onChange={(e) =>
                          setResume((p) => ({
                            ...p,
                            courses: p.courses.map((c) =>
                              c.id === course.id ? { ...c, year: e.target.value } : c
                            ),
                          }))
                        }
                        placeholder={isEn ? 'Year' : 'سال'}
                        className="col-span-2 min-h-[38px] px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setResume((p) => ({
                            ...p,
                            courses: p.courses.filter((c) => c.id !== course.id),
                          }))
                        }
                        className="col-span-1 text-rose-500 flex justify-center cursor-pointer"
                        aria-label="Remove course"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Selected Projects */}
              <div className="liquid-glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FolderKanban className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {isEn ? 'Selected Projects' : 'پروژه‌ها و نمونه‌کارهای شاخص'}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddProject}
                    className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-[#0F1E3D] dark:text-blue-200 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Add Project' : 'افزودن پروژه'}</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {(resume.projects || []).map((proj) => (
                    <div
                      key={proj.id}
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0D1322] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={proj.title}
                          onChange={(e) =>
                            setResume((p) => ({
                              ...p,
                              projects: p.projects.map((x) =>
                                x.id === proj.id ? { ...x, title: e.target.value } : x
                              ),
                            }))
                          }
                          placeholder={isEn ? 'Project Title' : 'عنوان پروژه'}
                          className="flex-1 min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A29] text-xs font-bold"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setResume((p) => ({
                              ...p,
                              projects: p.projects.filter((x) => x.id !== proj.id),
                            }))
                          }
                          className="text-rose-500 p-1 cursor-pointer"
                          aria-label="Remove project"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-12 gap-2">
                        <input
                          type="text"
                          value={proj.roleOrStack}
                          onChange={(e) =>
                            setResume((p) => ({
                              ...p,
                              projects: p.projects.map((x) =>
                                x.id === proj.id ? { ...x, roleOrStack: e.target.value } : x
                              ),
                            }))
                          }
                          placeholder={isEn ? 'Role / Tech Stack' : 'نقش / ابزارها'}
                          className="col-span-9 min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A29] text-xs"
                        />
                        <input
                          type="text"
                          value={proj.year}
                          onChange={(e) =>
                            setResume((p) => ({
                              ...p,
                              projects: p.projects.map((x) =>
                                x.id === proj.id ? { ...x, year: e.target.value } : x
                              ),
                            }))
                          }
                          placeholder={isEn ? 'Year' : 'سال'}
                          className="col-span-3 min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A29] text-xs"
                        />
                      </div>
                      <input
                        type="text"
                        value={proj.summary}
                        onChange={(e) =>
                          setResume((p) => ({
                            ...p,
                            projects: p.projects.map((x) =>
                              x.id === proj.id ? { ...x, summary: e.target.value } : x
                            ),
                          }))
                        }
                        placeholder={isEn ? 'Outcome summary...' : 'خلاصه نتیجه و دستاورد...'}
                        className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A29] text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: MANUAL CANVAS EDIT, OPTIONAL QR TOGGLE & MULTI-FORMAT EXPORTS */}
          {activeStep === 5 && (
            <div className="space-y-4">
              {/* Manual Direct Canvas Editor & Floating Blocks */}
              <div className="liquid-glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MousePointerClick className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {isEn ? 'Direct On-Sheet Manual Edit Mode' : 'ویرایش دستی مستقیم روی برگه'}
                    </h2>
                  </div>
                  <button
                    type="button"
                    data-testid="toggle-manual-edit-btn"
                    onClick={() => setManualEditMode((v) => !v)}
                    className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                      manualEditMode
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {manualEditMode
                      ? isEn
                        ? 'Active ✓'
                        : 'فعال ✓'
                      : isEn
                        ? 'Enable'
                        : 'فعال‌سازی'}
                  </button>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {isEn
                    ? 'When enabled, click any heading or paragraph on the sheet to tweak size, color, bold, alignment, or drag custom notes and dividers.'
                    : 'با فعال کردن این حالت، روی هر متن در برگه کلیک کنید تا فونت، اندازه، رنگ و تراز آن را مستقیم تغییر دهید یا کادر متن آزاد و خط جداکننده بکشید.'}
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleAddCustomBlock('text')}
                    className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs font-bold text-slate-800 dark:text-slate-100 hover:border-[#0F1E3D] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Type className="w-3.5 h-3.5 text-sky-600" />
                    <span>{isEn ? '+ Free Text Box' : '+ کادر متن آزاد'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddCustomBlock('divider')}
                    className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs font-bold text-slate-800 dark:text-slate-100 hover:border-[#0F1E3D] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5 text-amber-600" />
                    <span>{isEn ? '+ Divider Line' : '+ خط جداکننده'}</span>
                  </button>
                </div>
              </div>

              {/* Optional Portfolio QR Code (OFF by default) */}
              <div className="liquid-glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <QrCode className="w-4 h-4 text-[#0F1E3D] dark:text-sky-400" />
                    <div>
                      <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {isEn ? 'Portfolio QR Code (Optional)' : 'بارکد QR پورتفولیو (اختیاری)'}
                      </h2>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isEn
                          ? 'Off by default. Turn on to place a scannable link.'
                          : 'به‌صورت پیش‌فرض خاموش است؛ در صورت نیاز فعال کنید.'}
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={resume.qrEnabled}
                    data-testid="resume-qr-toggle"
                    onChange={(e) => setResume((p) => ({ ...p, qrEnabled: e.target.checked }))}
                    className="accent-[#0F1E3D] w-4 h-4 cursor-pointer"
                  />
                </div>

                {resume.qrEnabled && (
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setResume((p) => ({ ...p, qrPlacement: 'sidebar' }))}
                      className={`min-h-[38px] rounded-xl text-xs font-bold border cursor-pointer ${
                        resume.qrPlacement === 'sidebar'
                          ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                          : 'bg-white dark:bg-[#0D1322] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {isEn ? 'Place in Sidebar' : 'نمایش در ستون کنار'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setResume((p) => ({ ...p, qrPlacement: 'replace-photo' }))}
                      className={`min-h-[38px] rounded-xl text-xs font-bold border cursor-pointer ${
                        resume.qrPlacement === 'replace-photo'
                          ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                          : 'bg-white dark:bg-[#0D1322] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {isEn ? 'Replace Photo Slot' : 'جایگزین کادر عکس'}
                    </button>
                  </div>
                )}
              </div>

              {/* Clean PDF, Word (.docx), Print & Gallery Image Export Deck */}
              <div className="liquid-glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Download className="w-4 h-4 text-emerald-600" />
                  <span>{isEn ? 'Export & Save to Gallery' : 'خروجی استاندارد و ذخیره در گالری'}</span>
                </h2>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleExportPdf}
                    disabled={isExporting !== null}
                    data-testid="resume-export-pdf-btn"
                    className="min-h-[44px] px-3 py-2 rounded-xl bg-[#0F1E3D] hover:bg-[#183163] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {isExporting === 'pdf' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <FileDown className="w-4 h-4" />
                    )}
                    <span>
                      {isExporting === 'pdf'
                        ? isEn
                          ? 'Preparing file...'
                          : 'در حال آماده‌سازی فایل...'
                        : isEn
                          ? 'Download PDF'
                          : 'دانلود PDF'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportDocx}
                    disabled={isExporting !== null}
                    data-testid="resume-export-docx-btn"
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-blue-200 dark:border-blue-800/70 bg-blue-50/70 dark:bg-blue-950/30 text-[#0F1E3D] dark:text-blue-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {isExporting === 'docx' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <FileText className="w-4 h-4 text-blue-600 dark:text-blue-300" />
                    )}
                    <span>
                      {isExporting === 'docx'
                        ? isEn
                          ? 'Preparing file...'
                          : 'در حال آماده‌سازی فایل...'
                        : isEn
                          ? 'Word (.docx)'
                          : 'دانلود Word (.docx)'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportImage('jpg')}
                    disabled={isExporting !== null}
                    data-testid="resume-export-jpg-btn"
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {isExporting === 'jpg' ? (
                      <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
                    ) : (
                      <FileImage className="w-4 h-4 text-amber-600" />
                    )}
                    <span>
                      {isExporting === 'jpg'
                        ? isEn
                          ? 'Preparing file...'
                          : 'در حال آماده‌سازی فایل...'
                        : isEn
                          ? 'Save JPG Gallery'
                          : 'ذخیره تصویر JPG'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportImage('png')}
                    disabled={isExporting !== null}
                    data-testid="resume-export-png-btn"
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {isExporting === 'png' ? (
                      <Loader2 className="w-4 h-4 animate-spin text-sky-600" />
                    ) : (
                      <FileImage className="w-4 h-4 text-sky-600" />
                    )}
                    <span>
                      {isExporting === 'png'
                        ? isEn
                          ? 'Preparing file...'
                          : 'در حال آماده‌سازی فایل...'
                        : isEn
                          ? 'Save PNG Image'
                          : 'ذخیره تصویر PNG'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintResume}
                    disabled={isPrinting}
                    data-testid="resume-export-print-btn"
                    className="col-span-2 min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-70"
                  >
                    {isPrinting ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#0F1E3D] dark:text-sky-400" />
                    ) : (
                      <Printer className="w-4 h-4" />
                    )}
                    <span>
                      {isPrinting
                        ? isEn
                          ? 'Preparing Print...'
                          : 'در حال آماده‌سازی چاپ...'
                        : isEn
                          ? 'Print Direct (System Printer)'
                          : 'چاپ بی‌نقص مستقیم (پرینتر سیستم)'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step Navigation Footer — Completely hide Next Step on Step 5 */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              disabled={activeStep === 1}
              onClick={() => setActiveStep((s) => Math.max(1, s - 1) as ResumeWizardStep)}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A29] text-xs font-bold text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <PrevIcon className="w-4 h-4" />
              <span>{isEn ? 'Previous Step' : 'مرحله قبلی'}</span>
            </button>

            {activeStep < 5 && (
              <button
                type="button"
                onClick={() => setActiveStep((s) => Math.min(5, s + 1) as ResumeWizardStep)}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F1E3D] hover:bg-[#183163] text-white text-xs font-bold cursor-pointer"
              >
                <span>{isEn ? 'Next Step' : 'مرحله بعدی'}</span>
                <NextIcon className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* LIVE DESIGNER PREVIEW & ATS SCORE COLUMN */}
        <div
          ref={previewColumnRef}
          className={`lg:col-span-7 min-w-0 space-y-4 scroll-mt-28 ${
            mobileTab === 'edit' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Compact ATS Readiness Bar */}
          <div className="liquid-glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                  {isEn ? 'ATS Readiness Score' : 'امتیاز استاندارد ATS رزومه'}
                </span>
              </div>
              <span
                className={`text-sm sm:text-base font-black tabular-nums ${
                  ats.score >= 80
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : ats.score >= 55
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {formatNum(ats.score)}/{formatNum(100)}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${ats.score}%`,
                  backgroundColor:
                    ats.score >= 80 ? '#059669' : ats.score >= 55 ? '#D97706' : '#E11D48',
                }}
              />
            </div>
            {ats.tips.length > 0 && (
              <p className="text-[11px] text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>{ats.tips[0]}</span>
              </p>
            )}
          </div>

          {/* Upgrade / Unlock Conversion Banner */}
          {!exportAccess.allowed && (
            <div className="rounded-2xl border border-amber-300 dark:border-amber-700/60 bg-amber-50/90 dark:bg-amber-950/30 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <UserCheck className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs space-y-0.5">
                  <p className="font-extrabold text-slate-900 dark:text-white">
                    {exportAccess.reason === 'vip_template'
                      ? isEn
                        ? 'This VIP Designer Template requires DeskoPlus Ultra'
                        : 'این قالب اختصاصی VIP ویژه اشتراک اولترا دسکو پلاس است'
                      : isEn
                        ? 'Remove Preview Watermark & Export High-Res PDF / JPG'
                        : 'حذف واترمارک پیش‌نمایش و دریافت خروجی تمیز PDF و تصویر'}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    {exportAccess.reason === 'vip_template'
                      ? isEn
                        ? 'Unlock all 10 designer templates (5 VIP), unlimited exports & Zero branding.'
                        : 'با اشتراک اولترا به هر ۱۰ قالب گرافیکی (۵ طرح VIP) و خروجی نامحدود دسترسی دارید.'
                      : isEn
                        ? 'Unlock this resume once for 99,000 Toman or upgrade to Pro/Ultra.'
                        : 'همین رزومه را با ۹۹٬۰۰۰ تومان آزاد کنید یا اشتراک پرو/اولترا تهیه نمایید.'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {exportAccess.reason !== 'vip_template' && (
                  <button
                    type="button"
                    onClick={handlePromptUpgradeOrSingleUnlock}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#0F1E3D] text-white text-xs font-bold cursor-pointer tabular-nums"
                  >
                    {isEn ? 'Unlock 99,000 T' : 'خرید تکی ۹۹٬۰۰۰ ت'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setCheckoutTarget({
                      type: 'ultra',
                      id: 'ultra',
                      title: isEn
                        ? 'DeskoPlus Ultra Subscription (90 Days)'
                        : 'اشتراک اولترا دسکو پلاس (۹۰ روزه)',
                      priceToman: 590000,
                      durationDays: 90,
                    })
                  }
                  className="min-h-[38px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                >
                  <Crown className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Get Ultra' : 'ارتقا به اولترا'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Live Responsive Paper Frame */}
          <div className="min-w-0 overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-100/90 dark:bg-[#0D1322] p-3 sm:p-5">
            <h2 className="sr-only">{isEn ? 'Resume preview' : 'پیش‌نمایش رزومه'}</h2>
            <ScaledPaperFrame
              paperSize={resume.paperSize}
              orientation={resume.orientation}
              maxScale={0.95}
            >
              <ResumeSheetView
                resume={resume}
                template={selectedTemplate}
                tierMode={tierMode}
                qrAllowed={true}
                sheetRef={previewSheetRef}
                manualEditMode={manualEditMode}
                onPatchResume={setResume}
              />
            </ScaledPaperFrame>
          </div>
        </div>
      </div>

      {/* Dedicated Unscaled Print Portal for Resume */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div id="resume-print-portal" aria-hidden="true">
            <ResumeSheetView
              resume={resume}
              template={selectedTemplate}
              tierMode={tierMode}
              qrAllowed={true}
              unscaledForPrint={true}
              manualEditMode={false}
            />
          </div>,
          document.body
        )}
    </div>
  );
};
