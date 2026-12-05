import React, { memo } from 'react';
import { BlogSvgTopic } from '../types/sanadino';

interface BlogTopicSvgProps {
  topic?: BlogSvgTopic;
  postId?: string;
  variant?: 'scale' | 'invoice' | 'shield' | 'pen';
  size?: 'card' | 'hero' | 'thumb';
}

type ExtendedScene =
  | BlogSvgTopic
  | 'construction'
  | 'notice'
  | 'custody'
  | 'property'
  | 'digital';

const SCENE_PALETTES: Record<
  ExtendedScene,
  { bgLight: string; bgDark: string; accent: string; pill: string; captionFa: string }
> = {
  rental: {
    bgLight: 'from-slate-50 via-blue-50/75 to-indigo-100/60',
    bgDark: 'dark:from-[#0E1525] dark:via-[#12203F] dark:to-[#131B2E]',
    accent: 'text-[#0F1E3D] dark:text-sky-300',
    pill: 'bg-blue-600/12 text-blue-700 dark:text-sky-300',
    captionFa: 'حقوق املاک و اجاره‌نامه',
  },
  property: {
    bgLight: 'from-blue-50/80 via-slate-50 to-sky-100/70',
    bgDark: 'dark:from-[#0D182D] dark:via-[#132142] dark:to-[#0E1525]',
    accent: 'text-blue-800 dark:text-sky-300',
    pill: 'bg-blue-600/12 text-blue-700 dark:text-sky-300',
    captionFa: 'سند رسمی و مبایعه‌نامه ملک',
  },
  construction: {
    bgLight: 'from-amber-50/70 via-slate-50 to-indigo-50/80',
    bgDark: 'dark:from-[#171625] dark:via-[#141F3A] dark:to-[#0E1525]',
    accent: 'text-amber-700 dark:text-amber-300',
    pill: 'bg-amber-600/12 text-amber-700 dark:text-amber-300',
    captionFa: 'مشارکت ساخت و پیش‌فروش',
  },
  vehicle: {
    bgLight: 'from-sky-50/85 via-slate-50 to-indigo-50/85',
    bgDark: 'dark:from-[#0D1628] dark:via-[#111E39] dark:to-[#0F172A]',
    accent: 'text-sky-700 dark:text-sky-300',
    pill: 'bg-sky-600/12 text-sky-700 dark:text-sky-300',
    captionFa: 'نقل و انتقال و تعویض پلاک',
  },
  freelance: {
    bgLight: 'from-violet-50/85 via-slate-50 to-blue-50/80',
    bgDark: 'dark:from-[#14142E] dark:via-[#141B36] dark:to-[#0E1525]',
    accent: 'text-violet-700 dark:text-violet-300',
    pill: 'bg-violet-600/12 text-violet-700 dark:text-violet-300',
    captionFa: 'پروژه‌های نرم‌افزار و فریلنسری',
  },
  digital: {
    bgLight: 'from-fuchsia-50/70 via-slate-50 to-indigo-50/80',
    bgDark: 'dark:from-[#19132E] dark:via-[#141A35] dark:to-[#0E1525]',
    accent: 'text-indigo-700 dark:text-indigo-300',
    pill: 'bg-indigo-600/12 text-indigo-700 dark:text-indigo-300',
    captionFa: 'سئو، اپلیکیشن و SLA فنی',
  },
  check: {
    bgLight: 'from-emerald-50/75 via-slate-50 to-teal-50/80',
    bgDark: 'dark:from-[#0C1921] dark:via-[#0F2130] dark:to-[#0F172A]',
    accent: 'text-emerald-700 dark:text-emerald-300',
    pill: 'bg-emerald-600/12 text-emerald-700 dark:text-emerald-300',
    captionFa: 'چک صیادی و اسناد بانکی',
  },
  mahriyeh: {
    bgLight: 'from-rose-50/80 via-amber-50/45 to-slate-50',
    bgDark: 'dark:from-[#1D1326] dark:via-[#1B172F] dark:to-[#0E1525]',
    accent: 'text-rose-700 dark:text-rose-300',
    pill: 'bg-rose-600/12 text-rose-700 dark:text-rose-300',
    captionFa: 'مهریه، شاخص و سکه بهار آزادی',
  },
  partnership: {
    bgLight: 'from-indigo-50/85 via-slate-50 to-sky-50/75',
    bgDark: 'dark:from-[#111630] dark:via-[#13203C] dark:to-[#0E1525]',
    accent: 'text-indigo-700 dark:text-indigo-300',
    pill: 'bg-indigo-600/12 text-indigo-700 dark:text-indigo-300',
    captionFa: 'شراکت تجاری و نمایندگی فروش',
  },
  undertaking: {
    bgLight: 'from-amber-50/75 via-slate-50 to-blue-50/65',
    bgDark: 'dark:from-[#1B1826] dark:via-[#141B30] dark:to-[#0D1322]',
    accent: 'text-amber-700 dark:text-amber-300',
    pill: 'bg-amber-600/12 text-amber-700 dark:text-amber-300',
    captionFa: 'سفته و تعهدنامه رسمی',
  },
  notice: {
    bgLight: 'from-red-50/70 via-slate-50 to-amber-50/50',
    bgDark: 'dark:from-[#1E1424] dark:via-[#191930] dark:to-[#0E1525]',
    accent: 'text-rose-800 dark:text-rose-300',
    pill: 'bg-rose-600/12 text-rose-700 dark:text-rose-300',
    captionFa: 'اظهارنامه، اقاله و فسخ قانونی',
  },
  custody: {
    bgLight: 'from-teal-50/80 via-slate-50 to-emerald-50/75',
    bgDark: 'dark:from-[#0C1D24] dark:via-[#102331] dark:to-[#0E1525]',
    accent: 'text-teal-700 dark:text-teal-300',
    pill: 'bg-teal-600/12 text-teal-700 dark:text-teal-300',
    captionFa: 'امانت‌نامه و تحویل تجهیزات',
  },
  invoice: {
    bgLight: 'from-cyan-50/80 via-slate-50 to-blue-50/85',
    bgDark: 'dark:from-[#0D1A2B] dark:via-[#11213A] dark:to-[#0E1525]',
    accent: 'text-cyan-700 dark:text-cyan-300',
    pill: 'bg-cyan-600/12 text-cyan-700 dark:text-cyan-300',
    captionFa: 'فاکتور رسمی و مالیات ۱۰٪',
  },
  diyeh: {
    bgLight: 'from-slate-100/85 via-indigo-50/75 to-blue-50/75',
    bgDark: 'dark:from-[#0F1529] dark:via-[#161D3D] dark:to-[#0D1322]',
    accent: 'text-[#0F1E3D] dark:text-indigo-300',
    pill: 'bg-indigo-600/12 text-indigo-700 dark:text-indigo-300',
    captionFa: 'نرخ دیه و اَرش قوه قضائیه',
  },
  employment: {
    bgLight: 'from-teal-50/80 via-slate-50 to-blue-50/80',
    bgDark: 'dark:from-[#0D1B22] dark:via-[#112036] dark:to-[#0E1525]',
    accent: 'text-teal-700 dark:text-teal-300',
    pill: 'bg-teal-600/12 text-teal-700 dark:text-teal-300',
    captionFa: 'قانون کار، سنوات و NDA',
  },
};

