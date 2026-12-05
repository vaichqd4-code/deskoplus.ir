import React, { memo, useId } from 'react';
import {
  Briefcase,
  Coins,
  FileCheck2,
  Handshake,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import {
  LanguageMode,
  LineLayer,
  StampBoxBorderStyle,
  StampInkColor,
  StampLayer,
  StampShape,
  StickerIconKey,
  VectorGraphicKey,
} from '../types/sanadino';
import { VectorGlyphSvg } from './VectorGlyphSvg';

export const STAMP_INK_PALETTE: Record<
  StampInkColor,
  { stroke: string; text: string; accent: string; softBg: string }
> = {
  navy: {
    stroke: '#1E3A8A',
    text: '#172554',
    accent: '#2563EB',
    softBg: 'rgba(30, 58, 138, 0.045)',
  },
  crimson: {
    stroke: '#B91C1C',
    text: '#991B1B',
    accent: '#DC2626',
    softBg: 'rgba(185, 28, 28, 0.045)',
  },
  emerald: {
    stroke: '#047857',
    text: '#065F46',
    accent: '#059669',
    softBg: 'rgba(4, 120, 87, 0.045)',
  },
  gold: {
    stroke: '#B45309',
    text: '#78350F',
    accent: '#D97706',
    softBg: 'rgba(180, 83, 9, 0.065)',
  },
};

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return `rgba(30, 58, 138, ${alpha})`;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function resolveStampPalette(inkColor: StampInkColor, customHex?: string) {
  if (customHex && /^#[0-9a-fA-F]{3,6}$/.test(customHex.trim())) {
    const cleanHex = customHex.trim();
    return {
      stroke: cleanHex,
      text: cleanHex,
      accent: cleanHex,
      softBg: hexToRgba(cleanHex, 0.06),
    };
  }
  return STAMP_INK_PALETTE[inkColor] || STAMP_INK_PALETTE.navy;
}

function normalizeShape(
  shape: StampShape | undefined,
  stampKind?: 'stamp' | 'text' | 'sticker'
): StampShape {
  if (stampKind === 'sticker') return 'sticker-badge';
  if (stampKind === 'text' && (!shape || !shape.startsWith('box-'))) {
    return 'box-note';
  }
  switch (shape) {
    case 'rect':
      return 'truecopy-box';
    case 'double':
      return 'gold-rosette';
    case 'oval':
      return 'verified-ring';
    case 'ribbon':
      return 'settled-ribbon';
    default:
      return shape || 'verified-ring';
  }
}

export interface StampGraphicProps {
  label: string;
  inkColor?: StampInkColor;
  customHex?: string;
  shape?: StampShape;
  stampKind?: 'stamp' | 'text' | 'sticker' | 'vector';
  borderStyle?: StampBoxBorderStyle;
  stickerKey?: StickerIconKey;
  vectorKey?: VectorGraphicKey;
  dualTone?: boolean;
  compact?: boolean;
  isEn?: boolean;
  className?: string;
}

function getBoxBorderVisual(borderStyle: StampBoxBorderStyle | undefined, paletteStroke: string) {
  switch (borderStyle) {
    case 'dashed-gold':
      return { stroke: paletteStroke, dash: '6 3', double: false };
    case 'double-formal':
      return { stroke: paletteStroke, dash: undefined, double: true };
    case 'solid-navy':
    default:
      return { stroke: paletteStroke, dash: undefined, double: false };
  }
}

function renderStickerIcon(key: StickerIconKey | undefined, color: string, compact: boolean) {
  const cls = compact ? 'w-4 h-4 shrink-0' : 'w-5 h-5 shrink-0';
  const style = { color };
  switch (key) {
    case 'handshake':
      return <Handshake className={cls} style={style} />;
    case 'coins':
      return <Coins className={cls} style={style} />;
    case 'scales':
      return <Scale className={cls} style={style} />;
    case 'invoice_check':
      return <FileCheck2 className={cls} style={style} />;
    case 'briefcase':
      return <Briefcase className={cls} style={style} />;
    case 'verified_shield':
    default:
      return <ShieldCheck className={cls} style={style} />;
  }
}

function normalizeShapeForRender(
  shape: StampShape | undefined,
  stampKind?: 'stamp' | 'text' | 'sticker' | 'vector'
): StampShape {
  if (shape === 'circular-sticker') return 'circular-sticker';
  if (shape === 'vector-emblem' || stampKind === 'vector') return 'vector-emblem';
  return normalizeShape(shape, stampKind);
}

export const StampGraphic: React.FC<StampGraphicProps> = memo(
  ({
    label,
    inkColor = 'navy',
    customHex,
    shape = 'verified-ring',
    stampKind = 'stamp',
    borderStyle = 'solid-navy',
    stickerKey,
    vectorKey,
    dualTone = false,
    compact = false,
    isEn = false,
    className = '',
  }) => {
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
    const inkFilterId = `ink-grain-${uid}`;
    const palette = resolveStampPalette(inkColor, customHex);
    const resolvedShape = normalizeShapeForRender(shape, stampKind);

    // -1) Circular Outline SVG Sticker Badge (Transparent Center)
    if (resolvedShape === 'circular-sticker') {
      const secondary = dualTone ? '#D97706' : palette.accent;
      return (
        <div
          dir={isEn ? 'ltr' : 'rtl'}
          style={{
            borderColor: palette.stroke,
            color: palette.text,
          }}
          className={`relative rounded-full border-2 bg-transparent flex flex-col items-center justify-center text-center select-none ${
            compact ? 'w-14 h-14 p-1' : 'w-24 h-24 p-2'
          } ${className}`}
        >
          <div
            style={{ borderColor: secondary }}
            className="pointer-events-none absolute inset-1 rounded-full border border-dashed opacity-70"
          />
          <VectorGlyphSvg
            vectorKey={vectorKey || 'scales_justice'}
            primaryColor={palette.stroke}
            secondaryColor={dualTone ? secondary : undefined}
            size={compact ? 22 : 34}
          />
          {!compact && (
            <span className="mt-0.5 text-[8.5px] font-black tracking-tight leading-none truncate max-w-[74px]">
              {label}
            </span>
          )}
        </div>
      );
    }

    // -0.5) Clean Inline Vector Emblem (Borderless / Crisp Transparent Layer)
    if (resolvedShape === 'vector-emblem') {
      const secondary = dualTone ? '#D97706' : undefined;
      return (
        <div
          className={`inline-flex flex-col items-center justify-center bg-transparent select-none ${
            compact ? 'p-0.5' : 'p-1'
          } ${className}`}
        >
          <VectorGlyphSvg
            vectorKey={vectorKey || 'scales_justice'}
            primaryColor={palette.stroke}
            secondaryColor={secondary}
            size={compact ? 30 : 54}
          />
        </div>
      );
    }

    // 0) Practical Document Stickers
    if (stampKind === 'sticker' || resolvedShape === 'sticker-badge') {
      return (
        <div
          dir={isEn ? 'ltr' : 'rtl'}
          style={{
            backgroundColor: palette.softBg,
            borderColor: palette.stroke,
            color: palette.text,
          }}
          className={`inline-flex items-center gap-1.5 rounded-xl border-2 bg-white/95 shadow-xs select-none ${
            compact ? 'px-2 py-1 text-[9.5px]' : 'px-3 py-1.5 text-[11px]'
          } font-extrabold ${className}`}
        >
          {renderStickerIcon(stickerKey, palette.stroke, compact)}
          <span className="whitespace-nowrap">{label}</span>
        </div>
      );
    }

    // 1) Editable Multi-Line Text Boxes & Framed Callouts
    if (
      stampKind === 'text' ||
      resolvedShape === 'box-note' ||
      resolvedShape === 'box-witness' ||
      resolvedShape === 'box-attachment' ||
      resolvedShape === 'box-cheque'
    ) {
      const boxBorder = getBoxBorderVisual(borderStyle, palette.stroke);
      const isWitness = resolvedShape === 'box-witness';
      const isAttachment = resolvedShape === 'box-attachment';
      const isCheque = resolvedShape === 'box-cheque';

      const headerTitle = isWitness
        ? isEn
          ? 'WITNESS / GUARANTOR'
          : 'کادر شاهد / ضامن'
        : isAttachment
          ? isEn
            ? 'ATTACHMENT'
            : 'برچسب پیوست'
          : isCheque
            ? isEn
              ? 'PAYMENT / SAYADI'
              : 'مشخصات چک / مبلغ'
            : isEn
              ? 'CLAUSE / NOTE'
              : 'کادر تبصره و توضیح';

      return (
        <div
          dir={isEn ? 'ltr' : 'rtl'}
          style={{
            backgroundColor: isCheque ? 'rgba(236, 253, 245, 0.92)' : 'rgba(255, 255, 255, 0.94)',
            borderColor: boxBorder.stroke,
            borderStyle: boxBorder.double ? 'double' : boxBorder.dash ? 'dashed' : 'solid',
            borderWidth: boxBorder.double ? '3px' : '2px',
            color: palette.text,
          }}
          className={`${
            compact
              ? 'w-32 px-2 py-1.5 text-[9px] rounded-lg'
              : isWitness
                ? 'w-56 sm:w-64 px-3 py-2 text-[11px] rounded-xl'
                : 'w-48 sm:w-52 px-3 py-2 text-[11px] rounded-xl'
          } shadow-xs select-none leading-snug ${className}`}
        >
          <div
            style={{ borderColor: `${boxBorder.stroke}40`, color: boxBorder.stroke }}
            className="flex items-center justify-between gap-1 pb-1 mb-1 border-b text-[9px] font-extrabold tracking-tight"
          >
            <span>{headerTitle}</span>
            {isWitness && !compact && (
              <span className="opacity-75">{isEn ? 'Seal & Print' : 'امضا و اثر انگشت'}</span>
            )}
          </div>
          <p className="font-bold whitespace-pre-line break-words text-start">{label}</p>
        </div>
      );
    }

    const inkDefs = (
      <defs>
        <filter id={inkFilterId} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="0.7" />
        </filter>
      </defs>
    );

    // 2) Urgent / Confidential Double Frame with Stars
    if (resolvedShape === 'urgent-rect') {
      return (
        <svg
          viewBox="0 0 216 82"
          className={`${compact ? 'w-32 h-12' : 'w-44 h-[68px]'} select-none overflow-visible ${className}`}
          aria-hidden="true"
        >
          {inkDefs}
          <g filter={`url(#${inkFilterId})`}>
            <rect
              x="4"
              y="4"
              width="208"
              height="74"
              rx="8"
              fill={palette.softBg}
              stroke={palette.stroke}
              strokeWidth="3.4"
            />
            <rect
              x="10"
              y="10"
              width="196"
              height="62"
              rx="4"
              fill="none"
              stroke={palette.stroke}
              strokeWidth="1.2"
            />
            <polygon points="20,16 22,20 26,20 23,23 24,27 20,24 16,27 17,23 14,20 18,20" fill={palette.stroke} />
            <polygon points="196,16 198,20 202,20 199,23 200,27 196,24 192,27 193,23 190,20 194,20" fill={palette.stroke} />
            <polygon points="20,56 22,60 26,60 23,63 24,67 20,64 16,67 17,63 14,60 18,60" fill={palette.stroke} />
            <polygon points="196,56 198,60 202,60 199,63 200,67 196,64 192,67 193,63 190,60 194,60" fill={palette.stroke} />
          </g>
          <foreignObject x="28" y="18" width="160" height="46">
            <div
              style={{
                color: palette.text,
                fontFamily: 'Vazirmatn, Tahoma, sans-serif',
                fontSize: label.length > 22 ? '10.5px' : '12.5px',
                fontWeight: 900,
                lineHeight: 1.25,
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
              }}
            >
              {label}
            </div>
          </foreignObject>
        </svg>
      );
    }

    // 3) Verified Double-Ring Seal with Checkmark & Orbit
    if (resolvedShape === 'verified-ring') {
      return (
        <svg
          viewBox="0 0 138 138"
          className={`${compact ? 'w-20 h-20' : 'w-28 h-28'} select-none overflow-visible ${className}`}
          aria-hidden="true"
        >
          {inkDefs}
          <g filter={`url(#${inkFilterId})`}>
            <circle cx="69" cy="69" r="63" fill={palette.softBg} stroke={palette.stroke} strokeWidth="3.4" />
            <circle
              cx="69"
              cy="69"
              r="56"
              fill="none"
              stroke={palette.stroke}
              strokeWidth="1.2"
              strokeDasharray="4 2.5"
            />
            <circle cx="69" cy="69" r="42" fill="none" stroke={palette.stroke} strokeWidth="1.3" />
            <path
              d="M59 23 L66 30 L79 18"
              fill="none"
              stroke={palette.accent}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <text
            x="69"
            y="116"
            textAnchor="middle"
            fill={palette.stroke}
            fontSize="7"
            fontWeight="800"
          >
            {isEn ? '★ VERIFIED INK ★' : '★ مهر تایید رسمی ★'}
          </text>
          <foreignObject x="29" y="39" width="80" height="58">
            <div
              style={{
                color: palette.text,
                fontFamily: 'Vazirmatn, Tahoma, sans-serif',
                fontSize: label.length > 22 ? '9px' : '10.5px',
                fontWeight: 900,
                lineHeight: 1.25,
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
              }}
            >
              {label}
            </div>
          </foreignObject>
        </svg>
      );
    }

    // 4) Settled / Delivered Chevron Ribbon Shield
    if (resolvedShape === 'settled-ribbon') {
      return (
        <svg
          viewBox="0 0 220 76"
          className={`${compact ? 'w-32 h-11' : 'w-44 h-[62px]'} select-none overflow-visible ${className}`}
          aria-hidden="true"
        >
          {inkDefs}
          <g filter={`url(#${inkFilterId})`}>
            <polygon
              points="16,10 204,10 216,38 204,66 16,66 4,38"
              fill={palette.softBg}
              stroke={palette.stroke}
              strokeWidth="3"
            />
            <polygon
              points="21,16 199,16 208,38 199,60 21,60 12,38"
              fill="none"
              stroke={palette.stroke}
              strokeWidth="1.2"
            />
            <circle cx="26" cy="38" r="3.2" fill={palette.accent} />
            <circle cx="194" cy="38" r="3.2" fill={palette.accent} />
          </g>
          <foreignObject x="32" y="18" width="156" height="40">
            <div
              style={{
                color: palette.text,
                fontFamily: 'Vazirmatn, Tahoma, sans-serif',
                fontSize: label.length > 22 ? '10px' : '11.5px',
                fontWeight: 900,
                lineHeight: 1.2,
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
              }}
            >
              {label}
            </div>
          </foreignObject>
        </svg>
      );
    }

    // 5) Cancelled / Draft Diagonal Double-Line Warning Stamp
    if (resolvedShape === 'cancelled-diag') {
      return (
        <svg
          viewBox="0 0 216 84"
          className={`${compact ? 'w-32 h-12' : 'w-44 h-[68px]'} select-none overflow-visible ${className}`}
          aria-hidden="true"
        >
          {inkDefs}
          <g transform="rotate(-7 108 42)">
            <g filter={`url(#${inkFilterId})`}>
              <rect
                x="8"
                y="14"
                width="200"
                height="56"
                rx="4"
                fill="transparent"
                stroke={palette.stroke}
                strokeWidth="2.8"
                strokeDasharray="10 3"
              />
              <line x1="14" y1="22" x2="202" y2="22" stroke={palette.stroke} strokeWidth="1.4" />
              <line x1="14" y1="62" x2="202" y2="62" stroke={palette.stroke} strokeWidth="1.4" />
            </g>
            <foreignObject x="20" y="24" width="176" height="36">
              <div
                style={{
                  color: palette.text,
                  fontFamily: 'Vazirmatn, Tahoma, sans-serif',
                  fontSize: label.length > 22 ? '10px' : '12px',
                  fontWeight: 900,
                  lineHeight: 1.2,
                  textAlign: 'center',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                }}
              >
                {label}
              </div>
            </foreignObject>
          </g>
        </svg>
      );
    }

    // 6) Scalloped Rosette Seal
    if (resolvedShape === 'gold-rosette') {
      const petals = Array.from({ length: 16 }).map((_, i) => {
        const ang = (i * Math.PI * 2) / 16;
        const px = 69 + Math.cos(ang) * 58;
        const py = 69 + Math.sin(ang) * 58;
        return <circle key={i} cx={px.toFixed(1)} cy={py.toFixed(1)} r="7.5" fill={palette.stroke} opacity="0.22" />;
      });

      return (
        <svg
          viewBox="0 0 138 138"
          className={`${compact ? 'w-20 h-20' : 'w-28 h-28'} select-none overflow-visible ${className}`}
          aria-hidden="true"
        >
          {inkDefs}
          <g filter={`url(#${inkFilterId})`}>
            {petals}
            <circle
              cx="69"
              cy="69"
              r="56"
              fill={palette.softBg}
              stroke={palette.stroke}
              strokeWidth="3.4"
            />
            <circle
              cx="69"
              cy="69"
              r="49"
              fill="none"
              stroke={palette.accent}
              strokeWidth="1.3"
              strokeDasharray="3 2.5"
            />
            <circle cx="69" cy="69" r="39" fill="none" stroke={palette.stroke} strokeWidth="1.1" />
          </g>
          <text x="69" y="25" textAnchor="middle" fill={palette.stroke} fontSize="11">
            ★
          </text>
          <text x="69" y="121" textAnchor="middle" fill={palette.stroke} fontSize="11">
            ★
          </text>
          <foreignObject x="28" y="38" width="82" height="62">
            <div
              style={{
                color: palette.text,
                fontFamily: 'Vazirmatn, Tahoma, sans-serif',
                fontSize: label.length > 22 ? '8.5px' : '10px',
                fontWeight: 900,
                lineHeight: 1.25,
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
              }}
            >
              {label}
            </div>
          </foreignObject>
        </svg>
      );
    }

    // 7) True-Copy Sharp Box with Signature Hairline
    return (
      <svg
        viewBox="0 0 216 80"
        className={`${compact ? 'w-32 h-12' : 'w-44 h-16'} select-none overflow-visible ${className}`}
        aria-hidden="true"
      >
        {inkDefs}
        <g filter={`url(#${inkFilterId})`}>
          <rect
            x="4"
            y="4"
            width="208"
            height="72"
            rx="4"
            fill={palette.softBg}
            stroke={palette.stroke}
            strokeWidth="2.8"
          />
          <rect
            x="10"
            y="10"
            width="196"
            height="60"
            rx="2"
            fill="none"
            stroke={palette.stroke}
            strokeWidth="0.9"
          />
          <line x1="26" y1="57" x2="190" y2="57" stroke={palette.accent} strokeWidth="0.8" opacity="0.65" />
        </g>
        <foreignObject x="20" y="16" width="176" height="39">
          <div
            style={{
              color: palette.text,
              fontFamily: 'Vazirmatn, Tahoma, sans-serif',
              fontSize: label.length > 24 ? '10px' : '11.5px',
              fontWeight: 900,
              lineHeight: 1.2,
              textAlign: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
            }}
          >
            {label}
          </div>
        </foreignObject>
      </svg>
    );
  }
);

StampGraphic.displayName = 'StampGraphic';

export const ScalesOfJusticeEmblem: React.FC<{ color?: string; size?: number }> = memo(
  ({ color = '#0F1E3D', size = 34 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="24" cy="24" r="22" stroke={color} strokeWidth="1.6" strokeOpacity="0.28" />
      <path d="M24 10V36" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M16 36H32" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M11 16H37" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <path
        d="M11 16L7 26C7 28.5 9 30 11 30C13 30 15 28.5 15 26L11 16Z"
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
        fill={color}
        fillOpacity="0.08"
      />
      <path
        d="M37 16L33 26C33 28.5 35 30 37 30C39 30 41 28.5 41 26L37 16Z"
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
        fill={color}
        fillOpacity="0.08"
      />
      <circle cx="24" cy="10" r="2.2" fill={color} />
    </svg>
  )
);

ScalesOfJusticeEmblem.displayName = 'ScalesOfJusticeEmblem';

export const LineLayerGraphic: React.FC<{ layer: LineLayer }> = memo(({ layer }) => (
  <div
    style={{
      width: '100%',
      borderTopWidth: `${Math.max(1, Math.min(8, layer.thicknessPx))}px`,
      borderTopStyle: layer.style === 'dashed' ? 'dashed' : 'solid',
      borderTopColor: layer.color || '#0F1E3D',
    }}
    className="h-0"
  />
));

LineLayerGraphic.displayName = 'LineLayerGraphic';

export const VerificationSealGraphic: React.FC<{
  trackingCode: string;
  isEn?: boolean;
  compact?: boolean;
}> = memo(({ trackingCode, isEn = false, compact = false }) => {
  return (
    <svg
      viewBox="0 0 132 132"
      className={`${compact ? 'w-16 h-16' : 'w-24 h-24'} select-none overflow-visible`}
      aria-hidden="true"
    >
      <circle
        cx="66"
        cy="66"
        r="61"
        fill="rgba(30, 58, 138, 0.045)"
        stroke="#1E3A8A"
        strokeWidth="3.2"
      />
      <circle
        cx="66"
        cy="66"
        r="54"
        fill="none"
        stroke="#1E3A8A"
        strokeWidth="1.2"
        strokeDasharray="3.5 2"
      />
      <circle cx="66" cy="66" r="39" fill="none" stroke="#1E3A8A" strokeWidth="1" opacity="0.7" />
      <path
        d="M55 44 L63 52 L78 36"
        fill="none"
        stroke="#047857"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="66"
        y="68"
        textAnchor="middle"
        fill="#1E3A8A"
        fontSize="9.5"
        fontWeight="900"
        fontFamily="Vazirmatn, Tahoma, sans-serif"
      >
        {isEn ? 'AUTHENTICATED' : 'تاییدیه اصالت'}
      </text>
      <text
        x="66"
        y="83"
        textAnchor="middle"
        fill="#172554"
        fontSize="8.5"
        fontWeight="800"
        fontFamily="monospace"
      >
        {trackingCode.slice(0, 14)}
      </text>
      <text
        x="66"
        y="108"
        textAnchor="middle"
        fill="#1E3A8A"
        fontSize="6.8"
        fontWeight="800"
        fontFamily="Vazirmatn, Tahoma, sans-serif"
      >
        {isEn ? 'VERIFIED RECORD' : 'سند معتبر الکترونیک'}
      </text>
    </svg>
  );
});

VerificationSealGraphic.displayName = 'VerificationSealGraphic';

function drawWrappedTextCentered(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  maxWidth: number,
  lineHeight: number
) {
  const paragraphs = text.split('\n');
  const lines: string[] = [];
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/);
    let current = '';
    for (const w of words) {
      const candidate = current ? `${current} ${w}` : w;
      if (ctx.measureText(candidate).width <= maxWidth || !current) {
        current = candidate;
      } else {
        lines.push(current);
        current = w;
      }
    }
    if (current) lines.push(current);
  }

  const totalHeight = (lines.length - 1) * lineHeight;
  lines.forEach((line, idx) => {
    ctx.fillText(line, cx, cy - totalHeight / 2 + idx * lineHeight);
  });
}

