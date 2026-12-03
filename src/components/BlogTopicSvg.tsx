import React from 'react';
import { BlogSvgTopic } from '../types/sanadino';

interface BlogTopicSvgProps {
  topic?: BlogSvgTopic;
  variant?: 'scale' | 'invoice' | 'shield' | 'pen';
  size?: 'card' | 'hero' | 'thumb';
}

const TOPIC_PALETTES: Record<
  BlogSvgTopic,
  { bgLight: string; bgDark: string; accent: string; badge: string }
> = {
  rental: {
    bgLight: 'from-slate-50 via-blue-50/70 to-indigo-50',
    bgDark: 'dark:from-[#0E1525] dark:via-[#111E3A] dark:to-[#131B2E]',
    accent: 'text-[#0F1E3D] dark:text-sky-300',
    badge: 'bg-blue-600/12 text-blue-700 dark:bg-sky-400/15 dark:text-sky-300',
  },
  vehicle: {
    bgLight: 'from-sky-50/80 via-slate-50 to-indigo-50/80',
    bgDark: 'dark:from-[#0D1628] dark:via-[#111B33] dark:to-[#0F172A]',
    accent: 'text-sky-700 dark:text-sky-300',
    badge: 'bg-sky-600/12 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300',
  },
  freelance: {
    bgLight: 'from-violet-50/80 via-slate-50 to-blue-50/80',
    bgDark: 'dark:from-[#121329] dark:via-[#141A33] dark:to-[#0E1525]',
    accent: 'text-violet-700 dark:text-violet-300',
    badge: 'bg-violet-600/12 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300',
  },
  check: {
    bgLight: 'from-emerald-50/70 via-slate-50 to-teal-50/70',
    bgDark: 'dark:from-[#0C1921] dark:via-[#0E1B2B] dark:to-[#0F172A]',
    accent: 'text-emerald-700 dark:text-emerald-300',
    badge: 'bg-emerald-600/12 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300',
  },
  mahriyeh: {
    bgLight: 'from-rose-50/75 via-amber-50/40 to-slate-50',
    bgDark: 'dark:from-[#1B1325] dark:via-[#1A162D] dark:to-[#0E1525]',
    accent: 'text-rose-700 dark:text-rose-300',
    badge: 'bg-rose-600/12 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300',
  },
  partnership: {
    bgLight: 'from-indigo-50/80 via-slate-50 to-sky-50/70',
    bgDark: 'dark:from-[#11152D] dark:via-[#121D36] dark:to-[#0E1525]',
    accent: 'text-indigo-700 dark:text-indigo-300',
    badge: 'bg-indigo-600/12 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300',
  },
  undertaking: {
    bgLight: 'from-amber-50/70 via-slate-50 to-blue-50/60',
    bgDark: 'dark:from-[#1A1724] dark:via-[#141A2E] dark:to-[#0D1322]',
    accent: 'text-amber-700 dark:text-amber-300',
    badge: 'bg-amber-600/12 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300',
  },
  invoice: {
    bgLight: 'from-cyan-50/75 via-slate-50 to-blue-50/80',
    bgDark: 'dark:from-[#0D1928] dark:via-[#111D35] dark:to-[#0E1525]',
    accent: 'text-cyan-700 dark:text-cyan-300',
    badge: 'bg-cyan-600/12 text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-300',
  },
  diyeh: {
    bgLight: 'from-slate-100/80 via-indigo-50/70 to-blue-50/70',
    bgDark: 'dark:from-[#0F1529] dark:via-[#151B38] dark:to-[#0D1322]',
    accent: 'text-[#0F1E3D] dark:text-indigo-300',
    badge: 'bg-indigo-600/12 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300',
  },
  employment: {
    bgLight: 'from-teal-50/75 via-slate-50 to-blue-50/75',
    bgDark: 'dark:from-[#0D1B22] dark:via-[#101C30] dark:to-[#0E1525]',
    accent: 'text-teal-700 dark:text-teal-300',
    badge: 'bg-teal-600/12 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300',
  },
};

function resolveTopic(
  topic?: BlogSvgTopic,
  variant?: 'scale' | 'invoice' | 'shield' | 'pen'
): BlogSvgTopic {
  if (topic) return topic;
  if (variant === 'invoice') return 'invoice';
  if (variant === 'shield') return 'employment';
  if (variant === 'pen') return 'undertaking';
  return 'diyeh';
}