function resolveScene(
  topic?: BlogSvgTopic,
  postId?: string,
  variant?: 'scale' | 'invoice' | 'shield' | 'pen'
): ExtendedScene {
  if (postId) {
    if (postId.includes('construction') || postId.includes('presale-building')) return 'construction';
    if (postId.includes('pre-sale-property')) return 'property';
    if (postId.includes('notice') || postId.includes('iqaleh')) return 'notice';
    if (postId.includes('custody')) return 'custody';
    if (postId.includes('mobile-app-seo')) return 'digital';
  }
  if (topic) return topic;
  if (variant === 'invoice') return 'invoice';
  if (variant === 'shield') return 'employment';
  if (variant === 'pen') return 'undertaking';
  return 'diyeh';
}

export const BlogTopicSvg: React.FC<BlogTopicSvgProps> = memo(
  ({ topic, postId, variant, size = 'card' }) => {
    const resolved = resolveScene(topic, postId, variant);
    const palette = SCENE_PALETTES[resolved];

    const heightClass =
      size === 'hero' ? 'h-full min-h-[240px] sm:min-h-[340px]' : size === 'thumb' ? 'h-full' : 'h-full';

    const svgSizeClass =
      size === 'hero'
        ? 'w-56 h-40 sm:w-80 sm:h-52'
        : size === 'thumb'
          ? 'w-32 h-24'
          : 'w-48 h-32';

    return (
      <div
        className={`relative w-full ${heightClass} bg-gradient-to-br ${palette.bgLight} ${palette.bgDark} border-b border-slate-200/70 dark:border-slate-800/80 flex items-center justify-center overflow-hidden select-none`}
      >
        {/* Subtle Architectural Blueprint Grid */}
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full opacity-[0.065] dark:opacity-[0.09] text-slate-900 dark:text-white"
        >
          <defs>
            <pattern
              id={`grid-${resolved}-${size}`}
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeWidth="0.7" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#grid-${resolved}-${size})`} />
        </svg>

        {/* Soft Ambient Corner Glow */}
        <div
          aria-hidden="true"
          className="absolute -bottom-12 -end-10 w-44 h-44 rounded-full bg-current opacity-[0.05] blur-2xl pointer-events-none"
        />

        {/* Bespoke Multi-Layer Editorial Vector Scene */}
        <div className={`relative z-10 ${palette.accent} flex items-center justify-center`}>
          {(resolved === 'rental' || resolved === 'property') && (
            <svg viewBox="0 0 220 140" fill="none" className={svgSizeClass} aria-hidden="true">
              {/* Background Architectural Blueprint */}
              <rect x="18" y="20" width="110" height="100" rx="10" fill="white" fillOpacity="0.7" stroke="currentColor" strokeWidth="2" />
              <path d="M36 62L73 34L110 62V102H36V62Z" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
              <rect x="61" y="72" width="24" height="30" rx="3" fill="white" stroke="currentColor" strokeWidth="2" />
              {/* Foreground Contract Sheet & Key/Seal */}
              <rect x="112" y="28" width="90" height="92" rx="9" fill="white" stroke="#1E3A8A" strokeWidth="2.2" />
              <line x1="126" y1="46" x2="188" y2="46" stroke="#1E3A8A" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="126" y1="59" x2="182" y2="59" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
              <line x1="126" y1="70" x2="170" y2="70" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
              <line x1="126" y1="81" x2="184" y2="81" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
              <circle cx="176" cy="100" r="14" fill="#2563EB" fillOpacity="0.15" stroke="#2563EB" strokeWidth="2" />
              <path d="M170 100L174 104L182 96" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}

          {resolved === 'construction' && (
            <svg viewBox="0 0 220 140" fill="none" className={svgSizeClass} aria-hidden="true">
              <rect x="26" y="34" width="56" height="88" rx="4" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="2.2" />
              <rect x="36" y="48" width="14" height="12" rx="2" fill="white" stroke="currentColor" strokeWidth="1.6" />
              <rect x="58" y="48" width="14" height="12" rx="2" fill="white" stroke="currentColor" strokeWidth="1.6" />
              <rect x="36" y="68" width="14" height="12" rx="2" fill="white" stroke="currentColor" strokeWidth="1.6" />
              <rect x="58" y="68" width="14" height="12" rx="2" fill="white" stroke="currentColor" strokeWidth="1.6" />
              <rect x="36" y="88" width="14" height="12" rx="2" fill="white" stroke="currentColor" strokeWidth="1.6" />
              <rect x="58" y="88" width="14" height="12" rx="2" fill="white" stroke="currentColor" strokeWidth="1.6" />
              {/* Crane & Blueprint Contract */}
              <path d="M98 122V22H184" stroke="#D97706" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              <line x1="98" y1="42" x2="122" y2="22" stroke="#D97706" strokeWidth="2" />
              <line x1="168" y1="22" x2="168" y2="54" stroke="#D97706" strokeWidth="2" strokeDasharray="3 3" />
              <rect x="128" y="58" width="66" height="62" rx="8" fill="white" stroke="currentColor" strokeWidth="2.2" />
              <line x1="140" y1="74" x2="182" y2="74" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              <line x1="140" y1="86" x2="176" y2="86" stroke="currentColor" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
              <circle cx="174" cy="102" r="9" fill="#059669" fillOpacity="0.18" stroke="#059669" strokeWidth="1.8" />
              <path d="M170 102L173 105L178 99" stroke="#059669" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          )}

          {resolved === 'vehicle' && (
            <svg viewBox="0 0 220 140" fill="none" className={svgSizeClass} aria-hidden="true">
              {/* Green Title / Plate Strip */}
              <rect x="24" y="18" width="112" height="28" rx="6" fill="white" stroke="#2563EB" strokeWidth="2.2" />
              <rect x="29" y="23" width="16" height="18" rx="3" fill="#2563EB" />
              <line x1="54" y1="32" x2="124" y2="32" stroke="currentColor" strokeWidth="2.4" strokeDasharray="7 5" strokeLinecap="round" />
              {/* Vehicle Profile */}
              <path
                d="M24 90L38 64C41 59 46 56 52 56H104C110 56 115 59 118 64L132 90V110C132 114 129 117 125 117H117C113 117 110 114 110 110V104H46V110C46 114 43 117 39 117H31C27 117 24 114 24 110V90Z"
                fill="currentColor"
                fillOpacity="0.11"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <circle cx="42" cy="91" r="6" fill="white" stroke="currentColor" strokeWidth="2.2" />
              <circle cx="114" cy="91" r="6" fill="white" stroke="currentColor" strokeWidth="2.2" />
              {/* Transfer Deed Card */}
              <rect x="138" y="34" width="64" height="84" rx="8" fill="white" stroke="#059669" strokeWidth="2.2" />
              <line x1="148" y1="52" x2="192" y2="52" stroke="#0F1E3D" strokeWidth="2.4" strokeLinecap="round" />
              <line x1="148" y1="64" x2="188" y2="64" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
              <line x1="148" y1="75" x2="180" y2="75" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
              <circle cx="170" cy="98" r="11" fill="#10B981" fillOpacity="0.16" stroke="#059669" strokeWidth="2" />
              <path d="M165 98L169 102L176 94" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}

          {(resolved === 'freelance' || resolved === 'digital') && (
            <svg viewBox="0 0 220 140" fill="none" className={svgSizeClass} aria-hidden="true">
              <rect x="26" y="24" width="124" height="78" rx="10" fill="white" stroke="currentColor" strokeWidth="2.4" />
              <path d="M16 108H160L150 120H26L16 108Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
              <path d="M62 52L48 63L62 74" stroke="#7C3AED" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M112 52L126 63L112 74" stroke="#7C3AED" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              <line x1="94" y1="47" x2="82" y2="79" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              {/* Contract & KPI Milestone Card */}
              <rect x="132" y="34" width="68" height="82" rx="9" fill="white" stroke="#4F46E5" strokeWidth="2.2" />
              <line x1="144" y1="52" x2="188" y2="52" stroke="#4F46E5" strokeWidth="2.4" strokeLinecap="round" />
              <rect x="144" y="64" width="44" height="12" rx="3" fill="#10B981" fillOpacity="0.16" stroke="#059669" strokeWidth="1.6" />
              <line x1="144" y1="88" x2="184" y2="88" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
              <circle cx="182" cy="102" r="9" fill="#10B981" fillOpacity="0.2" stroke="#10B981" strokeWidth="2" />
              <path d="M178 102L181 105L186 99" stroke="#10B981" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}

          {resolved === 'check' && (
            <svg viewBox="0 0 220 140" fill="none" className={svgSizeClass} aria-hidden="true">
              <rect x="20" y="28" width="180" height="86" rx="11" fill="white" stroke="currentColor" strokeWidth="2.4" />
              <rect x="34" y="42" width="52" height="14" rx="4" fill="#10B981" fillOpacity="0.2" stroke="#059669" strokeWidth="1.8" />
              <line x1="100" y1="49" x2="184" y2="49" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              <line x1="34" y1="70" x2="184" y2="70" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="5 4" strokeLinecap="round" />
              <rect x="34" y="84" width="64" height="12" rx="3" fill="currentColor" fillOpacity="0.14" />
              <path d="M132 95C141 85 150 98 160 88C167 82 174 91 182 89" stroke="#059669" strokeWidth="2.6" strokeLinecap="round" />
              <circle cx="176" cy="40" r="13" fill="#059669" fillOpacity="0.18" stroke="#059669" strokeWidth="2" />
              <path d="M171 40L175 44L182 36" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}

          {resolved === 'mahriyeh' && (
            <svg viewBox="0 0 220 140" fill="none" className={svgSizeClass} aria-hidden="true">
              <circle cx="64" cy="78" r="28" fill="#F59E0B" fillOpacity="0.22" stroke="#D97706" strokeWidth="2.4" />
              <circle cx="64" cy="78" r="19" stroke="#D97706" strokeWidth="1.8" strokeDasharray="4 3" />
              <circle cx="104" cy="60" r="28" fill="#F59E0B" fillOpacity="0.18" stroke="#D97706" strokeWidth="2.4" />
              <circle cx="104" cy="60" r="19" stroke="#D97706" strokeWidth="1.8" />
              <rect x="136" y="34" width="64" height="78" rx="9" fill="white" stroke="#E11D48" strokeWidth="2.2" />
              <path d="M148 92L162 72L173 79L188 52" stroke="#E11D48" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M178 52H188V62" stroke="#E11D48" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}

          {resolved === 'partnership' && (
            <svg viewBox="0 0 220 140" fill="none" className={svgSizeClass} aria-hidden="true">
              <circle cx="76" cy="64" r="32" fill="#4F46E5" fillOpacity="0.13" stroke="currentColor" strokeWidth="2.4" />
              <circle cx="114" cy="64" r="32" fill="#0EA5E9" fillOpacity="0.15" stroke="#2563EB" strokeWidth="2.4" />
              <path d="M95 39C104 47 108 55 108 64C108 73 104 81 95 89C86 81 82 73 82 64C82 55 86 47 95 39Z" fill="#4F46E5" fillOpacity="0.28" />
              <rect x="138" y="32" width="62" height="82" rx="8" fill="white" stroke="currentColor" strokeWidth="2.2" />
              <line x1="150" y1="50" x2="188" y2="50" stroke="#4F46E5" strokeWidth="2.4" strokeLinecap="round" />
              <line x1="150" y1="64" x2="184" y2="64" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
              <line x1="150" y1="76" x2="176" y2="76" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
              <text x="169" y="100" textAnchor="middle" fill="#4F46E5" fontSize="11" fontWeight="bold">50 / 50</text>
            </svg>
          )}

          {(resolved === 'undertaking' || resolved === 'notice') && (
            <svg viewBox="0 0 220 140" fill="none" className={svgSizeClass} aria-hidden="true">
              <rect x="44" y="20" width="96" height="104" rx="10" fill="white" stroke="currentColor" strokeWidth="2.4" />
              <line x1="60" y1="42" x2="124" y2="42" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
              <line x1="60" y1="57" x2="124" y2="57" stroke="currentColor" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
              <line x1="60" y1="70" x2="108" y2="70" stroke="currentColor" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
              <line x1="60" y1="83" x2="116" y2="83" stroke="currentColor" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
              <circle cx="156" cy="86" r="24" fill={resolved === 'notice' ? '#E11D48' : '#D97706'} fillOpacity="0.16" stroke={resolved === 'notice' ? '#BE123C' : '#D97706'} strokeWidth="2.4" />
              <circle cx="156" cy="86" r="18" stroke={resolved === 'notice' ? '#BE123C' : '#D97706'} strokeWidth="1.2" strokeDasharray="3 2" />
              <path d="M148 86L154 92L165 80" stroke={resolved === 'notice' ? '#BE123C' : '#D97706'} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}

          {resolved === 'invoice' && (
            <svg viewBox="0 0 220 140" fill="none" className={svgSizeClass} aria-hidden="true">
              <path
                d="M52 18H142V118L130 110L118 118L106 110L94 118L82 110L70 118L58 110L52 115V18Z"
                fill="white"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <line x1="68" y1="38" x2="126" y2="38" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
              <line x1="68" y1="54" x2="112" y2="54" stroke="currentColor" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
              <line x1="68" y1="68" x2="124" y2="68" stroke="currentColor" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
              <rect x="68" y="82" width="58" height="18" rx="4" fill="#0EA5E9" fillOpacity="0.2" stroke="#0284C7" strokeWidth="1.8" />
              <text x="97" y="94" textAnchor="middle" fill="#0284C7" fontSize="10" fontWeight="bold">
                10% VAT
              </text>
              <circle cx="164" cy="76" r="20" fill="#0EA5E9" fillOpacity="0.16" stroke="#0284C7" strokeWidth="2.2" />
              <path d="M156 76L162 82L173 70" stroke="#0284C7" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          )}

          {resolved === 'diyeh' && (
            <svg viewBox="0 0 220 140" fill="none" className={svgSizeClass} aria-hidden="true">
              <line x1="110" y1="22" x2="110" y2="116" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
              <line x1="78" y1="116" x2="142" y2="116" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
              <line x1="48" y1="40" x2="172" y2="40" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M48 40L32 82H64L48 40Z" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
              <path d="M172 40L156 82H188L172 40Z" fill="#4F46E5" fillOpacity="0.18" stroke="#4F46E5" strokeWidth="2.2" strokeLinejoin="round" />
              <path d="M32 82C32 90 64 90 64 82" stroke="currentColor" strokeWidth="2.2" />
              <path d="M156 82C156 90 188 90 188 82" stroke="#4F46E5" strokeWidth="2.2" />
            </svg>
          )}

          {(resolved === 'employment' || resolved === 'custody') && (
            <svg viewBox="0 0 220 140" fill="none" className={svgSizeClass} aria-hidden="true">
              <rect x="40" y="24" width="94" height="96" rx="10" fill="white" stroke="currentColor" strokeWidth="2.4" />
              <circle cx="72" cy="52" r="12" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="2" />
              <line x1="56" y1="78" x2="118" y2="78" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              <line x1="56" y1="92" x2="104" y2="92" stroke="currentColor" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
              <rect x="122" y="56" width="52" height="58" rx="9" fill="white" stroke="#0D9488" strokeWidth="2.4" />
              <path d="M136 56V46C136 39.4 141.4 34 148 34C154.6 34 160 39.4 160 46V56" stroke="#0D9488" strokeWidth="2.4" strokeLinecap="round" />
              <circle cx="148" cy="84" r="5" fill="#0D9488" />
            </svg>
          )}
        </div>
      </div>
    );
  }
);

BlogTopicSvg.displayName = 'BlogTopicSvg';
