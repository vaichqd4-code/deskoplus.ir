import React, { useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  Globe,
  Mail,
  MapPin,
  Minus,
  Phone,
  Plus,
  Square,
  Trash2,
} from 'lucide-react';
import {
  ManualTextStyle,
  ResumeCustomBlock,
  ResumeData,
  ResumeTemplateDef,
} from '../../data/resumeTemplates';
import { getLogicalPaperSizePx } from '../../utils/paperSizes';
import { toPersianDigits } from '../../utils/numberToPersianWords';
import { QrCodeSvg } from '../QrCodeSvg';

export type ResumeTierMode = 'free' | 'pro' | 'ultra' | 'single_unlocked';

interface ResumeSheetViewProps {
  resume: ResumeData;
  template: ResumeTemplateDef;
  tierMode: ResumeTierMode;
  qrAllowed: boolean;
  sheetRef?: React.RefObject<HTMLDivElement | null>;
  unscaledForPrint?: boolean;
  manualEditMode?: boolean;
  onPatchResume?: (updater: (prev: ResumeData) => ResumeData) => void;
  dataTestId?: string;
}

const TEXT_COLOR_SWATCHES = ['#0F172A', '#FFFFFF', '#0F1E3D', '#6D28D9', '#0D9488', '#B45309', '#DC2626'];