function rotateCanvas(source: HTMLCanvasElement, angleDeg: number): HTMLCanvasElement {
  if (!angleDeg || Math.abs(angleDeg % 360) < 0.5) return source;
  const rad = (angleDeg * Math.PI) / 180;
  const sin = Math.abs(Math.sin(rad));
  const cos = Math.abs(Math.cos(rad));
  const w = Math.ceil(source.width * cos + source.height * sin);
  const h = Math.ceil(source.width * sin + source.height * cos);
  const dest = document.createElement('canvas');
  dest.width = w;
  dest.height = h;
  const ctx = dest.getContext('2d');
  if (!ctx) return source;
  ctx.translate(w / 2, h / 2);
  ctx.rotate(rad);
  ctx.drawImage(source, -source.width / 2, -source.height / 2);
  return dest;
}

/**
 * Renders any graphic stamp, sticker, or editable boxed text frame to a high-DPI PNG data URL
 * for faithful embedding inside Microsoft Word (.docx) archives.
 */
export function renderStampLayerToPngDataUrl(
  layer: Pick<
    StampLayer,
    | 'label'
    | 'labelEn'
    | 'inkColor'
    | 'customHex'
    | 'shape'
    | 'stampKind'
    | 'borderStyle'
    | 'rotation'
    | 'vectorKey'
  >,
  lang: LanguageMode
): string | null {
  if (typeof document === 'undefined') return null;
  const palette = resolveStampPalette(layer.inkColor, layer.customHex);
  const text = (lang === 'en' && layer.labelEn ? layer.labelEn : layer.label).trim();
  const shape = normalizeShapeForRender(layer.shape, layer.stampKind);
  const scale = 2;

  const isSticker = layer.stampKind === 'sticker' || shape === 'sticker-badge';
  const isCircularSticker = shape === 'circular-sticker';
  const isVectorEmblem = shape === 'vector-emblem' || layer.stampKind === 'vector';
  const isCircle = !isSticker && (shape === 'verified-ring' || shape === 'gold-rosette' || isCircularSticker);
  const isBox =
    layer.stampKind === 'text' ||
    shape === 'box-note' ||
    shape === 'box-witness' ||
    shape === 'box-attachment' ||
    shape === 'box-cheque';

  const baseW = isVectorEmblem ? 140 : isCircle ? 172 : isBox ? 270 : isSticker ? 220 : 252;
  const baseH = isVectorEmblem ? 140 : isCircle ? 172 : isBox ? 112 : isSticker ? 58 : 96;

  const canvas = document.createElement('canvas');
  canvas.width = baseW * scale;
  canvas.height = baseH * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.scale(scale, scale);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (isVectorEmblem) {
    const cx = baseW / 2;
    const cy = baseH / 2;
    ctx.strokeStyle = palette.stroke;
    ctx.fillStyle = palette.softBg;
    ctx.lineWidth = 3.2;
    if (layer.vectorKey === 'scales_justice') {
      ctx.beginPath();
      ctx.moveTo(cx, 24);
      ctx.lineTo(cx, 110);
      ctx.moveTo(cx - 28, 110);
      ctx.lineTo(cx + 28, 110);
      ctx.moveTo(cx - 42, 42);
      ctx.lineTo(cx + 42, 42);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - 42, 74, 14, 0, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 42, 74, 14, 0, Math.PI);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = palette.text;
      ctx.font = 'bold 12px Vazirmatn, Tahoma, sans-serif';
      drawWrappedTextCentered(ctx, text.slice(0, 22), cx, cy, 76, 15);
    }
  } else if (isCircularSticker) {
    const cx = baseW / 2;
    const cy = baseH / 2;
    ctx.strokeStyle = palette.stroke;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = palette.text;
    ctx.font = 'bold 13px Vazirmatn, Tahoma, sans-serif';
    drawWrappedTextCentered(ctx, text, cx, cy, 94, 17);
  } else if (isSticker) {
    ctx.fillStyle = palette.softBg;
    ctx.strokeStyle = palette.stroke;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(6, 6, baseW - 12, baseH - 12, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = palette.text;
    ctx.font = 'bold 13px Vazirmatn, Tahoma, sans-serif';
    drawWrappedTextCentered(ctx, `★ ${text}`, baseW / 2, baseH / 2, baseW - 28, 16);
  } else if (isBox) {
    const boxVisual = getBoxBorderVisual(layer.borderStyle, palette.stroke);
    ctx.fillStyle = shape === 'box-cheque' ? 'rgba(236, 253, 245, 0.96)' : 'rgba(255, 255, 255, 0.96)';
    ctx.strokeStyle = boxVisual.stroke;
    ctx.lineWidth = boxVisual.double ? 2.4 : 2.2;
    if (boxVisual.dash) ctx.setLineDash([7, 3]);
    ctx.beginPath();
    ctx.roundRect(6, 6, baseW - 12, baseH - 12, 10);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    if (boxVisual.double) {
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(10, 10, baseW - 20, baseH - 20, 7);
      ctx.stroke();
    }

    ctx.strokeStyle = boxVisual.stroke;
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(16, 32);
    ctx.lineTo(baseW - 16, 32);
    ctx.stroke();
    ctx.globalAlpha = 1;

    const headerLabel =
      shape === 'box-witness'
        ? lang === 'en'
          ? 'WITNESS / GUARANTOR'
          : 'کادر شاهد / ضامن'
        : shape === 'box-attachment'
          ? lang === 'en'
            ? 'ATTACHMENT'
            : 'برچسب پیوست'
          : shape === 'box-cheque'
            ? lang === 'en'
              ? 'PAYMENT / SAYADI'
              : 'مشخصات چک / مبلغ'
            : lang === 'en'
              ? 'CLAUSE / NOTE'
              : 'کادر تبصره و توضیح';

    ctx.fillStyle = boxVisual.stroke;
    ctx.font = 'bold 11px Vazirmatn, Tahoma, sans-serif';
    ctx.fillText(headerLabel, baseW / 2, 20);

    ctx.fillStyle = palette.text;
    ctx.font = 'bold 14px Vazirmatn, Tahoma, sans-serif';
    drawWrappedTextCentered(ctx, text, baseW / 2, 70, baseW - 36, 18);
  } else if (shape === 'verified-ring' || shape === 'gold-rosette') {
    const cx = baseW / 2;
    const cy = baseH / 2;
    ctx.fillStyle = palette.softBg;
    ctx.strokeStyle = palette.stroke;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(cx, cy, 65, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 50, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = palette.stroke;
    ctx.font = 'bold 11px Vazirmatn, Tahoma, sans-serif';
    ctx.fillText('★', cx, 24);
    ctx.fillText(lang === 'en' ? '★ VERIFIED INK ★' : '★ مهر رسمی ★', cx, baseH - 22);

    ctx.fillStyle = palette.text;
    ctx.font = 'bold 13.5px Vazirmatn, Tahoma, sans-serif';
    drawWrappedTextCentered(ctx, text, cx, cy, 92, 18);
  } else if (shape === 'settled-ribbon') {
    ctx.fillStyle = palette.softBg;
    ctx.strokeStyle = palette.stroke;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(20, 12);
    ctx.lineTo(baseW - 20, 12);
    ctx.lineTo(baseW - 6, baseH / 2);
    ctx.lineTo(baseW - 20, baseH - 12);
    ctx.lineTo(20, baseH - 12);
    ctx.lineTo(6, baseH / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(25, 19);
    ctx.lineTo(baseW - 25, 19);
    ctx.lineTo(baseW - 14, baseH / 2);
    ctx.lineTo(baseW - 25, baseH - 19);
    ctx.lineTo(25, baseH - 19);
    ctx.lineTo(14, baseH / 2);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = palette.text;
    ctx.font = 'bold 14.5px Vazirmatn, Tahoma, sans-serif';
    drawWrappedTextCentered(ctx, text, baseW / 2, baseH / 2, baseW - 58, 18);
  } else if (shape === 'cancelled-diag') {
    ctx.fillStyle = palette.softBg;
    ctx.strokeStyle = palette.stroke;
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 4]);
    ctx.beginPath();
    ctx.roundRect(10, 14, baseW - 20, baseH - 28, 6);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = palette.text;
    ctx.font = 'bold 15px Vazirmatn, Tahoma, sans-serif';
    drawWrappedTextCentered(ctx, text, baseW / 2, baseH / 2, baseW - 40, 18);
  } else {
    ctx.fillStyle = palette.softBg;
    ctx.strokeStyle = palette.stroke;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(6, 6, baseW - 12, baseH - 12, shape === 'truecopy-box' ? 5 : 11);
    ctx.fill();
    ctx.stroke();

    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(13, 13, baseW - 26, baseH - 26, shape === 'truecopy-box' ? 3 : 6);
    ctx.stroke();

    ctx.fillStyle = palette.text;
    ctx.font = 'bold 15px Vazirmatn, Tahoma, sans-serif';
    drawWrappedTextCentered(ctx, text, baseW / 2, baseH / 2, baseW - 42, 19);
  }

  const finalCanvas = rotateCanvas(canvas, layer.rotation ?? 0);
  return finalCanvas.toDataURL('image/png');
}

