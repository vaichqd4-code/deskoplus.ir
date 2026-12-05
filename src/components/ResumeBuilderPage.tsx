import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Crown,
  Download,
  Eye,
  FileDown,
  Gauge,
  Globe,
  ImagePlus,
  Lock,
  Mail,
  MapPin,
  PenLine,
  Phone,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import {
  computeResumeAtsScore,
  DEFAULT_RESUME_EN,
  DEFAULT_RESUME_FA,
  RESUME_ACCENT_SWATCHES,
  RESUME_TEMPLATES,
  ResumeData,
  ResumeTemplateDef,
} from '../data/resumeTemplates';
import { downloadElementAsPdf } from '../utils/exporters';
import { toPersianDigits } from '../utils/numberToPersianWords';
import { QrCodeSvg } from './QrCodeSvg';
import { ScaledPaperFrame } from './ScaledPaperFrame';

const RESUME_DRAFT_STORAGE_KEY = 'deskoplus_resume_draft_v1';

interface ResumeSheetViewProps {
  resume: ResumeData;
  template: ResumeTemplateDef;
  tierMode: 'free' | 'pro' | 'ultra' | 'single_unlocked';
  sheetRef?: React.RefObject<HTMLDivElement | null>;
}

const ResumeSheetView: React.FC<ResumeSheetViewProps> = ({
  resume,
  template,
  tierMode,
  sheetRef,
}) => {
  const isResEn = resume.lang === 'en';
  const accent = resume.accentColor || template.defaultAccent;
  const qrUrl =
    resume.portfolioUrl.trim() || resume.website.trim() || 'https://deskoplus.ir';

  const labels = {
    summary: isResEn ? 'Professional Summary' : 'خلاصه حرفه‌ای',
    experience: isResEn ? 'Work Experience' : 'سوابق شغلی و دستاوردها',
    education: isResEn ? 'Education' : 'تحصیلات',
    skills: isResEn ? 'Core Skills' : 'مهارت‌های کلیدی',
    languages: isResEn ? 'Languages' : 'زبان‌ها',
    portfolioQr: isResEn ? 'Portfolio / Contact QR' : 'اسکن پورتفولیو',
  };

  const renderPhoto = (sizeClass = 'w-20 h-20', roundedClass = 'rounded-2xl') => {
    if (!resume.photoDataUrl) return null;
    return (
      <img
        src={resume.photoDataUrl}
        alt={resume.fullName || 'Candidate'}
        className={`${sizeClass} ${roundedClass} object-cover border-2 border-white/80 shadow-sm shrink-0`}
      />
    );
  };

  const renderContactItems = (lightText = false) => {
    const cls = lightText ? 'text-white/90' : 'text-slate-600';
    return (
      <div className={`flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] ${cls}`}>
        {resume.phone && (
          <span className="inline-flex items-center gap-1" dir="ltr">
            <Phone className="w-3 h-3 shrink-0 opacity-80" />
            <span className="tabular-nums">{resume.phone}</span>
          </span>
        )}
        {resume.email && (
          <span className="inline-flex items-center gap-1" dir="ltr">
            <Mail className="w-3 h-3 shrink-0 opacity-80" />
            <span>{resume.email}</span>
          </span>
        )}
        {resume.location && (
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3 h-3 shrink-0 opacity-80" />
            <span>{resume.location}</span>
          </span>
        )}
        {resume.website && (
          <span className="inline-flex items-center gap-1" dir="ltr">
            <Globe className="w-3 h-3 shrink-0 opacity-80" />
            <span>{resume.website}</span>
          </span>
        )}
      </div>
    );
  };

  const renderExperiences = () => (
    <div className="space-y-3.5">
      {resume.experiences.map((exp) => (
        <div key={exp.id} className="space-y-1">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="text-[13px] font-extrabold text-slate-900">{exp.role}</h4>
            <span
              className="text-[10.5px] font-bold tabular-nums"
              style={{ color: accent }}
            >
              {exp.period}
            </span>
          </div>
          <p className="text-[11.5px] font-bold text-slate-600">{exp.company}</p>
          <ul className="space-y-1 pt-0.5 text-[11px] text-slate-700 leading-[1.65]">
            {exp.highlights
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean)
              .map((line, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span
                    className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                    style={{ backgroundColor: accent }}
                  />
                  <span>{line}</span>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  );

  const renderEducation = () => (
    <div className="space-y-2.5">
      {resume.education.map((edu) => (
        <div key={edu.id} className="flex items-baseline justify-between gap-2">
          <div>
            <p className="text-[12px] font-bold text-slate-900">{edu.degree}</p>
            <p className="text-[11px] text-slate-600">{edu.school}</p>
          </div>
          <span className="text-[10.5px] font-bold text-slate-500 tabular-nums shrink-0">
            {edu.year}
          </span>
        </div>
      ))}
    </div>
  );

  const renderSkillsChips = (tintBg = '#F1F5F9') => (
    <div className="flex flex-wrap gap-1.5">
      {resume.skills
        .map((s) => s.trim())
        .filter(Boolean)
        .map((skill, idx) => (
          <span
            key={idx}
            className="px-2.5 py-1 rounded-md text-[10.5px] font-semibold text-slate-800 border border-slate-200/80"
            style={{ backgroundColor: tintBg }}
          >
            {skill}
          </span>
        ))}
    </div>
  );

  const renderSidebarLayout = (sidebarDark: boolean) => (
    <div className="grid grid-cols-12 min-h-[1123px]">
      {/* Sidebar */}
      <aside
        className="col-span-4 p-6 flex flex-col justify-between gap-5"
        style={{
          backgroundColor: sidebarDark ? accent : template.surfaceTint,
          color: sidebarDark ? '#FFFFFF' : '#0F172A',
        }}
      >
        <div className="space-y-5">
          {resume.photoDataUrl && (
            <div className="flex justify-center">
              {renderPhoto('w-24 h-24', 'rounded-full')}
            </div>
          )}

          <div>
            <h1
              className={`text-xl font-black leading-tight ${
                sidebarDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              {resume.fullName || (isResEn ? 'Your Name' : 'نام و نام خانوادگی')}
            </h1>
            <p
              className={`text-xs font-semibold mt-1.5 ${
                sidebarDark ? 'text-white/85' : 'text-slate-600'
              }`}
            >
              {resume.jobTitle}
            </p>
          </div>

          <div
            className={`pt-4 border-t ${
              sidebarDark ? 'border-white/20' : 'border-slate-300/80'
            } space-y-2 text-[11px]`}
          >
            {resume.phone && (
              <div className="flex items-center gap-2" dir="ltr">
                <Phone className="w-3.5 h-3.5 shrink-0 opacity-80" />
                <span className="tabular-nums truncate">{resume.phone}</span>
              </div>
            )}
            {resume.email && (
              <div className="flex items-center gap-2" dir="ltr">
                <Mail className="w-3.5 h-3.5 shrink-0 opacity-80" />
                <span className="break-all">{resume.email}</span>
              </div>
            )}
            {resume.location && (
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 shrink-0 opacity-80" />
                <span>{resume.location}</span>
              </div>
            )}
            {resume.website && (
              <div className="flex items-center gap-2" dir="ltr">
                <Globe className="w-3.5 h-3.5 shrink-0 opacity-80" />
                <span className="break-all">{resume.website}</span>
              </div>
            )}
          </div>

          {resume.skills.length > 0 && (
            <div
              className={`pt-4 border-t ${
                sidebarDark ? 'border-white/20' : 'border-slate-300/80'
              } space-y-2`}
            >
              <h3
                className={`text-[11px] font-extrabold uppercase tracking-wider ${
                  sidebarDark ? 'text-white/90' : 'text-slate-800'
                }`}
              >
                {labels.skills}
              </h3>
              <ul className="space-y-1.5 text-[11px]">
                {resume.skills
                  .filter((s) => s.trim())
                  .map((skill, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          sidebarDark ? 'bg-white/80' : 'bg-slate-600'
                        }`}
                      />
                      <span>{skill}</span>
                    </li>
                  ))}
              </ul>
            </div>
          )}

          {resume.languages.length > 0 && (
            <div
              className={`pt-4 border-t ${
                sidebarDark ? 'border-white/20' : 'border-slate-300/80'
              } space-y-1.5`}
            >
              <h3
                className={`text-[11px] font-extrabold uppercase tracking-wider ${
                  sidebarDark ? 'text-white/90' : 'text-slate-800'
                }`}
              >
                {labels.languages}
              </h3>
              <ul className="space-y-1 text-[11px]">
                {resume.languages
                  .filter((l) => l.trim())
                  .map((langItem, i) => (
                    <li key={i}>{langItem}</li>
                  ))}
              </ul>
            </div>
          )}
        </div>

        {/* Scannable Portfolio QR */}
        <div
          className={`pt-4 border-t ${
            sidebarDark ? 'border-white/20' : 'border-slate-300/80'
          } flex items-center gap-2.5`}
        >
          <div className="p-1 rounded-lg bg-white shrink-0">
            <QrCodeSvg value={qrUrl} size={50} darkColor="#0F172A" />
          </div>
          <div className="min-w-0">
            <p
              className={`text-[9.5px] font-bold ${
                sidebarDark ? 'text-white/90' : 'text-slate-700'
              }`}
            >
              {labels.portfolioQr}
            </p>
            <p
              dir="ltr"
              className={`text-[8.5px] truncate ${
                sidebarDark ? 'text-white/70' : 'text-slate-500'
              }`}
            >
              {qrUrl.replace(/^https?:\/\//, '')}
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="col-span-8 p-7 space-y-6 bg-white">
        {resume.summary && (
          <section className="space-y-2">
            <h2
              className="text-xs font-extrabold uppercase tracking-wider pb-1.5 border-b-2"
              style={{ color: accent, borderColor: accent }}
            >
              {labels.summary}
            </h2>
            <p className="text-[11.5px] text-slate-700 leading-[1.8]">{resume.summary}</p>
          </section>
        )}

        {resume.experiences.length > 0 && (
          <section className="space-y-3">
            <h2
              className="text-xs font-extrabold uppercase tracking-wider pb-1.5 border-b-2"
              style={{ color: accent, borderColor: accent }}
            >
              {labels.experience}
            </h2>
            {renderExperiences()}
          </section>
        )}

        {resume.education.length > 0 && (
          <section className="space-y-2.5">
            <h2
              className="text-xs font-extrabold uppercase tracking-wider pb-1.5 border-b-2"
              style={{ color: accent, borderColor: accent }}
            >
              {labels.education}
            </h2>
            {renderEducation()}
          </section>
        )}
      </main>
    </div>
  );

  const renderBannerTwoColLayout = (darkHeader: boolean, goldTrim: boolean) => (
    <div className="flex flex-col min-h-[1123px] bg-white">
      <header
        className="px-8 py-6 flex items-center justify-between gap-5"
        style={{
          backgroundColor: darkHeader ? '#0F172A' : accent,
          borderBottom: goldTrim ? `4px solid ${accent}` : undefined,
        }}
      >
        <div className="flex items-center gap-4 min-w-0">
          {renderPhoto('w-20 h-20', 'rounded-2xl')}
          <div className="min-w-0 space-y-1.5">
            <h1 className="text-2xl font-black text-white leading-tight">
              {resume.fullName}
            </h1>
            <p className="text-xs sm:text-sm font-bold text-white/85">{resume.jobTitle}</p>
            {renderContactItems(true)}
          </div>
        </div>
        <div className="p-1.5 rounded-xl bg-white shadow-sm shrink-0">
          <QrCodeSvg value={qrUrl} size={56} darkColor="#0F172A" />
        </div>
      </header>

      <div className="p-8 grid grid-cols-12 gap-6 flex-1">
        <div className="col-span-8 space-y-6">
          {resume.summary && (
            <section className="space-y-2">
              <h2
                className="text-xs font-extrabold uppercase tracking-wider pb-1 border-b"
                style={{ color: accent, borderColor: `${accent}40` }}
              >
                {labels.summary}
              </h2>
              <p className="text-[11.5px] text-slate-700 leading-[1.8]">{resume.summary}</p>
            </section>
          )}
          {resume.experiences.length > 0 && (
            <section className="space-y-3">
              <h2
                className="text-xs font-extrabold uppercase tracking-wider pb-1 border-b"
                style={{ color: accent, borderColor: `${accent}40` }}
              >
                {labels.experience}
              </h2>
              {renderExperiences()}
            </section>
          )}
        </div>

        <div
          className="col-span-4 space-y-5 p-4 rounded-xl border border-slate-200/80 h-fit"
          style={{ backgroundColor: template.surfaceTint }}
        >
          {resume.skills.length > 0 && (
            <section className="space-y-2">
              <h3 className="text-xs font-extrabold" style={{ color: accent }}>
                {labels.skills}
              </h3>
              {renderSkillsChips('#FFFFFF')}
            </section>
          )}
          {resume.education.length > 0 && (
            <section className="space-y-2 pt-3 border-t border-slate-200">
              <h3 className="text-xs font-extrabold" style={{ color: accent }}>
                {labels.education}
              </h3>
              {renderEducation()}
            </section>
          )}
          {resume.languages.length > 0 && (
            <section className="space-y-1.5 pt-3 border-t border-slate-200">
              <h3 className="text-xs font-extrabold" style={{ color: accent }}>
                {labels.languages}
              </h3>
              <ul className="space-y-1 text-[11px] text-slate-700">
                {resume.languages.filter((l) => l.trim()).map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );

  const renderEditorialLayout = (framed: boolean) => (
    <div className="p-8 min-h-[1123px] bg-white flex flex-col">
      <div
        className={`flex-1 flex flex-col gap-5 ${
          framed ? 'p-6 border-2' : ''
        }`}
        style={framed ? { borderColor: accent } : undefined}
      >
        <header
          className="flex items-start justify-between gap-5 pb-5 border-b-2"
          style={{ borderColor: accent }}
        >
          <div className="flex items-center gap-4 min-w-0">
            {renderPhoto('w-18 h-18', 'rounded-xl')}
            <div className="space-y-1">
              <h1 className="text-2xl font-black text-slate-900">{resume.fullName}</h1>
              <p className="text-sm font-bold" style={{ color: accent }}>
                {resume.jobTitle}
              </p>
              {renderContactItems(false)}
            </div>
          </div>
          <div className="p-1 border border-slate-200 rounded-lg bg-white shrink-0">
            <QrCodeSvg value={qrUrl} size={52} darkColor="#0F172A" />
          </div>
        </header>

        {resume.summary && (
          <section className="space-y-1.5">
            <h2 className="text-xs font-extrabold uppercase tracking-wider" style={{ color: accent }}>
              {labels.summary}
            </h2>
            <p className="text-[11.5px] text-slate-700 leading-[1.8]">{resume.summary}</p>
          </section>
        )}

        {resume.experiences.length > 0 && (
          <section className="space-y-3">
            <h2
              className="text-xs font-extrabold uppercase tracking-wider pb-1 border-b border-slate-200"
              style={{ color: accent }}
            >
              {labels.experience}
            </h2>
            {renderExperiences()}
          </section>
        )}

        <div className="grid grid-cols-12 gap-6 pt-2">
          {resume.education.length > 0 && (
            <section className="col-span-6 space-y-2">
              <h2
                className="text-xs font-extrabold uppercase tracking-wider pb-1 border-b border-slate-200"
                style={{ color: accent }}
              >
                {labels.education}
              </h2>
              {renderEducation()}
            </section>
          )}
          <section className="col-span-6 space-y-3">
            {resume.skills.length > 0 && (
              <div className="space-y-1.5">
                <h2
                  className="text-xs font-extrabold uppercase tracking-wider pb-1 border-b border-slate-200"
                  style={{ color: accent }}
                >
                  {labels.skills}
                </h2>
                {renderSkillsChips(template.surfaceTint)}
              </div>
            )}
            {resume.languages.length > 0 && (
              <div className="space-y-1">
                <h3 className="text-[11px] font-extrabold text-slate-800">
                  {labels.languages}
                </h3>
                <p className="text-[11px] text-slate-600">
                  {resume.languages.filter((l) => l.trim()).join(' · ')}
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );

  const renderBody = () => {
    switch (template.layout) {
      case 'sidebar_split':
        return renderSidebarLayout(true);
      case 'creative_studio':
        return renderSidebarLayout(false);
      case 'banner_two_col':
        return renderBannerTwoColLayout(false, false);
      case 'tech_dark_header':
        return renderBannerTwoColLayout(true, true);
      case 'clinical_clean':
        return renderBannerTwoColLayout(false, true);
      case 'executive_gold':
        return renderEditorialLayout(true);
      case 'diplomatic_frame':
        return renderEditorialLayout(true);
      case 'minimal_editorial':
      default:
        return renderEditorialLayout(false);
    }
  };

  return (
    <div
      ref={sheetRef}
      dir={isResEn ? 'ltr' : 'rtl'}
      lang={isResEn ? 'en' : 'fa'}
      className="relative w-[794px] min-h-[1123px] bg-white text-slate-900 shadow-lg overflow-hidden select-none"
      style={{ fontFamily: isResEn ? 'Inter, system-ui, sans-serif' : 'Vazirmatn, Tahoma, sans-serif' }}
    >
      {renderBody()}

      {/* Free Tier Draft Watermark (NEVER rendered for Ultra or Single-Unlocked or Pro) */}
      {tierMode === 'free' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center z-20"
        >
          <div className="-rotate-30 text-slate-400/25 font-black text-3xl sm:text-4xl tracking-wider whitespace-nowrap border-4 border-slate-400/20 px-6 py-3 rounded-2xl">
            {isResEn ? 'DESKOPLUS FREE PREVIEW' : 'پیش‌نمایش رایگان دسکو پلاس'}
          </div>
        </div>
      )}

      {/* Subtle Bottom Credit ONLY on Pro (ZERO branding on Ultra or Single-Unlocked) */}
      {tierMode === 'pro' && (
        <div className="pointer-events-none absolute bottom-2 inset-x-0 text-center text-[9px] text-slate-400 font-medium">
          deskoplus.ir
        </div>
      )}
    </div>
  );
};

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

  const [resume, setResume] = useState<ResumeData>(() => {
    try {
      const saved = localStorage.getItem(RESUME_DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ResumeData;
        if (parsed && typeof parsed.fullName === 'string') return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return lang === 'en' ? DEFAULT_RESUME_EN : DEFAULT_RESUME_FA;
  });

  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [skillInput, setSkillInput] = useState('');
  const [langInput, setLangInput] = useState('');
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  // AI Polish state
  const [aiSectionTarget, setAiSectionTarget] = useState<'summary' | 'experience'>('summary');
  const [aiSelectedExpIndex, setAiSelectedExpIndex] = useState(0);
  const [isAiPolishing, setIsAiPolishing] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<{
    polishedText: string;
    improvements: string[];
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(RESUME_DRAFT_STORAGE_KEY, JSON.stringify(resume));
    } catch {
      // ignore storage errors
    }
  }, [resume]);

  const selectedTemplate = useMemo(
    () => RESUME_TEMPLATES.find((t) => t.id === resume.templateId) ?? RESUME_TEMPLATES[0],
    [resume.templateId]
  );

  const isUltra = hasActiveTier('ultra');
  const isPro = hasActiveTier('pro');
  const exportAccess = canExportResume(resume.id, selectedTemplate.isVip);

  // Determine sheet watermark/credit mode
  const tierMode: 'free' | 'pro' | 'ultra' | 'single_unlocked' = isUltra
    ? 'ultra'
    : exportAccess.allowed && isPro
      ? 'pro'
      : exportAccess.allowed
        ? 'single_unlocked'
        : 'free';

  const ats = useMemo(() => computeResumeAtsScore(resume, lang), [resume, lang]);

  const formatNum = (n: number) => (isEn ? String(n) : toPersianDigits(n));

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
          photoDataUrl: prev.photoDataUrl,
        };
      }
      if (targetLang === 'fa' && isCurrentlyDefaultEn) {
        return {
          ...DEFAULT_RESUME_FA,
          templateId: prev.templateId,
          accentColor: prev.accentColor,
          photoDataUrl: prev.photoDataUrl,
        };
      }
      return { ...prev, lang: targetLang };
    });
  };

  const handleResetSample = () => {
    const base = resume.lang === 'en' ? DEFAULT_RESUME_EN : DEFAULT_RESUME_FA;
    setResume({ ...base, id: `resume-${Date.now()}` });
    setAiResult(null);
    setAiError(null);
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
          period: prev.lang === 'en' ? '2023 – Present' : '۱۴۰۲ تا اکنون',
          highlights:
            prev.lang === 'en'
              ? 'Delivered measurable project milestone.'
              : 'اجرای موفق پروژه و بهبود شاخص‌های عملکرد.',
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

  const handleAddSkill = () => {
    const clean = skillInput.trim();
    if (!clean) return;
    setResume((prev) => ({ ...prev, skills: [...prev.skills, clean] }));
    setSkillInput('');
  };

  const handleAddLanguage = () => {
    const clean = langInput.trim();
    if (!clean) return;
    setResume((prev) => ({ ...prev, languages: [...prev.languages, clean] }));
    setLangInput('');
  };

  const handlePromptUpgradeOrSingleUnlock = () => {
    if (exportAccess.reason === 'vip_template') {
      setCheckoutTarget({
        type: 'ultra',
        id: 'ultra',
        title: isEn
          ? 'DeskoPlus Ultra — All 8 VIP Resume Templates + Zero Branding'
          : 'اشتراک اولترا — بازگشایی ۸ قالب VIP رزومه + حذف کامل واترمارک',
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
    setIsExportingPdf(true);
    try {
      await downloadElementAsPdf(
        previewSheetRef.current,
        `${resume.fullName || 'resume'}-deskoplus`,
        'A4',
        'portrait'
      );
      recordResumeGeneration(resume.id);
      showToast(
        isEn ? 'Resume PDF downloaded cleanly!' : 'فایل PDF رزومه با کیفیت چاپ دانلود شد!'
      );
    } catch {
      showToast(
        isEn ? 'Could not generate PDF. Try Print -> Save as PDF.' : 'خطا در تولید PDF؛ می‌توانید از دکمه چاپ مستقیم استفاده کنید.'
      );
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handlePrintResume = () => {
    if (!exportAccess.allowed) {
      handlePromptUpgradeOrSingleUnlock();
      return;
    }
    // Ensure contract print portal doesn't double-print
    setPrintPortalState(null);
    const styleId = 'deskoplus-dynamic-page-style';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `@media print { @page { size: A4 portrait; margin: 5mm; } }`;
    recordResumeGeneration(resume.id);
    setTimeout(() => {
      window.print();
    }, 80);
  };

  const handleAiPolish = async () => {
    if (!isUltra) {
      setCheckoutTarget({
        type: 'ultra',
        id: 'ultra',
        title: isEn
          ? 'DeskoPlus Ultra — AI Resume Polisher & Unlimited VIP Resumes'
          : 'اشتراک اولترا — بازنویسی هوشمند رزومه با AI و خروجی نامحدود',
        priceToman: 590000,
        durationDays: 90,
      });
      return;
    }

    const targetContent =
      aiSectionTarget === 'summary'
        ? resume.summary
        : resume.experiences[aiSelectedExpIndex]?.highlights || '';

    if (targetContent.trim().length < 8) {
      setAiError(
        isEn
          ? 'Please write at least 8 characters in the selected section first.'
          : 'لطفاً ابتدا حداقل ۸ کاراکتر متن در بخش انتخابی بنویسید.'
      );
      return;
    }

    setAiError(null);
    setAiResult(null);
    setIsAiPolishing(true);
    try {
      const resp = await fetch('/api/ai/polish-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          section: aiSectionTarget,
          content: targetContent,
          roleTitle: resume.jobTitle,
          lang: resume.lang,
        }),
      });
      const data = (await resp.json()) as {
        polishedText?: string;
        improvements?: string[];
        error?: string;
      };
      if (!resp.ok || !data.polishedText) {
        setAiError(
          data.error ||
            (isEn ? 'AI refinement failed.' : 'بازنویسی هوشمند انجام نشد.')
        );
        return;
      }
      setAiResult({
        polishedText: data.polishedText,
        improvements: Array.isArray(data.improvements) ? data.improvements : [],
      });
    } catch {
      setAiError(
        isEn
          ? 'Network error contacting AI service.'
          : 'خطا در برقراری ارتباط با سرویس هوش مصنوعی.'
      );
    } finally {
      setIsAiPolishing(false);
    }
  };

  const handleApplyAiResult = () => {
    if (!aiResult) return;
    if (aiSectionTarget === 'summary') {
      setResume((prev) => ({ ...prev, summary: aiResult.polishedText }));
    } else {
      setResume((prev) => ({
        ...prev,
        experiences: prev.experiences.map((exp, idx) =>
          idx === aiSelectedExpIndex ? { ...exp, highlights: aiResult.polishedText } : exp
        ),
      }));
    }
    showToast(isEn ? 'AI refinement applied to resume!' : 'متن بهینه‌شده در رزومه اعمال شد!');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      {/* Top Bar */}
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
                {isEn ? 'Pro ATS Resume Builder' : 'رزومه‌ساز پیشرفته و هوشمند'}
              </h1>
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-700 dark:text-amber-300">
                <Sparkles className="w-3 h-3" />
                <span>{isEn ? 'Popular' : 'پرطرفدار'}</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isEn
                ? '8 designer layouts · Live ATS score · Portfolio QR · AI Polish'
                : '۸ قالب رنگی استاندارد · امتیازسنج ATS · بارکد QR پورتفولیو · بازنویسی هوش مصنوعی'}
            </p>
          </div>
        </div>

        {/* Tier quota & action buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A29] tabular-nums">
            {isUltra
              ? isEn
                ? 'Ultra: Unlimited · Zero Branding'
                : 'اشتراک اولترا: نامحدود · بدون برندینگ'
              : isPro
                ? isEn
                  ? `Pro Quota: ${exportAccess.remainingThisMonth}/3 left this month`
                  : `سهمیه پرو: ${formatNum(exportAccess.remainingThisMonth)} از ۳ خروجی ماهانه`
                : isEn
                  ? 'Free Preview · Unlock 99,000 T'
                  : 'پیش‌نمایش رایگان · خروجی تمیز ۹۹,۰۰۰ ت'}
          </div>

          <button
            type="button"
            onClick={handleExportPdf}
            disabled={isExportingPdf}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F1E3D] hover:bg-[#183163] text-white text-xs sm:text-sm font-bold shadow-sm cursor-pointer disabled:opacity-60"
          >
            {exportAccess.allowed ? (
              <FileDown className="w-4 h-4" />
            ) : (
              <Lock className="w-4 h-4 text-amber-300" />
            )}
            <span>
              {isExportingPdf
                ? isEn
                  ? 'Exporting...'
                  : 'در حال ساخت PDF...'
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
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A29] text-slate-800 dark:text-slate-100 hover:border-[#0F1E3D] text-xs sm:text-sm font-bold cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>{isEn ? 'Print A4' : 'چاپ مستقیم A4'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Edit / Preview Switcher */}
      <div className="lg:hidden grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-200/70 dark:bg-[#131A29]">
        <button
          type="button"
          onClick={() => setMobileTab('edit')}
          className={`min-h-[44px] flex items-center justify-center gap-2 rounded-xl text-xs font-bold cursor-pointer ${
            mobileTab === 'edit'
              ? 'bg-white dark:bg-[#1E293B] text-[#0F1E3D] dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <PenLine className="w-4 h-4" />
          <span>{isEn ? 'Edit Content' : 'ویرایش اطلاعات'}</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`min-h-[44px] flex items-center justify-center gap-2 rounded-xl text-xs font-bold cursor-pointer ${
            mobileTab === 'preview'
              ? 'bg-white dark:bg-[#1E293B] text-[#0F1E3D] dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Eye className="w-4 h-4" />
          <span>{isEn ? 'Live Preview' : 'پیش‌نمایش زنده'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT/RIGHT EDITOR COLUMN */}
        <div
          className={`lg:col-span-5 space-y-5 ${
            mobileTab === 'preview' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* ATS Score Card */}
          <div className="liquid-glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Gauge className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {isEn ? 'Live ATS Readiness Score' : 'امتیاز استاندارد ATS رزومه'}
                </h2>
              </div>
              <span
                className={`text-lg font-black tabular-nums ${
                  ats.score >= 80
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : ats.score >= 55
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {formatNum(ats.score)}/۱۰
                {isEn ? '0' : '۰'}
              </span>
            </div>

            <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${ats.score}%`,
                  backgroundColor:
                    ats.score >= 80 ? '#059669' : ats.score >= 55 ? '#D97706' : '#E11D48',
                }}
              />
            </div>

            <div className="grid grid-cols-4 gap-2 text-[11px] tabular-nums text-center">
              <div className="p-1.5 rounded-lg bg-slate-50 dark:bg-[#0D1322]">
                <div className="text-slate-500">{isEn ? 'Contact' : 'تماس'}</div>
                <div className="font-bold text-slate-900 dark:text-white">
                  {formatNum(ats.breakdown.contact)}/{formatNum(25)}
                </div>
              </div>
              <div className="p-1.5 rounded-lg bg-slate-50 dark:bg-[#0D1322]">
                <div className="text-slate-500">{isEn ? 'Summary' : 'خلاصه'}</div>
                <div className="font-bold text-slate-900 dark:text-white">
                  {formatNum(ats.breakdown.summary)}/{formatNum(20)}
                </div>
              </div>
              <div className="p-1.5 rounded-lg bg-slate-50 dark:bg-[#0D1322]">
                <div className="text-slate-500">{isEn ? 'Exp' : 'سوابق'}</div>
                <div className="font-bold text-slate-900 dark:text-white">
                  {formatNum(ats.breakdown.experience)}/{formatNum(35)}
                </div>
              </div>
              <div className="p-1.5 rounded-lg bg-slate-50 dark:bg-[#0D1322]">
                <div className="text-slate-500">{isEn ? 'Skills' : 'مهارت'}</div>
                <div className="font-bold text-slate-900 dark:text-white">
                  {formatNum(ats.breakdown.skills)}/{formatNum(20)}
                </div>
              </div>
            </div>

            {ats.tips.length > 0 && (
              <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300 pt-1">
                {ats.tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-amber-500 font-bold">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* 8 Templates & Accent Color + Language */}
          <div className="liquid-glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {isEn ? 'Design Template (8 Layouts)' : 'انتخاب قالب رنگی (۸ طرح حرفه‌ای)'}
              </h2>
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

            <div className="grid grid-cols-2 gap-2">
              {RESUME_TEMPLATES.map((tpl) => {
                const active = resume.templateId === tpl.id;
                const locked = tpl.isVip && !isUltra;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleSelectTemplate(tpl)}
                    className={`min-h-[54px] text-start p-2.5 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#0F1E3D] dark:border-blue-400 bg-blue-50/60 dark:bg-blue-950/30'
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
                          {locked ? (
                            <Lock className="w-3 h-3" />
                          ) : (
                            <Crown className="w-3 h-3" />
                          )}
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

            {/* Color Picker */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {isEn ? 'Accent Color' : 'رنگ اصلی قالب'}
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
                <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer ms-1">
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
          </div>

          {/* AI Resume Polisher (Ultra Gated) */}
          <div className="liquid-glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {isEn ? 'AI Resume Polisher' : 'بازنویسی هوشمند رزومه با AI'}
                </h2>
              </div>
              {!isUltra && (
                <span className="text-[10.5px] font-extrabold text-amber-600 dark:text-amber-300">
                  {isEn ? 'Ultra Exclusive' : 'ویژه اشتراک اولترا'}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={aiSectionTarget}
                onChange={(e) =>
                  setAiSectionTarget(e.target.value === 'experience' ? 'experience' : 'summary')
                }
                className="min-h-[40px] flex-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs font-semibold text-slate-800 dark:text-slate-100"
              >
                <option value="summary">
                  {isEn ? 'Polish Professional Summary' : 'بهینه‌سازی خلاصه حرفه‌ای'}
                </option>
                <option value="experience">
                  {isEn ? 'Polish Work Experience' : 'بهینه‌سازی شرح سابقه شغلی'}
                </option>
              </select>

              {aiSectionTarget === 'experience' && resume.experiences.length > 0 && (
                <select
                  value={aiSelectedExpIndex}
                  onChange={(e) => setAiSelectedExpIndex(Number(e.target.value))}
                  className="min-h-[40px] px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs font-semibold text-slate-800 dark:text-slate-100"
                >
                  {resume.experiences.map((exp, idx) => (
                    <option key={exp.id} value={idx}>
                      {exp.role || `#${idx + 1}`}
                    </option>
                  ))}
                </select>
              )}

              <button
                type="button"
                onClick={handleAiPolish}
                disabled={isAiPolishing}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {isUltra ? <Sparkles className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                <span>
                  {isAiPolishing
                    ? isEn
                      ? 'Polishing...'
                      : 'در حال بهینه‌سازی...'
                    : isEn
                      ? 'Polish Text'
                      : 'بهبود هوشمند متن'}
                </span>
              </button>
            </div>

            {aiError && (
              <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{aiError}</p>
            )}

            {aiResult && (
              <div className="p-3 rounded-xl bg-violet-50/70 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 space-y-2">
                <p className="text-xs text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-line">
                  {aiResult.polishedText}
                </p>
                {aiResult.improvements.length > 0 && (
                  <ul className="text-[11px] text-slate-600 dark:text-slate-300 space-y-0.5">
                    {aiResult.improvements.map((imp, i) => (
                      <li key={i}>• {imp}</li>
                    ))}
                  </ul>
                )}
                <button
                  type="button"
                  onClick={handleApplyAiResult}
                  className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F1E3D] text-white text-xs font-bold cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Apply to Resume' : 'جایگذاری در رزومه'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Personal Info & Photo */}
          <div className="liquid-glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {isEn ? 'Personal & Contact Details' : 'مشخصات فردی و راه‌های ارتباطی'}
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

            <div className="flex flex-wrap items-center gap-3">
              <label className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-[#0F1E3D] text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
                <ImagePlus className="w-4 h-4" />
                <span>{isEn ? 'Upload Photo' : 'بارگذاری عکس پرسنلی'}</span>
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
                  className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Remove Photo' : 'حذف عکس'}</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={resume.fullName}
                onChange={(e) => setResume((p) => ({ ...p, fullName: e.target.value }))}
                placeholder={isEn ? 'Full Name' : 'نام و نام خانوادگی'}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs sm:text-sm text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={resume.jobTitle}
                onChange={(e) => setResume((p) => ({ ...p, jobTitle: e.target.value }))}
                placeholder={isEn ? 'Target Job Title' : 'عنوان شغلی هدف'}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs sm:text-sm text-slate-900 dark:text-white"
              />
              <input
                type="text"
                dir="ltr"
                value={resume.phone}
                onChange={(e) => setResume((p) => ({ ...p, phone: e.target.value }))}
                placeholder={isEn ? 'Phone Number' : 'شماره تماس'}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs sm:text-sm text-slate-900 dark:text-white"
              />
              <input
                type="email"
                dir="ltr"
                value={resume.email}
                onChange={(e) => setResume((p) => ({ ...p, email: e.target.value }))}
                placeholder={isEn ? 'Email Address' : 'ایمیل معتبر'}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs sm:text-sm text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={resume.location}
                onChange={(e) => setResume((p) => ({ ...p, location: e.target.value }))}
                placeholder={isEn ? 'City / Country' : 'شهر و موقعیت مکانی'}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs sm:text-sm text-slate-900 dark:text-white"
              />
              <input
                type="text"
                dir="ltr"
                value={resume.portfolioUrl}
                onChange={(e) => setResume((p) => ({ ...p, portfolioUrl: e.target.value }))}
                placeholder={isEn ? 'QR Portfolio / LinkedIn URL' : 'لینک پورتفولیو یا لینکدین (QR)'}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs sm:text-sm text-slate-900 dark:text-white"
              />
            </div>

            <textarea
              rows={3}
              value={resume.summary}
              onChange={(e) => setResume((p) => ({ ...p, summary: e.target.value }))}
              placeholder={isEn ? 'Concise professional summary...' : 'خلاصه سوابق و توانمندی‌های کلیدی...'}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs sm:text-sm text-slate-900 dark:text-white leading-relaxed"
            />
          </div>

          {/* Work Experience */}
          <div className="liquid-glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {isEn ? 'Work Experience' : 'سوابق شغلی'}
              </h2>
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

          {/* Education, Skills & Languages */}
          <div className="liquid-glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {isEn ? 'Education & Skills' : 'تحصیلات، مهارت‌ها و زبان‌ها'}
              </h2>
              <button
                type="button"
                onClick={handleAddEducation}
                className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-[#0F1E3D] dark:text-blue-200 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isEn ? 'Add Degree' : 'تحصیلات'}</span>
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

            {/* Skills editor */}
            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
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
              <div className="flex flex-wrap gap-1.5">
                {resume.skills.map((skill, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setResume((p) => ({
                        ...p,
                        skills: p.skills.filter((_, i) => i !== idx),
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                  >
                    <span>{skill}</span>
                    <span className="text-slate-400">×</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Languages editor */}
            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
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
                  placeholder={isEn ? 'Add language (e.g. English C1)' : 'زبان (مثلاً انگلیسی پیشرفته)'}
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
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-rose-50 cursor-pointer"
                  >
                    <span>{item}</span>
                    <span className="text-slate-400">×</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* LIVE A4 PREVIEW COLUMN */}
        <div
          className={`lg:col-span-7 space-y-4 ${
            mobileTab === 'edit' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Conversion Banner when Free or VIP locked */}
          {!exportAccess.allowed && (
            <div className="rounded-2xl border border-amber-300 dark:border-amber-700/60 bg-amber-50/90 dark:bg-amber-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <UserCheck className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs space-y-0.5">
                  <p className="font-extrabold text-slate-900 dark:text-white">
                    {exportAccess.reason === 'vip_template'
                      ? isEn
                        ? 'This VIP Designer Layout requires DeskoPlus Ultra'
                        : 'این قالب اختصاصی VIP ویژه اشتراک اولترا دسکو پلاس است'
                      : isEn
                        ? 'Remove Preview Watermark & Export High-Res A4 PDF'
                        : 'حذف واترمارک پیش‌نمایش و دریافت PDF استاندارد بدون برندینگ'}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    {exportAccess.reason === 'vip_template'
                      ? isEn
                        ? 'Unlock all 8 templates, unlimited exports, AI Polish & Zero branding.'
                        : 'با اشتراک اولترا به هر ۸ قالب VIP، بازنویسی هوش مصنوعی و خروجی نامحدود بدون واترمارک دسترسی دارید.'
                      : isEn
                        ? 'Unlock this resume once for 99,000 Toman or upgrade to Pro/Ultra.'
                        : 'می‌توانید همین رزومه را با ۹۹,۰۰۰ تومان آزاد کنید یا با اشتراک پرو/اولترا خروجی بگیرید.'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {exportAccess.reason !== 'vip_template' && (
                  <button
                    type="button"
                    onClick={() =>
                      setCheckoutTarget({
                        type: 'single_resume',
                        id: resume.id,
                        title: isEn
                          ? `Single Clean Resume (${resume.fullName || 'Draft'})`
                          : `خروجی تمیز تک‌رزومه (${resume.fullName || 'رزومه'})`,
                        priceToman: 99000,
                      })
                    }
                    className="min-h-[40px] px-3 py-2 rounded-xl bg-[#0F1E3D] text-white text-xs font-bold cursor-pointer tabular-nums"
                  >
                    {isEn ? 'Unlock 99,000 T' : 'خرید تکی ۹۹,۰۰۰ ت'}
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
                  className="min-h-[40px] inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                >
                  <Crown className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Get Ultra' : 'ارتقا به اولترا'}</span>
                </button>
              </div>
            </div>
          )}

          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-100/90 dark:bg-[#0D1322] p-3 sm:p-5">
            <ScaledPaperFrame paperSize="A4" orientation="portrait" maxScale={0.95}>
              <ResumeSheetView
                resume={resume}
                template={selectedTemplate}
                tierMode={tierMode}
                sheetRef={previewSheetRef}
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
            />
          </div>,
          document.body
        )}
    </div>
  );
};