export const BlogTopicSvg: React.FC<BlogTopicSvgProps> = ({
  topic,
  variant,
  size = 'card',
}) => {
  const resolved = resolveTopic(topic, variant);
  const palette = TOPIC_PALETTES[resolved];

  const heightClass =
    size === 'hero'
      ? 'h-52 sm:h-64'
      : size === 'thumb'
        ? 'h-32'
        : 'h-44';

  const svgSizeClass =
    size === 'hero'
      ? 'w-36 h-36 sm:w-44 sm:h-44'
      : size === 'thumb'
        ? 'w-20 h-20'
        : 'w-28 h-28';

  return (
    <div
      className={`relative w-full ${heightClass} bg-gradient-to-br ${palette.bgLight} ${palette.bgDark} border-b border-slate-200/70 dark:border-slate-800/80 flex items-center justify-center overflow-hidden select-none`}
    >
      {/* Subtle Blueprint Grid Accent */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full opacity-[0.06] dark:opacity-[0.08] text-slate-900 dark:text-white"
      >
        <defs>
          <pattern id={`grid-${resolved}-${size}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${resolved}-${size})`} />
      </svg>

      {/* Topic-Specific Crisp Vector Artwork */}
      <div className={`relative z-10 ${palette.accent}`}>
        {resolved === 'rental' && (
          <svg viewBox="0 0 120 120" fill="none" className={svgSizeClass} aria-hidden="true">
            <path
              d="M18 56L60 22L102 56V98C102 101.3 99.3 104 96 104H24C20.7 104 18 101.3 18 98V56Z"
              fill="currentColor"
              fillOpacity="0.08"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <rect x="40" y="54" width="40" height="42" rx="4" fill="white" fillOpacity="0.85" stroke="currentColor" strokeWidth="2.2" />
            <line x1="48" y1="66" x2="72" y2="66" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="48" y1="75" x2="66" y2="75" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="88" cy="36" r="12" fill="#2563EB" fillOpacity="0.16" stroke="#2563EB" strokeWidth="2.2" />
            <path d="M84 36L87 39L93 33" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}

        {resolved === 'vehicle' && (
          <svg viewBox="0 0 120 120" fill="none" className={svgSizeClass} aria-hidden="true">
            <rect x="16" y="18" width="88" height="22" rx="5" fill="#2563EB" fillOpacity="0.12" stroke="#2563EB" strokeWidth="2" />
            <rect x="20" y="22" width="12" height="14" rx="2" fill="#2563EB" />
            <line x1="39" y1="29" x2="94" y2="29" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="6 4" />
            <path
              d="M22 72L32 52C34 48 38 46 43 46H77C82 46 86 48 88 52L98 72V89C98 92 95.5 94 92 94H86C83 94 81 92 81 89V85H39V89C39 92 37 94 34 94H28C24.5 94 22 92 22 89V72Z"
              fill="currentColor"
              fillOpacity="0.1"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <circle cx="35" cy="73" r="5" stroke="currentColor" strokeWidth="2.2" />
            <circle cx="85" cy="73" r="5" stroke="currentColor" strokeWidth="2.2" />
            <line x1="48" y1="73" x2="72" y2="73" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        )}

        {resolved === 'freelance' && (
          <svg viewBox="0 0 120 120" fill="none" className={svgSizeClass} aria-hidden="true">
            <rect x="18" y="24" width="84" height="58" rx="8" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeWidth="2.4" />
            <path d="M10 88H110L102 98H18L10 88Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M44 46L34 54L44 62" stroke="#7C3AED" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M76 46L86 54L76 62" stroke="#7C3AED" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="64" y1="42" x2="56" y2="66" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="96" cy="28" r="10" fill="#10B981" fillOpacity="0.2" stroke="#10B981" strokeWidth="2" />
            <path d="M92 28L95 31L100 25" stroke="#10B981" strokeWidth="2" strokeLinecap="round" />
          </svg>
        )}

        {resolved === 'check' && (
          <svg viewBox="0 0 120 120" fill="none" className={svgSizeClass} aria-hidden="true">
            <rect x="14" y="30" width="92" height="58" rx="8" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeWidth="2.4" />
            <rect x="22" y="40" width="32" height="10" rx="3" fill="#10B981" fillOpacity="0.22" stroke="#10B981" strokeWidth="1.8" />
            <line x1="62" y1="45" x2="96" y2="45" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="22" y1="62" x2="96" y2="62" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 4" />
            <path d="M68 77C74 71 80 79 86 73C90 69 94 75 97 74" stroke="#059669" strokeWidth="2.4" strokeLinecap="round" />
            <rect x="22" y="70" width="30" height="8" rx="2" fill="currentColor" fillOpacity="0.25" />
          </svg>
        )}

        {resolved === 'mahriyeh' && (
          <svg viewBox="0 0 120 120" fill="none" className={svgSizeClass} aria-hidden="true">
            <circle cx="44" cy="68" r="22" fill="#F59E0B" fillOpacity="0.2" stroke="#D97706" strokeWidth="2.4" />
            <circle cx="44" cy="68" r="14" stroke="#D97706" strokeWidth="1.8" strokeDasharray="3 3" />
            <circle cx="76" cy="54" r="22" fill="#F59E0B" fillOpacity="0.16" stroke="#D97706" strokeWidth="2.4" />
            <path d="M22 92L48 64L66 72L98 30" stroke="#E11D48" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M86 30H98V42" stroke="#E11D48" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}

        {resolved === 'partnership' && (
          <svg viewBox="0 0 120 120" fill="none" className={svgSizeClass} aria-hidden="true">
            <circle cx="46" cy="56" r="24" fill="#4F46E5" fillOpacity="0.12" stroke="currentColor" strokeWidth="2.4" />
            <circle cx="74" cy="56" r="24" fill="#0EA5E9" fillOpacity="0.14" stroke="#2563EB" strokeWidth="2.4" />
            <path d="M60 39C66 44 69 50 69 56C69 62 66 68 60 73C54 68 51 62 51 56C51 50 54 44 60 39Z" fill="#4F46E5" fillOpacity="0.26" />
            <line x1="30" y1="92" x2="90" y2="92" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        )}

        {resolved === 'undertaking' && (
          <svg viewBox="0 0 120 120" fill="none" className={svgSizeClass} aria-hidden="true">
            <rect x="26" y="18" width="68" height="84" rx="8" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeWidth="2.4" />
            <line x1="38" y1="36" x2="82" y2="36" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="38" y1="48" x2="82" y2="48" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <line x1="38" y1="60" x2="66" y2="60" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <circle cx="74" cy="78" r="14" fill="#D97706" fillOpacity="0.2" stroke="#D97706" strokeWidth="2.2" />
            <path d="M69 78L73 82L80 74" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}

        {resolved === 'invoice' && (
          <svg viewBox="0 0 120 120" fill="none" className={svgSizeClass} aria-hidden="true">
            <path
              d="M30 18H90V98L81 92L72 98L63 92L54 98L45 92L36 98L30 94V18Z"
              fill="currentColor"
              fillOpacity="0.09"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <line x1="42" y1="34" x2="78" y2="34" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="42" y1="48" x2="70" y2="48" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <line x1="42" y1="60" x2="78" y2="60" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <rect x="42" y="70" width="36" height="14" rx="4" fill="#0EA5E9" fillOpacity="0.2" stroke="#0284C7" strokeWidth="1.8" />
            <text x="60" y="80" textAnchor="middle" fill="#0284C7" fontSize="9" fontWeight="bold">
              10% VAT
            </text>
          </svg>
        )}

        {resolved === 'diyeh' && (
          <svg viewBox="0 0 120 120" fill="none" className={svgSizeClass} aria-hidden="true">
            <line x1="60" y1="22" x2="60" y2="96" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            <line x1="40" y1="96" x2="80" y2="96" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            <line x1="24" y1="36" x2="96" y2="36" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M24 36L14 66H34L24 36Z" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M96 36L86 66H106L96 36Z" fill="#4F46E5" fillOpacity="0.16" stroke="#4F46E5" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M14 66C14 72 34 72 34 66" stroke="currentColor" strokeWidth="2.2" />
            <path d="M86 66C86 72 106 72 106 66" stroke="#4F46E5" strokeWidth="2.2" />
          </svg>
        )}

        {resolved === 'employment' && (
          <svg viewBox="0 0 120 120" fill="none" className={svgSizeClass} aria-hidden="true">
            <rect x="20" y="24" width="64" height="74" rx="8" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeWidth="2.4" />
            <circle cx="42" cy="46" r="10" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="2" />
            <line x1="32" y1="68" x2="72" y2="68" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="32" y1="79" x2="64" y2="79" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <rect x="72" y="54" width="30" height="36" rx="6" fill="#0D9488" fillOpacity="0.18" stroke="#0D9488" strokeWidth="2.2" />
            <path d="M80 54V47C80 43.1 83.1 40 87 40C90.9 40 94 43.1 94 47V54" stroke="#0D9488" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="87" cy="72" r="3" fill="#0D9488" />
          </svg>
        )}
      </div>
    </div>
  );
};