export function renderVerificationSealToPngDataUrl(
  trackingCode: string,
  lang: LanguageMode,
  rotationDeg = -6
): string | null {
  if (typeof document === 'undefined') return null;
  const size = 164;
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = size * scale;
  canvas.height = size * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.scale(scale, scale);
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = 'rgba(30, 58, 138, 0.05)';
  ctx.strokeStyle = '#1E3A8A';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.arc(cx, cy, 73, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.lineWidth = 1.4;
  ctx.setLineDash([4, 2.5]);
  ctx.beginPath();
  ctx.arc(cx, cy, 64, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, 48, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#047857';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 15, cy - 22);
  ctx.lineTo(cx - 4, cy - 11);
  ctx.lineTo(cx + 16, cy - 30);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1E3A8A';
  ctx.font = 'bold 12px Vazirmatn, Tahoma, sans-serif';
  ctx.fillText(lang === 'en' ? 'AUTHENTICATED' : 'تاییدیه اصالت', cx, cy + 5);

  ctx.fillStyle = '#172554';
  ctx.font = 'bold 10.5px monospace';
  ctx.fillText(trackingCode.slice(0, 15), cx, cy + 23);

  ctx.fillStyle = '#1E3A8A';
  ctx.font = 'bold 8.5px Vazirmatn, Tahoma, sans-serif';
  ctx.fillText(lang === 'en' ? 'VERIFIED RECORD' : 'سند معتبر الکترونیک', cx, size - 23);

  const finalCanvas = rotateCanvas(canvas, rotationDeg);
  return finalCanvas.toDataURL('image/png');
}

export function rotateImageDataUrl(dataUrl: string, angleDeg: number): Promise<string> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined' || !angleDeg || Math.abs(angleDeg % 360) < 0.5) {
      resolve(dataUrl);
      return;
    }
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth || img.width || 240;
      c.height = img.naturalHeight || img.height || 160;
      const ctx = c.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, c.width, c.height);
      const rotated = rotateCanvas(c, angleDeg);
      resolve(rotated.toDataURL('image/png'));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

