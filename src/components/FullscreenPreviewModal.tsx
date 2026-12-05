import React, { useEffect, useState } from 'react';
import { RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import {
  ContractTemplate,
  CustomPaperDimensions,
  ExtraSignatureBox,
  ImageStampLayer,
  LetterheadStyle,
  LineLayer,
  PaperOrientation,
  PaperSize,
  SheetPos,
  SmartFramePreset,
  SmartHeaderPreset,
  StampLayer,
  WatermarkConfig,
} from '../types/sanadino';
import { formatLocaleDigits } from '../utils/numberToPersianWords';
import { formatPaperSizeLabel } from '../utils/paperSizes';
import { DocumentSheet } from './DocumentSheet';
import { ScaledPaperFrame } from './ScaledPaperFrame';

interface FullscreenPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  template: ContractTemplate;
  documentTitle: string;
  trackingCode: string;
  dateLabel: string;
  tags: string[];
  siteTitle: string;
  logoUrl: string;
  partyOneName: string;
  partyOneId: string;
  partyTwoName: string;
  partyTwoId: string;
  clauses: string[];
  party1Sig?: string;
  party2Sig?: string;
  party1SigLabel?: string;
  party2SigLabel?: string;
  mobileVerifiedParty1?: string;
  mobileVerifiedParty2?: string;
  signaturesEnabled?: boolean;
  letterheadStyle?: LetterheadStyle;
  smartHeaderPreset?: SmartHeaderPreset;
  smartFramePreset?: SmartFramePreset;
  watermarkConfig?: WatermarkConfig;
  lineLayers?: LineLayer[];
  extraSignatureBoxes?: ExtraSignatureBox[];
  qrVerificationEnabled?: boolean;
  paperSize: PaperSize;
  orientation: PaperOrientation;
  customPaper: CustomPaperDimensions;
  unlocked: boolean;
  grayscale?: boolean;
  showStampBadge: boolean;
  stampPos: SheetPos;
  tagsPos?: SheetPos;
  customStampText?: string;
  customStampPos?: SheetPos;
  stampLayers?: StampLayer[];
  imageStamps?: ImageStampLayer[];
  showPartiesBox?: boolean;
  showExtraWitnessBlock?: boolean;
  extraWitnessLabel?: string;
}

export const FullscreenPreviewModal: React.FC<FullscreenPreviewModalProps> = ({
  isOpen,
  onClose,
  template,
  documentTitle,
  trackingCode,
  dateLabel,
  tags,
  siteTitle,
  logoUrl,
  partyOneName,
  partyOneId,
  partyTwoName,
  partyTwoId,
  clauses,
  party1Sig,
  party2Sig,
  party1SigLabel,
  party2SigLabel,
  mobileVerifiedParty1,
  mobileVerifiedParty2,
  signaturesEnabled = false,
  letterheadStyle = 'classic',
  smartHeaderPreset = 'none',
  smartFramePreset = 'none',
  watermarkConfig,
  lineLayers = [],
  extraSignatureBoxes = [],
  qrVerificationEnabled = false,
  paperSize,
  orientation,
  customPaper,
  unlocked,
  grayscale = false,
  showStampBadge,
  stampPos,
  tagsPos,
  customStampText,
  customStampPos,
  stampLayers = [],
  imageStamps = [],
  showPartiesBox = true,
  showExtraWitnessBlock = false,
  extraWitnessLabel,
}) => {
  const { lang } = useSanadino();
  const isEn = lang === 'en';
  const [zoom, setZoom] = useState<number>(1);

  useEffect(() => {
    if (!isOpen) return;
    setZoom(1);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#F8FAFC] dark:bg-[#090D16] no-print"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Fullscreen Document Preview' : 'پیش‌نمایش تمام‌صفحه سند'}
    >
      {/* Top Minimal Liquid Glass Control Bar */}
      <div className="shrink-0 px-4 sm:px-6 h-14 liquid-glass border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
            {documentTitle}
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate tabular-nums">
            {formatPaperSizeLabel(paperSize, orientation, customPaper, lang)} ·{' '}
            {isEn ? `ID ${trackingCode}` : `کد ${trackingCode}`}
          </p>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.6, Math.round((z - 0.15) * 100) / 100))}
            aria-label={isEn ? 'Zoom Out' : 'کوچک‌نمایی'}
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1525] text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] flex items-center justify-center cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums min-w-[44px] text-center">
            {formatLocaleDigits(Math.round(zoom * 100), lang)}
            {isEn ? '%' : '٪'}
          </span>

          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.75, Math.round((z + 0.15) * 100) / 100))}
            aria-label={isEn ? 'Zoom In' : 'بزرگ‌نمایی'}
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1525] text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] flex items-center justify-center cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label={isEn ? 'Fit to screen' : 'تناسب خودکار با صفحه'}
            title={isEn ? 'Fit to width' : 'تناسب با عرض صفحه'}
            className="hidden sm:flex items-center gap-1 px-2.5 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1525] text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isEn ? 'Fit' : 'تناسب'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close preview' : 'بستن پیش‌نمایش تمام‌صفحه'}
            className="px-3 h-9 rounded-xl bg-[#0F1E3D] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>{isEn ? 'Close' : 'بستن'}</span>
          </button>
        </div>
      </div>

      {/* Scrollable Fullscreen Paper Viewport */}
      <div className="flex-1 overflow-auto p-4 sm:p-8 flex justify-center min-w-0">
        <div className="w-full max-w-4xl min-w-0">
          <ScaledPaperFrame
            paperSize={paperSize}
            orientation={orientation}
            customPaper={customPaper}
            zoomMultiplier={zoom}
            maxScale={1.25}
          >
            <DocumentSheet
              template={template}
              documentTitle={documentTitle}
              trackingCode={trackingCode}
              dateLabel={dateLabel}
              tags={tags}
              siteTitle={siteTitle}
              logoUrl={logoUrl}
              partyOneName={partyOneName}
              partyOneId={partyOneId}
              partyTwoName={partyTwoName}
              partyTwoId={partyTwoId}
              clauses={clauses}
              party1Sig={party1Sig}
              party2Sig={party2Sig}
              party1SigLabel={party1SigLabel}
              party2SigLabel={party2SigLabel}
              mobileVerifiedParty1={mobileVerifiedParty1}
              mobileVerifiedParty2={mobileVerifiedParty2}
              signaturesEnabled={signaturesEnabled}
              letterheadStyle={letterheadStyle}
              smartHeaderPreset={smartHeaderPreset}
              smartFramePreset={smartFramePreset}
              watermarkConfig={watermarkConfig}
              lineLayers={lineLayers}
              extraSignatureBoxes={extraSignatureBoxes}
              qrVerificationEnabled={qrVerificationEnabled}
              paperSize={paperSize}
              orientation={orientation}
              customPaper={customPaper}
              editable={false}
              unlocked={unlocked}
              grayscale={grayscale}
              showStampBadge={showStampBadge}
              stampPos={stampPos}
              tagsPos={tagsPos}
              customStampText={customStampText}
              customStampPos={customStampPos}
              stampLayers={stampLayers}
              imageStamps={imageStamps}
              showPartiesBox={showPartiesBox}
              showExtraWitnessBlock={showExtraWitnessBlock}
              extraWitnessLabel={extraWitnessLabel}
            />
          </ScaledPaperFrame>
        </div>
      </div>
    </div>
  );
};
