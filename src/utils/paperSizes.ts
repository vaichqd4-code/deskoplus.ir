import { CustomPaperDimensions, LanguageMode, PaperOrientation, PaperSize } from '../types/sanadino';
import { toPersianDigits } from './numberToPersianWords';

export interface PaperDimensionsMm {
  widthMm: number;
  heightMm: number;
}

export const PAPER_PRESETS_MM: Record<Exclude<PaperSize, 'Custom'>, PaperDimensionsMm> = {
  A4: { widthMm: 210, heightMm: 297 },
  A3: { widthMm: 297, heightMm: 420 },
  A5: { widthMm: 148, heightMm: 210 },
  Letter: { widthMm: 215.9, heightMm: 279.4 },
};

export const MIN_CUSTOM_MM = 80;
export const MAX_CUSTOM_MM = 600;

export function clampCustomDimensionMm(value: number, unit: 'mm' | 'cm'): number {
  const mm = unit === 'cm' ? value * 10 : value;
  if (!Number.isFinite(mm) || mm <= 0) return 210;
  return Math.max(MIN_CUSTOM_MM, Math.min(MAX_CUSTOM_MM, Math.round(mm * 10) / 10));
}

export function getEffectivePaperDimensionsMm(
  paperSize: PaperSize,
  orientation: PaperOrientation,
  customPaper?: CustomPaperDimensions
): PaperDimensionsMm {
  const base =
    paperSize === 'Custom'
      ? {
          widthMm: clampCustomDimensionMm(customPaper?.width ?? 210, customPaper?.unit ?? 'mm'),
          heightMm: clampCustomDimensionMm(customPaper?.height ?? 297, customPaper?.unit ?? 'mm'),
        }
      : PAPER_PRESETS_MM[paperSize];

  if (orientation === 'landscape') {
    return {
      widthMm: Math.max(base.widthMm, base.heightMm),
      heightMm: Math.min(base.widthMm, base.heightMm),
    };
  }

  return {
    widthMm: Math.min(base.widthMm, base.heightMm),
    heightMm: Math.max(base.widthMm, base.heightMm),
  };
}

export function getLogicalPaperSizePx(
  paperSize: PaperSize,
  orientation: PaperOrientation,
  customPaper?: CustomPaperDimensions
): { widthPx: number; heightPx: number; aspectRatio: number } {
  const { widthMm, heightMm } = getEffectivePaperDimensionsMm(paperSize, orientation, customPaper);
  const aspectRatio = heightMm / widthMm;
  const rawWidth = Math.round(widthMm * 2.95);
  const widthPx = Math.max(460, Math.min(880, rawWidth));
  const heightPx = Math.round(widthPx * aspectRatio);
  return { widthPx, heightPx, aspectRatio };
}

export function mmToTwips(mm: number): number {
  return Math.round(mm * 56.692913);
}

export function formatPaperSizeLabel(
  paperSize: PaperSize,
  orientation: PaperOrientation,
  customPaper?: CustomPaperDimensions,
  lang: LanguageMode = 'fa'
): string {
  if (lang === 'en') {
    const orientLabel = orientation === 'portrait' ? 'Portrait' : 'Landscape';
    if (paperSize === 'Custom') {
      const { widthMm, heightMm } = getEffectivePaperDimensionsMm('Custom', orientation, customPaper);
      return `Custom (${widthMm} × ${heightMm} mm · ${orientLabel})`;
    }
    return `${paperSize} ${orientLabel}`;
  }

  const orientLabel = orientation === 'portrait' ? 'عمودی' : 'افقی';
  if (paperSize === 'Custom') {
    const { widthMm, heightMm } = getEffectivePaperDimensionsMm('Custom', orientation, customPaper);
    return `سایز دستی (${toPersianDigits(widthMm)} × ${toPersianDigits(heightMm)} میلی‌متر · ${orientLabel})`;
  }
  const sizeName = paperSize === 'Letter' ? 'Letter (نامه)' : paperSize;
  return `${sizeName} ${orientLabel}`;
}