export const ResumeSheetView: React.FC<ResumeSheetViewProps> = ({
  resume,
  template,
  tierMode,
  qrAllowed,
  sheetRef,
  unscaledForPrint = false,
  manualEditMode = false,
  onPatchResume,
  dataTestId = 'resume-sheet-view',
}) => {
  const internalRef = useRef<HTMLDivElement | null>(null);
  const activeRef = sheetRef ?? internalRef;

  const [activeFieldKey, setActiveFieldKey] = useState<string | null>(null);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<{
    blockId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const isResEn = resume.lang === 'en';
  const accent = resume.accentColor || template.defaultAccent;
  const secondary = template.secondaryHex || '#0F1E3D';
  const qrUrl = (resume.portfolioUrl || resume.website || 'https://deskoplus.ir').trim();
  const showQr = Boolean(resume.qrEnabled && qrAllowed);

  const { widthPx, heightPx } = useMemo(
    () => getLogicalPaperSizePx(resume.paperSize || 'A4', resume.orientation || 'portrait'),
    [resume.paperSize, resume.orientation]
  );
  const isCompactPaper = resume.paperSize === 'A5';
  const isLandscape = resume.orientation === 'landscape';

  const labels = {
    summary: isResEn ? 'Professional Summary' : 'خلاصه حرفه‌ای',
    experience: isResEn ? 'Work Experience' : 'سوابق شغلی و دستاوردها',
    education: isResEn ? 'Education' : 'تحصیلات',
    skills: isResEn ? 'Core Skills' : 'مهارت‌های کلیدی',
    languages: isResEn ? 'Languages' : 'زبان‌ها',
    courses: isResEn ? 'Courses & Certifications' : 'دوره‌ها و گواهینامه‌ها',
    projects: isResEn ? 'Selected Projects' : 'پروژه‌های شاخص',
    portfolioQr: isResEn ? 'Scan Portfolio' : 'اسکن پورتفولیو',
  };

  const getFieldStyle = (key: string, baseFontSizePx: number): React.CSSProperties => {
    const st = resume.manualStyleMap?.[key];
    if (!st) return {};
    return {
      fontWeight: st.bold !== undefined ? (st.bold ? 800 : 500) : undefined,
      fontSize:
        st.fontSizeDelta !== undefined
          ? `${Math.max(9, Math.min(34, baseFontSizePx + st.fontSizeDelta))}px`
          : undefined,
      color: st.color || undefined,
      textAlign: st.align || undefined,
    };
  };

  const updateFieldStyle = (key: string, patch: Partial<ManualTextStyle>) => {
    if (!onPatchResume) return;
    onPatchResume((prev) => {
      const prevStyle = prev.manualStyleMap?.[key] || {};
      return {
        ...prev,
        manualStyleMap: {
          ...(prev.manualStyleMap || {}),
          [key]: { ...prevStyle, ...patch },
        },
      };
    });
  };

  const updateFieldText = (key: string, nextValue: string) => {
    if (!onPatchResume) return;
    const clean = nextValue.replace(/\r/g, '');
    onPatchResume((prev) => {
      if (key === 'fullName') return { ...prev, fullName: clean };
      if (key === 'jobTitle') return { ...prev, jobTitle: clean };
      if (key === 'summary') return { ...prev, summary: clean };
      if (key.startsWith('exp-role-')) {
        const id = key.slice(9);
        return {
          ...prev,
          experiences: prev.experiences.map((e) => (e.id === id ? { ...e, role: clean } : e)),
        };
      }
      if (key.startsWith('exp-company-')) {
        const id = key.slice(12);
        return {
          ...prev,
          experiences: prev.experiences.map((e) => (e.id === id ? { ...e, company: clean } : e)),
        };
      }
      if (key.startsWith('exp-highlights-')) {
        const id = key.slice(15);
        return {
          ...prev,
          experiences: prev.experiences.map((e) => (e.id === id ? { ...e, highlights: clean } : e)),
        };
      }
      if (key.startsWith('edu-degree-')) {
        const id = key.slice(11);
        return {
          ...prev,
          education: prev.education.map((ed) => (ed.id === id ? { ...ed, degree: clean } : ed)),
        };
      }
      return prev;
    });
  };

  const editableProps = (
    key: string,
    baseFontSizePx: number,
    baseStyle?: React.CSSProperties
  ) => {
    const manualStyle = getFieldStyle(key, baseFontSizePx);
    const mergedStyle: React.CSSProperties = {
      ...(baseStyle || {}),
      ...manualStyle,
    };
    if (!manualEditMode) {
      return { style: mergedStyle };
    }
    const isActive = activeFieldKey === key;
    return {
      contentEditable: true,
      suppressContentEditableWarning: true,
      onClick: (e: React.MouseEvent) => {
        e.stopPropagation();
        setActiveBlockId(null);
        setActiveFieldKey(key);
      },
      onBlur: (e: React.FocusEvent<HTMLElement>) => {
        updateFieldText(key, e.currentTarget.innerText);
      },
      style: {
        ...mergedStyle,
        outline: isActive ? '2px dashed #0EA5E9' : '1px dashed rgba(14, 165, 233, 0.35)',
        outlineOffset: '2px',
        borderRadius: '4px',
        cursor: 'text',
      } as React.CSSProperties,
    };
  };

  const getInitialsMonogram = () => {
    const clean = (resume.fullName || '').trim();
    if (!clean) return isResEn ? 'CV' : 'رز';
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`;
    }
    return clean.slice(0, 2);
  };

  const renderAvatarOrQrReplace = (sizePx = 82, darkBg = false, showFallbackMonogram = false) => {
    if (showQr && resume.qrPlacement === 'replace-photo') {
      return (
        <div className="inline-flex flex-col items-center gap-1 rounded-2xl bg-white p-1.5 shadow-sm border border-slate-200">
          <QrCodeSvg value={qrUrl} size={Math.max(54, sizePx - 14)} darkColor={accent} />
          <span className="text-[8px] font-bold text-slate-600">{labels.portfolioQr}</span>
        </div>
      );
    }

    if (!resume.photoDataUrl) {
      if (!showFallbackMonogram) return null;
      if (resume.photoShape === 'diamond') {
        const box = Math.round(sizePx * 0.84);
        return (
          <div
            className="relative shrink-0 rotate-45 rounded-2xl border-[3px] shadow-md flex items-center justify-center font-black text-base"
            style={{
              width: `${box}px`,
              height: `${box}px`,
              borderColor: darkBg ? '#FBBF24' : accent,
              backgroundColor: darkBg ? 'rgba(255,255,255,0.12)' : `${accent}16`,
              color: darkBg ? '#FFFFFF' : accent,
            }}
          >
            <span className="-rotate-45 tracking-wider">{getInitialsMonogram()}</span>
          </div>
        );
      }
      const radiusCls = resume.photoShape === 'square' ? 'rounded-2xl' : 'rounded-full';
      return (
        <div
          className={`${radiusCls} shrink-0 border-[3px] shadow-md flex items-center justify-center font-black text-lg tracking-wider`}
          style={{
            width: `${sizePx}px`,
            height: `${sizePx}px`,
            borderColor: darkBg ? '#FFFFFF' : accent,
            backgroundColor: darkBg ? 'rgba(255,255,255,0.14)' : `${accent}14`,
            color: darkBg ? '#FFFFFF' : accent,
          }}
        >
          {getInitialsMonogram()}
        </div>
      );
    }

    if (resume.photoShape === 'diamond') {
      const box = Math.round(sizePx * 0.86);
      return (
        <div
          className="relative shrink-0 overflow-hidden rotate-45 rounded-xl border-[3px] shadow-md"
          style={{
            width: `${box}px`,
            height: `${box}px`,
            borderColor: darkBg ? '#FFFFFF' : accent,
          }}
        >
          <img
            src={resume.photoDataUrl}
            alt={resume.fullName || 'Candidate'}
            className="w-full h-full object-cover -rotate-45 scale-135"
          />
        </div>
      );
    }

    const radiusCls = resume.photoShape === 'square' ? 'rounded-2xl' : 'rounded-full';
    return (
      <img
        src={resume.photoDataUrl}
        alt={resume.fullName || 'Candidate'}
        style={{
          width: `${sizePx}px`,
          height: `${sizePx}px`,
          borderColor: darkBg ? '#FFFFFF' : accent,
        }}
        className={`${radiusCls} object-cover border-[3px] shadow-md shrink-0`}
      />
    );
  };

  const renderSidebarQrBadge = (darkBg = false) => {
    if (!showQr || resume.qrPlacement !== 'sidebar') return null;
    return (
      <div
        className={`pt-2.5 border-t ${
          darkBg ? 'border-white/20' : 'border-slate-200/80'
        } flex items-center gap-2.5`}
      >
        <div className="rounded-lg bg-white p-1 shadow-xs border border-slate-200/70 shrink-0">
          <QrCodeSvg value={qrUrl} size={46} darkColor="#0F1E3D" />
        </div>
        <div className="min-w-0">
          <p className={`text-[9.5px] font-extrabold ${darkBg ? 'text-white' : 'text-slate-800'}`}>
            {labels.portfolioQr}
          </p>
          <p
            dir="ltr"
            className={`text-[8.5px] truncate ${darkBg ? 'text-white/75' : 'text-slate-500'}`}
          >
            {qrUrl.replace(/^https?:\/\//, '')}
          </p>
        </div>
      </div>
    );
  };

  const renderContactList = (lightText = false, stacked = false) => {
    const cls = lightText ? 'text-white/90' : 'text-slate-600';
    return (
      <div
        className={
          stacked
            ? `space-y-1.5 text-[10.5px] ${cls}`
            : `flex flex-wrap gap-x-3.5 gap-y-1 text-[10.5px] ${cls}`
        }
      >
        {resume.phone && (
          <span className="inline-flex items-center gap-1.5" dir="ltr">
            <Phone className="w-3 h-3 shrink-0 opacity-80" />
            <span className="tabular-nums">{resume.phone}</span>
          </span>
        )}
        {resume.email && (
          <span className="inline-flex items-center gap-1.5" dir="ltr">
            <Mail className="w-3 h-3 shrink-0 opacity-80" />
            <span className="break-all">{resume.email}</span>
          </span>
        )}
        {resume.location && (
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-3 h-3 shrink-0 opacity-80" />
            <span>{resume.location}</span>
          </span>
        )}
        {resume.website && (
          <span className="inline-flex items-center gap-1.5" dir="ltr">
            <Globe className="w-3 h-3 shrink-0 opacity-80" />
            <span className="break-all">{resume.website}</span>
          </span>
        )}
      </div>
    );
  };

  const renderSkillsProgress = (
    mode: 'bars' | 'rings' | 'pills',
    lightText = false
  ) => {
    const cleanSkills = resume.skills.map((s) => s.trim()).filter(Boolean);
    if (cleanSkills.length === 0) return null;

    if (mode === 'rings') {
      return (
        <div className="grid grid-cols-3 gap-2.5">
          {cleanSkills.slice(0, 6).map((skill, idx) => {
            const pct = Math.max(20, Math.min(100, resume.skillLevels?.[skill] ?? 85));
            const r = 17;
            const c = 2 * Math.PI * r;
            const dashOffset = c - (pct / 100) * c;
            return (
              <div
                key={idx}
                className="flex flex-col items-center text-center gap-1 p-1.5 rounded-xl"
                style={{
                  backgroundColor: lightText ? 'rgba(255,255,255,0.06)' : '#FFFFFF',
                }}
              >
                <div className="relative w-12 h-12 flex items-center justify-center">
                  <svg viewBox="0 0 44 44" className="w-12 h-12 -rotate-90">
                    <circle
                      cx="22"
                      cy="22"
                      r={r}
                      fill="none"
                      stroke={lightText ? 'rgba(255,255,255,0.18)' : '#E2E8F0'}
                      strokeWidth="4"
                    />
                    <circle
                      cx="22"
                      cy="22"
                      r={r}
                      fill="none"
                      stroke={lightText ? '#FBBF24' : secondary || accent}
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={c}
                      strokeDashoffset={dashOffset}
                    />
                  </svg>
                  <span
                    className={`absolute text-[9px] font-black tabular-nums ${
                      lightText ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {isResEn ? `${pct}%` : `${toPersianDigits(pct)}٪`}
                  </span>
                </div>
                <span
                  className={`text-[9px] font-bold leading-tight line-clamp-2 ${
                    lightText ? 'text-white/90' : 'text-slate-700'
                  }`}
                >
                  {skill}
                </span>
              </div>
            );
          })}
        </div>
      );
    }

    if (mode === 'bars') {
      return (
        <div className="space-y-2.5">
          {cleanSkills.map((skill, idx) => {
            const pct = Math.max(20, Math.min(100, resume.skillLevels?.[skill] ?? 85));
            return (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <span className={`font-semibold truncate ${lightText ? 'text-white' : 'text-slate-800'}`}>
                    {skill}
                  </span>
                  <span className={`text-[9px] font-bold tabular-nums ${lightText ? 'text-white/80' : 'text-slate-500'}`}>
                    {isResEn ? `${pct}%` : `${toPersianDigits(pct)}٪`}
                  </span>
                </div>
                <div
                  className={`h-2 w-full rounded-full overflow-hidden ${
                    lightText ? 'bg-white/20' : 'bg-slate-200'
                  }`}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${pct}%`,
                      background: lightText
                        ? 'linear-gradient(90deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.72) 100%)'
                        : accent,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    return (
      <div className="flex flex-wrap gap-1.5">
        {cleanSkills.map((skill, idx) => (
          <span
            key={idx}
            className="px-2 py-0.5 rounded-md text-[10px] font-semibold border"
            style={{
              backgroundColor: lightText ? 'rgba(255,255,255,0.14)' : `${accent}12`,
              borderColor: lightText ? 'rgba(255,255,255,0.28)' : `${accent}30`,
              color: lightText ? '#FFFFFF' : '#0F172A',
            }}
          >
            {skill}
          </span>
        ))}
      </div>
    );
  };

  const renderExperiencesList = (timelineStyle = false, darkCard = false) => (
    <div
      className={timelineStyle ? 'relative space-y-3.5 ps-5 border-s-2' : 'space-y-3'}
      style={timelineStyle ? { borderColor: `${accent}60` } : undefined}
    >
      {resume.experiences.map((exp) => {
        const roleProps = editableProps(`exp-role-${exp.id}`, 12);
        const companyProps = editableProps(`exp-company-${exp.id}`, 10.5);
        const hlProps = editableProps(`exp-highlights-${exp.id}`, 10.5);
        return (
          <div key={exp.id} className="relative space-y-1">
            {timelineStyle && (
              <span
                className="w-3.5 h-3.5 rounded-full absolute -start-[28px] top-1 ring-[3px] ring-white flex items-center justify-center shadow-xs"
                style={{ backgroundColor: accent }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-white" />
              </span>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4
                className={`text-[12px] font-extrabold ${darkCard ? 'text-white' : 'text-slate-900'}`}
                {...roleProps}
              >
                {exp.role}
              </h4>
              <span
                className="text-[9.5px] font-extrabold tabular-nums px-2 py-0.5 rounded-md"
                style={{
                  backgroundColor: `${accent}15`,
                  color: accent,
                }}
              >
                {exp.period}
              </span>
            </div>
            <p
              className={`text-[10.5px] font-bold ${darkCard ? 'text-slate-300' : 'text-slate-600'}`}
              {...companyProps}
            >
              {exp.company}
            </p>
            <div
              className={`text-[10.5px] leading-[1.6] whitespace-pre-line ${
                darkCard ? 'text-slate-200' : 'text-slate-700'
              }`}
              {...hlProps}
            >
              {exp.highlights}
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderEducationList = (lightText = false) => (
    <div className="space-y-2">
      {resume.education.map((edu) => {
        const degProps = editableProps(`edu-degree-${edu.id}`, 11);
        return (
          <div key={edu.id} className="flex items-baseline justify-between gap-2">
            <div>
              <p
                className={`text-[11px] font-bold ${lightText ? 'text-white' : 'text-slate-900'}`}
                {...degProps}
              >
                {edu.degree}
              </p>
              <p className={`text-[10px] ${lightText ? 'text-white/75' : 'text-slate-600'}`}>
                {edu.school}
              </p>
            </div>
            <span
              className={`text-[10px] font-bold tabular-nums shrink-0 ${
                lightText ? 'text-white/80' : 'text-slate-500'
              }`}
            >
              {edu.year}
            </span>
          </div>
        );
      })}
    </div>
  );

  const renderCoursesBlock = (lightText = false) => {
    if (!resume.courses || resume.courses.length === 0) return null;
    return (
      <div className="space-y-1.5">
        {resume.courses.map((c) => (
          <div key={c.id} className="flex items-baseline justify-between gap-2 text-[10px]">
            <div>
              <span className={`font-bold ${lightText ? 'text-white' : 'text-slate-800'}`}>
                {c.title}
              </span>
              {c.provider && (
                <span className={lightText ? 'text-white/70' : 'text-slate-500'}>
                  {' '}
                  · {c.provider}
                </span>
              )}
            </div>
            <span className={`tabular-nums shrink-0 ${lightText ? 'text-white/75' : 'text-slate-500'}`}>
              {c.year}
            </span>
          </div>
        ))}
      </div>
    );
  };

  const renderProjectsBlock = (cards = false) => {
    if (!resume.projects || resume.projects.length === 0) return null;
    return (
      <div className={cards ? 'grid grid-cols-2 gap-2' : 'space-y-2'}>
        {resume.projects.map((p) => (
          <div
            key={p.id}
            className={
              cards
                ? 'rounded-xl border p-2.5 bg-slate-50/80'
                : 'space-y-0.5'
            }
            style={cards ? { borderColor: `${accent}2E` } : undefined}
          >
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-[11px] font-extrabold text-slate-900">{p.title}</p>
              <span className="text-[9.5px] font-bold tabular-nums shrink-0" style={{ color: accent }}>
                {p.year}
              </span>
            </div>
            {p.roleOrStack && (
              <p className="text-[9.5px] font-semibold text-slate-500">{p.roleOrStack}</p>
            )}
            {p.summary && (
              <p className="text-[10px] text-slate-700 leading-[1.5]">{p.summary}</p>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderLanguagesPills = (lightText = false) => {
    const clean = resume.languages.map((l) => l.trim()).filter(Boolean);
    if (clean.length === 0) return null;
    return (
      <div className="flex flex-wrap gap-1.5 text-[10px]">
        {clean.map((l, idx) => (
          <span
            key={idx}
            className="px-2 py-0.5 rounded-full font-semibold"
            style={{
              backgroundColor: lightText ? 'rgba(255,255,255,0.16)' : `${accent}14`,
              color: lightText ? '#FFFFFF' : '#0F172A',
            }}
          >
            {l}
          </span>
        ))}
      </div>
    );
  };

  const sectionBadgeHeading = (title: string, capsule = false) =>
    capsule ? (
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold text-white mb-2" style={{ backgroundColor: accent }}>
        <span>{title}</span>
      </div>
    ) : (
      <h3
        className="text-[11px] font-extrabold uppercase tracking-wider pb-1 mb-2 border-b"
        style={{ color: accent, borderColor: `${accent}38` }}
      >
        {title}
      </h3>
    );

  // Layouts renderer
  const renderSheetBody = () => {
    const padCls = isCompactPaper ? 'p-4' : 'p-6';
    const nameProps = editableProps('fullName', isCompactPaper ? 18 : 22);
    const jobProps = editableProps('jobTitle', 12);
    const summaryProps = editableProps('summary', 11);

    // 1. Curved Modern Purple & Turquoise Split (Illustrator-Grade Curved Wave Sidebar)
    if (
      template.layout === 'curved_wave_sidebar' ||
      template.layout === 'turquoise_split'
    ) {
      const isCurved = template.layout === 'curved_wave_sidebar';
      const sidebarBg = isCurved ? accent : secondary;
      return (
        <div className="grid grid-cols-12 flex-1 relative overflow-hidden">
          {/* Sculpted SVG Curved Wave Header & Floating Soft Accent Crest */}
          <svg
            viewBox="0 0 620 130"
            preserveAspectRatio="none"
            className="absolute top-0 inset-x-0 w-full h-32 pointer-events-none z-0"
          >
            <path
              d={
                isCurved
                  ? 'M0,0 L620,0 L620,76 C495,126 340,56 185,94 C90,118 35,96 0,88 Z'
                  : 'M0,0 L620,0 L620,86 L0,52 Z'
              }
              fill={isCurved ? `${accent}14` : `${accent}18`}
            />
            {isCurved && (
              <path
                d="M0,0 L620,0 L620,44 C470,92 315,24 140,68 C65,86 25,68 0,62 Z"
                fill={`${accent}12`}
              />
            )}
          </svg>

          <aside
            className={`col-span-4 ${isCompactPaper ? 'p-3.5' : 'p-5'} text-white flex flex-col justify-between gap-4 relative z-10 overflow-hidden`}
            style={{
              background: isCurved
                ? `linear-gradient(175deg, ${sidebarBg} 0%, ${sidebarBg}EE 62%, #1E1B4B 100%)`
                : sidebarBg,
            }}
          >
            {/* Organic Curved Wave Overlay at Sidebar Top/Bottom */}
            {isCurved && (
              <svg
                viewBox="0 0 220 220"
                preserveAspectRatio="none"
                className="absolute -bottom-6 inset-x-0 w-full h-44 pointer-events-none opacity-20"
              >
                <path
                  d="M0,120 C65,65 140,155 220,90 L220,220 L0,220 Z"
                  fill="#FFFFFF"
                />
              </svg>
            )}

            <div className="space-y-4 relative z-10">
              <div className="flex flex-col items-center text-center pt-1 gap-2.5">
                <div className="p-1 rounded-full bg-white/20 shadow-md">
                  {renderAvatarOrQrReplace(isCompactPaper ? 68 : 88, true, true)}
                </div>

                <div>
                  <h1 className="text-[18px] font-black leading-tight text-white" {...nameProps}>
                    {resume.fullName || (isResEn ? 'Your Name' : 'نام و نام خانوادگی')}
                  </h1>
                  <p className="text-[10.5px] font-semibold text-white/90 mt-1" {...jobProps}>
                    {resume.jobTitle}
                  </p>
                </div>
              </div>

              <div className="pt-2.5 border-t border-white/20">
                {renderContactList(true, true)}
              </div>

              <div>
                <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-white/90 mb-2 pb-1 border-b border-white/20">
                  {labels.skills}
                </h3>
                {renderSkillsProgress('bars', true)}
              </div>

              <div>
                <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-white/90 mb-1.5 pb-1 border-b border-white/20">
                  {labels.languages}
                </h3>
                {renderLanguagesPills(true)}
              </div>
            </div>

            <div className="relative z-10">{renderSidebarQrBadge(true)}</div>
          </aside>

          <main className={`col-span-8 ${padCls} space-y-4 relative z-10 bg-white/75`}>
            <section>
              {sectionBadgeHeading(labels.summary, true)}
              <p className="text-[11px] leading-[1.7] text-slate-700" {...summaryProps}>
                {resume.summary}
              </p>
            </section>

            <section>
              {sectionBadgeHeading(labels.experience, true)}
              {renderExperiencesList(true)}
            </section>

            <div className={isLandscape ? 'grid grid-cols-2 gap-4' : 'space-y-4'}>
              <section>
                {sectionBadgeHeading(labels.education, true)}
                {renderEducationList(false)}
              </section>

              {resume.courses.length > 0 && (
                <section>
                  {sectionBadgeHeading(labels.courses, true)}
                  {renderCoursesBlock(false)}
                </section>
              )}
            </div>

            {resume.projects.length > 0 && (
              <section>
                {sectionBadgeHeading(labels.projects, true)}
                {renderProjectsBlock(true)}
              </section>
            )}
          </main>
        </div>
      );
    }

    // 2. Geometric Navy & Gold OR Infographic Color Studio (Angled SVG Banner + Donut Gauges)
    if (
      template.layout === 'geometric_diagonal' ||
      template.layout === 'infographic_studio'
    ) {
      const isGeo = template.layout === 'geometric_diagonal';
      const bannerBg = isGeo ? accent : secondary;
      const geoHighlight = isGeo ? '#F59E0B' : accent;
      return (
        <div className="flex-1 flex flex-col">
          {/* Multi-Faceted Diagonal Geometric SVG Header Banner */}
          <div
            className="relative text-white px-6 py-5 overflow-hidden"
            style={{ backgroundColor: bannerBg }}
          >
            <svg
              viewBox="0 0 640 135"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <polygon
                points={isGeo ? '390,0 640,0 640,135 310,135' : '0,85 640,22 640,135 0,135'}
                fill={geoHighlight}
                opacity="0.28"
              />
              <polygon
                points={isGeo ? '495,0 640,0 640,135 445,135' : '420,0 640,0 640,135 510,135'}
                fill="#FFFFFF"
                opacity="0.09"
              />
              <line
                x1="0"
                y1="132"
                x2="640"
                y2="132"
                stroke={geoHighlight}
                strokeWidth="4"
              />
            </svg>
            <div className="relative z-10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="shrink-0">
                  {renderAvatarOrQrReplace(isCompactPaper ? 64 : 78, true, true)}
                </div>
                <div className="min-w-0">
                  <h1 className="text-[21px] font-black leading-tight text-white" {...nameProps}>
                    {resume.fullName || (isResEn ? 'Your Name' : 'نام و نام خانوادگی')}
                  </h1>
                  <p
                    className="text-[11.5px] font-bold mt-1"
                    {...editableProps('jobTitle', 11.5, { color: '#FDE68A' })}
                  >
                    {resume.jobTitle}
                  </p>
                  <div className="mt-2">{renderContactList(true, false)}</div>
                </div>
              </div>
              {showQr && resume.qrPlacement === 'sidebar' && (
                <div className="rounded-xl bg-white p-1.5 shadow-sm shrink-0">
                  <QrCodeSvg value={qrUrl} size={50} darkColor={accent} />
                </div>
              )}
            </div>
          </div>

          <div className={`grid grid-cols-12 gap-5 ${padCls} flex-1`}>
            <div className="col-span-7 space-y-4">
              <section>
                {sectionBadgeHeading(labels.summary, !isGeo)}
                <p className="text-[11px] leading-[1.7] text-slate-700" {...summaryProps}>
                  {resume.summary}
                </p>
              </section>
              <section>
                {sectionBadgeHeading(labels.experience, !isGeo)}
                {renderExperiencesList(true)}
              </section>
              {resume.projects.length > 0 && (
                <section>
                  {sectionBadgeHeading(labels.projects, !isGeo)}
                  {renderProjectsBlock(true)}
                </section>
              )}
            </div>

            <div className="col-span-5 space-y-4">
              <section
                className="rounded-2xl p-3.5 border border-slate-200/90 shadow-xs"
                style={{ backgroundColor: template.surfaceTint }}
              >
                {sectionBadgeHeading(labels.skills, false)}
                {renderSkillsProgress('rings', false)}
              </section>
              <section>
                {sectionBadgeHeading(labels.education, false)}
                {renderEducationList(false)}
              </section>
              {resume.courses.length > 0 && (
                <section>
                  {sectionBadgeHeading(labels.courses, false)}
                  {renderCoursesBlock(false)}
                </section>
              )}
              <section>
                {sectionBadgeHeading(labels.languages, false)}
                {renderLanguagesPills(false)}
              </section>
            </div>
          </div>
        </div>
      );
    }

    // 3. Creative Mustard & Charcoal OR Dark Luxury Noir & Gold (Bold Charcoal Sidebar + Vertical Timeline Nodes)
    if (
      template.layout === 'timeline_charcoal' ||
      template.layout === 'dark_luxury'
    ) {
      const isLuxury = template.layout === 'dark_luxury';
      const darkSlate = '#1E293B';
      return (
        <div className="grid grid-cols-12 flex-1">
          <aside
            className={`col-span-4 ${isCompactPaper ? 'p-3.5' : 'p-5'} text-white flex flex-col justify-between gap-4 relative overflow-hidden`}
            style={{ backgroundColor: isLuxury ? '#0F172A' : darkSlate }}
          >
            {/* Geometric Accent Top Band */}
            <svg
              viewBox="0 0 220 56"
              preserveAspectRatio="none"
              className="absolute top-0 inset-x-0 w-full h-14 pointer-events-none"
            >
              <polygon points="0,0 220,0 220,24 0,48" fill={accent} opacity="0.22" />
            </svg>

            <div className="space-y-4 relative z-10">
              <div className="flex justify-center pt-2">
                {renderAvatarOrQrReplace(isCompactPaper ? 68 : 84, true, true)}
              </div>

              <div className="pb-3 border-b" style={{ borderColor: `${accent}66` }}>
                <h1
                  className="text-[18px] font-black leading-tight"
                  {...editableProps('fullName', isCompactPaper ? 18 : 22, { color: accent })}
                >
                  {resume.fullName || (isResEn ? 'Your Name' : 'نام و نام خانوادگی')}
                </h1>
                <p className="text-[11px] font-semibold text-slate-200 mt-1" {...jobProps}>
                  {resume.jobTitle}
                </p>
              </div>

              {renderContactList(true, true)}

              <div>
                <h3 className="text-[10.5px] font-extrabold uppercase mb-2" style={{ color: accent }}>
                  {labels.skills}
                </h3>
                {renderSkillsProgress('bars', true)}
              </div>

              <div>
                <h3 className="text-[10.5px] font-extrabold uppercase mb-1.5" style={{ color: accent }}>
                  {labels.languages}
                </h3>
                {renderLanguagesPills(true)}
              </div>
            </div>

            <div className="relative z-10">{renderSidebarQrBadge(true)}</div>
          </aside>

          <main
            className={`col-span-8 ${padCls} space-y-4`}
            style={
              isLuxury
                ? {
                    background: 'linear-gradient(180deg, #FFFDF8 0%, #FFFFFF 100%)',
                    borderInlineStart: `3px solid ${accent}`,
                  }
                : undefined
            }
          >
            <section>
              {sectionBadgeHeading(labels.summary, false)}
              <p className="text-[11px] leading-[1.7] text-slate-700" {...summaryProps}>
                {resume.summary}
              </p>
            </section>
            <section>
              {sectionBadgeHeading(labels.experience, false)}
              {renderExperiencesList(true)}
            </section>
            <section>
              {sectionBadgeHeading(labels.education, false)}
              {renderEducationList(false)}
            </section>
            {resume.courses.length > 0 && (
              <section>
                {sectionBadgeHeading(labels.courses, false)}
                {renderCoursesBlock(false)}
              </section>
            )}
            {resume.projects.length > 0 && (
              <section>
                {sectionBadgeHeading(labels.projects, false)}
                {renderProjectsBlock(true)}
              </section>
            )}
          </main>
        </div>
      );
    }

    // 4. Editorial, Executive Gold, Clinical Scholar, Diplomatic Frame
    const isDiplomatic = template.layout === 'diplomatic_frame';
    const isExecutive = template.layout === 'executive_gold';
    const isClinical = template.layout === 'clinical_clean';

    return (
      <div
        className={`flex-1 ${padCls} space-y-4`}
        style={
          isDiplomatic
            ? { border: `6px double ${accent}` }
            : isExecutive
              ? { borderTop: `8px solid ${accent}` }
              : undefined
        }
      >
        <header
          className={`pb-4 border-b-2 flex items-start justify-between gap-4 rounded-xl ${
            isClinical ? 'p-4' : ''
          }`}
          style={{
            borderColor: accent,
            backgroundColor: isClinical ? template.surfaceTint : 'transparent',
          }}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            {renderAvatarOrQrReplace(isCompactPaper ? 64 : 76, false)}
            <div className="min-w-0">
              <h1
                className="text-[22px] font-black leading-tight ps-3"
                {...editableProps('fullName', isCompactPaper ? 18 : 22, {
                  color: isExecutive ? accent : '#0F172A',
                  borderInlineStart:
                    template.layout === 'minimal_editorial' ? `4px solid ${accent}` : undefined,
                })}
              >
                {resume.fullName || (isResEn ? 'Your Name' : 'نام و نام خانوادگی')}
              </h1>
              <p
                className="text-[12px] font-bold mt-1"
                {...editableProps('jobTitle', 12, { color: accent })}
              >
                {resume.jobTitle}
              </p>
              <div className="mt-2">{renderContactList(false, false)}</div>
            </div>
          </div>

          {showQr && resume.qrPlacement === 'sidebar' && (
            <div className="rounded-xl bg-white p-1.5 border border-slate-200 shadow-xs shrink-0 text-center">
              <QrCodeSvg value={qrUrl} size={48} darkColor="#0F1E3D" />
            </div>
          )}
        </header>

        <section>
          {sectionBadgeHeading(labels.summary)}
          <p className="text-[11px] leading-[1.7] text-slate-700" {...summaryProps}>
            {resume.summary}
          </p>
        </section>

        <div className={isLandscape ? 'grid grid-cols-12 gap-5' : 'space-y-4'}>
          <div className={isLandscape ? 'col-span-7 space-y-4' : 'space-y-4'}>
            <section>
              {sectionBadgeHeading(labels.experience)}
              {renderExperiencesList(false)}
            </section>
            {resume.projects.length > 0 && (
              <section>
                {sectionBadgeHeading(labels.projects)}
                {renderProjectsBlock(true)}
              </section>
            )}
          </div>

          <div className={isLandscape ? 'col-span-5 space-y-4' : 'grid grid-cols-12 gap-4'}>
            <section className={isLandscape ? '' : 'col-span-6'}>
              {sectionBadgeHeading(labels.education)}
              {renderEducationList(false)}
              {resume.courses.length > 0 && (
                <div className="mt-3">
                  {sectionBadgeHeading(labels.courses)}
                  {renderCoursesBlock(false)}
                </div>
              )}
            </section>
            <section className={isLandscape ? '' : 'col-span-6'}>
              {sectionBadgeHeading(labels.skills)}
              {renderSkillsProgress('pills', false)}
              {resume.languages.length > 0 && (
                <div className="mt-3">
                  {sectionBadgeHeading(labels.languages)}
                  {renderLanguagesPills(false)}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    );
  };

  // Handle dragging custom text boxes & horizontal dividers
  const handleBlockPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    block: ResumeCustomBlock
  ) => {
    if (!manualEditMode) return;
    e.stopPropagation();
    setActiveFieldKey(null);
    setActiveBlockId(block.id);
    setDragState({
      blockId: block.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: block.xPct,
      origY: block.yPct,
    });
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handleSheetPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState || !onPatchResume || !activeRef.current) return;
    const rect = activeRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dxPct = ((e.clientX - dragState.startX) / rect.width) * 100;
    const dyPct = ((e.clientY - dragState.startY) / rect.height) * 100;
    const nextX = Math.max(4, Math.min(88, dragState.origX + dxPct));
    const nextY = Math.max(4, Math.min(92, dragState.origY + dyPct));
    onPatchResume((prev) => ({
      ...prev,
      customBlocks: (prev.customBlocks || []).map((b) =>
        b.id === dragState.blockId ? { ...b, xPct: Math.round(nextX * 10) / 10, yPct: Math.round(nextY * 10) / 10 } : b
      ),
    }));
  };

  const handleSheetPointerUp = () => {
    setDragState(null);
  };

  const activeFieldStyleObj = activeFieldKey ? resume.manualStyleMap?.[activeFieldKey] || {} : {};
  const activeBlockObj = activeBlockId
    ? (resume.customBlocks || []).find((b) => b.id === activeBlockId) || null
    : null;

  return (
    <div className="relative w-full">
      {/* Lightweight Floating Formatting Toolbar in Manual Canvas Edit Mode */}
      {manualEditMode && (activeFieldKey || activeBlockObj) && (
        <div
          dir={isResEn ? 'ltr' : 'rtl'}
          className="no-print mb-2 mx-auto w-fit max-w-full flex flex-wrap items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-slate-900 text-white shadow-xl border border-slate-700 z-40"
        >
          <button
            type="button"
            title="Bold"
            onClick={() => {
              if (activeFieldKey) {
                updateFieldStyle(activeFieldKey, { bold: !activeFieldStyleObj.bold });
              } else if (activeBlockObj && onPatchResume) {
                onPatchResume((prev) => ({
                  ...prev,
                  customBlocks: prev.customBlocks.map((b) =>
                    b.id === activeBlockObj.id ? { ...b, bold: !b.bold } : b
                  ),
                }));
              }
            }}
            className={`p-1.5 rounded-lg cursor-pointer ${
              (activeFieldKey ? activeFieldStyleObj.bold : activeBlockObj?.bold)
                ? 'bg-sky-500 text-white'
                : 'hover:bg-white/10'
            }`}
          >
            <Bold className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            title={isResEn ? 'Smaller text' : 'کوچک‌تر'}
            onClick={() => {
              if (activeFieldKey) {
                updateFieldStyle(activeFieldKey, {
                  fontSizeDelta: Math.max(-4, (activeFieldStyleObj.fontSizeDelta ?? 0) - 1),
                });
              } else if (activeBlockObj && onPatchResume) {
                onPatchResume((prev) => ({
                  ...prev,
                  customBlocks: prev.customBlocks.map((b) =>
                    b.id === activeBlockObj.id
                      ? { ...b, fontSizePx: Math.max(9, (b.fontSizePx ?? 12) - 1) }
                      : b
                  ),
                }));
              }
            }}
            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer text-[11px] font-bold"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            title={isResEn ? 'Larger text' : 'بزرگ‌تر'}
            onClick={() => {
              if (activeFieldKey) {
                updateFieldStyle(activeFieldKey, {
                  fontSizeDelta: Math.min(10, (activeFieldStyleObj.fontSizeDelta ?? 0) + 1),
                });
              } else if (activeBlockObj && onPatchResume) {
                onPatchResume((prev) => ({
                  ...prev,
                  customBlocks: prev.customBlocks.map((b) =>
                    b.id === activeBlockObj.id
                      ? { ...b, fontSizePx: Math.min(28, (b.fontSizePx ?? 12) + 1) }
                      : b
                  ),
                }));
              }
            }}
            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer text-[11px] font-bold"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>

          <div className="h-4 w-px bg-slate-700 mx-0.5" />

          {(['right', 'center', 'left'] as const).map((al) => {
            const Icon = al === 'right' ? AlignRight : al === 'center' ? AlignCenter : AlignLeft;
            return (
              <button
                key={al}
                type="button"
                onClick={() => {
                  if (activeFieldKey) {
                    updateFieldStyle(activeFieldKey, { align: al });
                  } else if (activeBlockObj && onPatchResume) {
                    onPatchResume((prev) => ({
                      ...prev,
                      customBlocks: prev.customBlocks.map((b) =>
                        b.id === activeBlockObj.id ? { ...b, align: al } : b
                      ),
                    }));
                  }
                }}
                className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            );
          })}

          <div className="h-4 w-px bg-slate-700 mx-0.5" />

          <div className="flex items-center gap-1">
            {TEXT_COLOR_SWATCHES.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`Text color ${hex}`}
                onClick={() => {
                  if (activeFieldKey) {
                    updateFieldStyle(activeFieldKey, { color: hex });
                  } else if (activeBlockObj && onPatchResume) {
                    onPatchResume((prev) => ({
                      ...prev,
                      customBlocks: prev.customBlocks.map((b) =>
                        b.id === activeBlockObj.id ? { ...b, color: hex } : b
                      ),
                    }));
                  }
                }}
                className="w-4 h-4 rounded-full border border-white/60 cursor-pointer"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>

          {activeBlockObj && activeBlockObj.kind === 'text' && onPatchResume && (
            <button
              type="button"
              title={isResEn ? 'Toggle Box Border' : 'کادر دور متن'}
              onClick={() =>
                onPatchResume((prev) => ({
                  ...prev,
                  customBlocks: prev.customBlocks.map((b) =>
                    b.id === activeBlockObj.id ? { ...b, showBorder: !b.showBorder } : b
                  ),
                }))
              }
              className={`p-1.5 rounded-lg cursor-pointer ${
                activeBlockObj.showBorder ? 'bg-sky-500 text-white' : 'hover:bg-white/10'
              }`}
            >
              <Square className="w-3.5 h-3.5" />
            </button>
          )}

          {activeBlockObj && onPatchResume && (
            <button
              type="button"
              title={isResEn ? 'Delete block' : 'حذف'}
              onClick={() => {
                onPatchResume((prev) => ({
                  ...prev,
                  customBlocks: prev.customBlocks.filter((b) => b.id !== activeBlockObj.id),
                }));
                setActiveBlockId(null);
              }}
              className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/20 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setActiveFieldKey(null);
              setActiveBlockId(null);
            }}
            className="ms-1 px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-[10.5px] font-bold flex items-center gap-1 cursor-pointer"
          >
            <Check className="w-3 h-3" />
            <span>{isResEn ? 'Done' : 'تایید'}</span>
          </button>
        </div>
      )}

      {/* Main Paper Sheet (Exact Aspect-Ratio Match to ScaledPaperFrame / Print) */}
      <div
        ref={activeRef}
        data-testid={dataTestId}
        dir={isResEn ? 'ltr' : 'rtl'}
        lang={isResEn ? 'en' : 'fa'}
        onPointerMove={handleSheetPointerMove}
        onPointerUp={handleSheetPointerUp}
        onClick={() => {
          if (manualEditMode) {
            setActiveFieldKey(null);
            setActiveBlockId(null);
          }
        }}
        className="relative w-full bg-white text-slate-900 shadow-lg overflow-hidden select-none flex flex-col"
        style={{
          width: unscaledForPrint ? `${widthPx}px` : '100%',
          minHeight: `${heightPx}px`,
          fontFamily: isResEn ? 'Inter, Plus Jakarta Sans, system-ui, sans-serif' : 'Vazirmatn, Tahoma, sans-serif',
          ['--resume-accent' as string]: accent,
        }}
      >
        {renderSheetBody()}

        {/* Draggable Custom Text Boxes & Horizontal Divider Lines */}
        {(resume.customBlocks || []).map((block) => {
          const isSelected = manualEditMode && activeBlockId === block.id;
          if (block.kind === 'divider') {
            return (
              <div
                key={block.id}
                onPointerDown={(e) => handleBlockPointerDown(e, block)}
                style={{
                  left: `${block.xPct}%`,
                  top: `${block.yPct}%`,
                  width: `${block.widthPct}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`absolute z-25 py-2 ${
                  manualEditMode ? 'cursor-move' : 'pointer-events-none'
                } ${isSelected ? 'ring-2 ring-sky-400 rounded bg-sky-50/40 px-1' : ''}`}
              >
                <div
                  className="w-full rounded-full"
                  style={{
                    height: '2.5px',
                    backgroundColor: block.color || accent,
                  }}
                />
              </div>
            );
          }

          return (
            <div
              key={block.id}
              onPointerDown={(e) => handleBlockPointerDown(e, block)}
              style={{
                left: `${block.xPct}%`,
                top: `${block.yPct}%`,
                width: `${block.widthPct}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className={`absolute z-25 rounded-lg transition-shadow ${
                manualEditMode ? 'cursor-move' : ''
              } ${isSelected ? 'ring-2 ring-sky-500 shadow-lg' : ''} ${
                block.showBorder ? 'border bg-white/95 p-2 shadow-xs' : 'bg-white/85 px-1.5 py-1'
              }`}
            >
              {manualEditMode ? (
                <textarea
                  rows={Math.max(1, (block.text || '').split('\n').length)}
                  value={block.text || ''}
                  onPointerDown={(e) => e.stopPropagation()}
                  onFocus={() => setActiveBlockId(block.id)}
                  onChange={(e) => {
                    if (!onPatchResume) return;
                    const val = e.target.value;
                    onPatchResume((prev) => ({
                      ...prev,
                      customBlocks: prev.customBlocks.map((b) =>
                        b.id === block.id ? { ...b, text: val } : b
                      ),
                    }));
                  }}
                  style={{
                    fontWeight: block.bold ? 800 : 500,
                    fontSize: `${block.fontSizePx || 12}px`,
                    color: block.color || '#0F172A',
                    textAlign: block.align || (isResEn ? 'left' : 'right'),
                  }}
                  className="w-full bg-transparent resize-none focus:outline-none leading-relaxed overflow-hidden"
                />
              ) : (
                <p
                  style={{
                    fontWeight: block.bold ? 800 : 500,
                    fontSize: `${block.fontSizePx || 12}px`,
                    color: block.color || '#0F172A',
                    textAlign: block.align || (isResEn ? 'left' : 'right'),
                  }}
                  className="whitespace-pre-line leading-relaxed"
                >
                  {block.text}
                </p>
              )}
            </div>
          );
        })}

        {/* Free Tier Draft Watermark (NEVER rendered on Pro, Ultra, or Single-Unlocked) */}
        {tierMode === 'free' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center z-30"
          >
            <div className="-rotate-30 text-slate-400/25 font-black text-3xl sm:text-4xl tracking-wider whitespace-nowrap border-4 border-slate-400/20 px-6 py-3 rounded-2xl">
              {isResEn ? 'DESKOPLUS FREE PREVIEW' : 'پیش‌نمایش رایگان دسکو پلاس'}
            </div>
          </div>
        )}

        {/* Subtle Bottom Credit ONLY on Pro (ZERO on Ultra or Single-Unlocked) */}
        {tierMode === 'pro' && (
          <div className="pointer-events-none absolute bottom-1.5 inset-x-0 text-center text-[9px] text-slate-400 font-medium z-20">
            deskoplus.ir
          </div>
        )}
      </div>
    </div>
  );
};
