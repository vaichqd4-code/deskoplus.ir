import React, { memo, useEffect, useRef, useState } from 'react';
import {
  Check,
  Frame,
  Minus,
  Move,
  Pencil,
  Plus,
  RotateCcw,
  RotateCw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { localizeTag } from '../data/translations';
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
  StampBoxBorderStyle,
  StampLayer,
  WatermarkConfig,
} from '../types/sanadino';
import { QrCodeSvg } from './QrCodeSvg';
import {
  LineLayerGraphic,
  ScalesOfJusticeEmblem,
  StampGraphic,
  VerificationSealGraphic,
} from './StampGraphic';

interface DocumentSheetProps {
  sheetRef?: React.RefObject<HTMLDivElement | null>;
  id?: string;
  template: ContractTemplate;
  documentTitle: string;
  onChangeTitle?: (title: string) => void;
  trackingCode: string;
  dateLabel: string;
  tags: string[];
  siteTitle: string;
  logoUrl: string;
  partyOneName: string;
  partyOneId: string;
  partyTwoName: string;
  partyTwoId: string;
  onChangeFieldValue?: (key: string, value: string) => void;
  clauses: string[];
  rawClauses?: string[];
  onChangeRawClause?: (index: number, value: string) => void;
  onDeleteClause?: (index: number) => void;
  party1Sig?: string;
  party2Sig?: string;
  party1SigLabel?: string;
  party2SigLabel?: string;
  onChangeParty1SigLabel?: (val: string) => void;
  onChangeParty2SigLabel?: (val: string) => void;
  mobileVerifiedParty1?: string;
  mobileVerifiedParty2?: string;
  signaturesEnabled?: boolean;
  letterheadStyle?: LetterheadStyle;
  smartHeaderPreset?: SmartHeaderPreset;
  smartFramePreset?: SmartFramePreset;
  watermarkConfig?: WatermarkConfig;
  lineLayers?: LineLayer[];
  onLineLayersChange?: (layers: LineLayer[]) => void;
  extraSignatureBoxes?: ExtraSignatureBox[];
  onChangeExtraSignatureBoxLabel?: (id: string, label: string) => void;
  onRemoveExtraSignatureBox?: (id: string) => void;
  qrVerificationEnabled?: boolean;
  paperSize: PaperSize;
  orientation: PaperOrientation;
  customPaper?: CustomPaperDimensions;
  editable?: boolean;
  unlocked?: boolean;
  grayscale?: boolean;
  showStampBadge: boolean;
  stampPos: SheetPos;
  onStampPosChange?: (pos: SheetPos) => void;
  tagsPos?: SheetPos;
  onTagsPosChange?: (pos: SheetPos | undefined) => void;
  onRemoveTag?: (tag: string) => void;
  customStampText?: string;
  customStampPos?: SheetPos;
  onCustomStampPosChange?: (pos: SheetPos) => void;
  onClearCustomStamp?: () => void;
  stampLayers?: StampLayer[];
  onStampLayersChange?: (layers: StampLayer[]) => void;
  imageStamps?: ImageStampLayer[];
  onImageStampsChange?: (layers: ImageStampLayer[]) => void;
  showPartiesBox?: boolean;
  showExtraWitnessBlock?: boolean;
  extraWitnessLabel?: string;
  onChangeExtraWitnessLabel?: (val: string) => void;
  dataTestId?: string;
}

type DragTarget =
  | { kind: 'stamp' }
  | { kind: 'tags' }
  | { kind: 'customStamp' }
  | { kind: 'stampLayer'; id: string }
  | { kind: 'imageStamp'; id: string }
  | { kind: 'lineLayer'; id: string }
  | null;

type SelectedOverlay =
  | { kind: 'stampLayer'; id: string }
  | { kind: 'imageStamp'; id: string }
  | { kind: 'lineLayer'; id: string }
  | null;

type RotateSession = {
  kind: 'stampLayer' | 'imageStamp' | 'lineLayer';
  id: string;
  centerX: number;
  centerY: number;
} | null;

const DocumentSheetComponent: React.FC<DocumentSheetProps> = ({
  sheetRef,
  id,
  template,
  documentTitle,
  onChangeTitle,
  trackingCode,
  dateLabel,
  tags,
  siteTitle,
  logoUrl,
  partyOneName,
  partyOneId,
  partyTwoName,
  partyTwoId,
  onChangeFieldValue,
  clauses,
  rawClauses,
  onChangeRawClause,
  onDeleteClause,
  party1Sig,
  party2Sig,
  party1SigLabel,
  party2SigLabel,
  onChangeParty1SigLabel,
  onChangeParty2SigLabel,
  mobileVerifiedParty1,
  mobileVerifiedParty2,
  signaturesEnabled = false,
  letterheadStyle = 'classic',
  smartHeaderPreset = 'none',
  smartFramePreset = 'none',
  watermarkConfig,
  lineLayers = [],
  onLineLayersChange,
  extraSignatureBoxes = [],
  onChangeExtraSignatureBoxLabel,
  onRemoveExtraSignatureBox,
  qrVerificationEnabled = false,
  editable = false,
  unlocked = true,
  grayscale = false,
  showStampBadge,
  stampPos,
  onStampPosChange,
  tagsPos,
  onTagsPosChange,
  onRemoveTag,
  customStampText,
  customStampPos = { x: 76, y: 74 },
  onCustomStampPosChange,
  onClearCustomStamp,
  stampLayers = [],
  onStampLayersChange,
  imageStamps = [],
  onImageStampsChange,
  showPartiesBox = true,
  showExtraWitnessBlock = false,
  extraWitnessLabel,
  onChangeExtraWitnessLabel,
  dataTestId,
}) => {
  const { lang } = useSanadino();
  const isEn = lang === 'en';
  const internalRef = useRef<HTMLDivElement | null>(null);
  const activeRef = sheetRef ?? internalRef;

  const [dragTarget, setDragTarget] = useState<DragTarget>(null);
  const [selectedOverlay, setSelectedOverlay] = useState<SelectedOverlay>(null);
  const [rotateSession, setRotateSession] = useState<RotateSession>(null);
  const [snapGuideX, setSnapGuideX] = useState<number | null>(null);
  const [snapGuideY, setSnapGuideY] = useState<number | null>(null);
  const [editingClauseIdx, setEditingClauseIdx] = useState<number | null>(null);
  const [editingStampId, setEditingStampId] = useState<string | null>(null);
  const lastHapticSnapRef = useRef<string>('');

  const displayBrand = isEn && siteTitle === 'دسکو پلاس' ? 'DeskoPlus' : siteTitle;
  const effectiveLogo =
    logoUrl && !logoUrl.includes('photo_2026-12-02') && !logoUrl.includes('/assets/aistudio/')
      ? logoUrl
      : '';
  const localizedTags = tags.map((t) => ({ raw: t, label: localizeTag(t, lang) }));

  const defaultParty1SigLabel = isEn
    ? `Signature & Fingerprint (${template.partyOneRole}): ${partyOneName || template.partyOneRole}`
    : `محل امضا و اثر انگشت ${template.partyOneRole}: ${partyOneName || template.partyOneRole}`;

  const defaultParty2SigLabel = isEn
    ? `Signature & Fingerprint (${template.partyTwoRole}): ${partyTwoName || template.partyTwoRole}`
    : `محل امضا و اثر انگشت ${template.partyTwoRole}: ${partyTwoName || template.partyTwoRole}`;

  const defaultExtraWitnessLabel = isEn
    ? 'Witness / Guarantor Signature, Seal & Fingerprint:'
    : 'محل امضا، مهر و اثر انگشت شهود / ضامن معامله:';

  const effectiveParty1SigLabel =
    party1SigLabel && party1SigLabel.trim() !== '' ? party1SigLabel : defaultParty1SigLabel;
  const effectiveParty2SigLabel =
    party2SigLabel && party2SigLabel.trim() !== '' ? party2SigLabel : defaultParty2SigLabel;

  const beginDrag = (target: NonNullable<DragTarget>) => (e: React.PointerEvent<HTMLDivElement>) => {
    if (!editable) return;
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic pointer capture failure
    }
    if (target.kind === 'stampLayer' || target.kind === 'imageStamp' || target.kind === 'lineLayer') {
      setSelectedOverlay({ kind: target.kind, id: target.id });
    }
    setDragTarget(target);
  };

  const beginFreeRotate =
    (kind: 'stampLayer' | 'imageStamp' | 'lineLayer', layerId: string) =>
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (!editable || !activeRef.current) return;
      e.stopPropagation();
      const parentBox = e.currentTarget.parentElement;
      const boxRect = parentBox?.getBoundingClientRect();
      if (!boxRect) return;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      setRotateSession({
        kind,
        id: layerId,
        centerX: boxRect.left + boxRect.width / 2,
        centerY: boxRect.top + boxRect.height / 2,
      });
    };

  const handleSheetPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!editable || !activeRef.current) return;

    if (rotateSession) {
      const dx = e.clientX - rotateSession.centerX;
      const dy = e.clientY - rotateSession.centerY;
      const deg = Math.round((Math.atan2(dy, dx) * 180) / Math.PI + 90);
      if (rotateSession.kind === 'stampLayer' && onStampLayersChange) {
        onStampLayersChange(
          stampLayers.map((sl) =>
            sl.id === rotateSession.id ? { ...sl, rotation: deg } : sl
          )
        );
      } else if (rotateSession.kind === 'imageStamp' && onImageStampsChange) {
        onImageStampsChange(
          imageStamps.map((img) =>
            img.id === rotateSession.id ? { ...img, rotation: deg } : img
          )
        );
      } else if (rotateSession.kind === 'lineLayer' && onLineLayersChange) {
        onLineLayersChange(
          lineLayers.map((ln) =>
            ln.id === rotateSession.id ? { ...ln, rotation: deg } : ln
          )
        );
      }
      return;
    }

    if (!dragTarget) return;
    const rect = activeRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    let xPct = ((e.clientX - rect.left) / rect.width) * 100;
    let yPct = ((e.clientY - rect.top) / rect.height) * 100;

    xPct = Math.max(8, Math.min(92, xPct));
    yPct = Math.max(7, Math.min(94, yPct));

    let snappedX: number | null = null;
    let snappedY: number | null = null;

    if (Math.abs(xPct - 50) < 3.5) {
      xPct = 50;
      snappedX = 50;
    } else if (Math.abs(xPct - 20) < 2.5) {
      xPct = 20;
      snappedX = 20;
    } else if (Math.abs(xPct - 80) < 2.5) {
      xPct = 80;
      snappedX = 80;
    }

    if (Math.abs(yPct - 50) < 3.5) {
      yPct = 50;
      snappedY = 50;
    }

    const snapKey = `${snappedX ?? ''}-${snappedY ?? ''}`;
    if ((snappedX !== null || snappedY !== null) && lastHapticSnapRef.current !== snapKey) {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(15);
      }
      lastHapticSnapRef.current = snapKey;
    } else if (snappedX === null && snappedY === null) {
      lastHapticSnapRef.current = '';
    }

    setSnapGuideX(snappedX);
    setSnapGuideY(snappedY);

    const nextPos = { x: Math.round(xPct * 10) / 10, y: Math.round(yPct * 10) / 10 };

    if (dragTarget.kind === 'stamp' && onStampPosChange) {
      onStampPosChange(nextPos);
    } else if (dragTarget.kind === 'tags' && onTagsPosChange) {
      onTagsPosChange(nextPos);
    } else if (dragTarget.kind === 'customStamp' && onCustomStampPosChange) {
      onCustomStampPosChange(nextPos);
    } else if (dragTarget.kind === 'stampLayer' && onStampLayersChange) {
      onStampLayersChange(
        stampLayers.map((sl) =>
          sl.id === dragTarget.id ? { ...sl, x: nextPos.x, y: nextPos.y } : sl
        )
      );
    } else if (dragTarget.kind === 'imageStamp' && onImageStampsChange) {
      onImageStampsChange(
        imageStamps.map((img) =>
          img.id === dragTarget.id ? { ...img, x: nextPos.x, y: nextPos.y } : img
        )
      );
    } else if (dragTarget.kind === 'lineLayer' && onLineLayersChange) {
      onLineLayersChange(
        lineLayers.map((ln) =>
          ln.id === dragTarget.id ? { ...ln, x: nextPos.x, y: nextPos.y } : ln
        )
      );
    }
  };

  const handleSheetPointerUp = () => {
    if (rotateSession) {
      setRotateSession(null);
    }
    if (dragTarget) {
      setDragTarget(null);
      setSnapGuideX(null);
      setSnapGuideY(null);
    }
  };

  useEffect(() => {
    if (!dragTarget && !rotateSession) return;
    const releaseDrag = () => {
      setRotateSession(null);
      setDragTarget(null);
      setSnapGuideX(null);
      setSnapGuideY(null);
    };
    window.addEventListener('pointerup', releaseDrag);
    window.addEventListener('pointercancel', releaseDrag);
    window.addEventListener('blur', releaseDrag);
    return () => {
      window.removeEventListener('pointerup', releaseDrag);
      window.removeEventListener('pointercancel', releaseDrag);
      window.removeEventListener('blur', releaseDrag);
    };
  }, [dragTarget, rotateSession]);

  const isClassic = letterheadStyle === 'classic';
  const isModern = letterheadStyle === 'modern';
  const isMinimal = letterheadStyle === 'minimal';
  const isBilingual = letterheadStyle === 'bilingual';

  return (
    <div
      id={id}
      ref={activeRef}
      dir={isEn ? 'ltr' : 'rtl'}
      data-testid={dataTestId}
      data-letterhead={letterheadStyle}
      onClick={() => {
        if (selectedOverlay) setSelectedOverlay(null);
        if (editingStampId) setEditingStampId(null);
      }}
      onPointerMove={handleSheetPointerMove}
      onPointerUp={handleSheetPointerUp}
      onPointerLeave={handleSheetPointerUp}
      style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
      className={`relative overflow-hidden w-full flex-1 rounded-md shadow-xl border ${
        isClassic
          ? 'border-[#0F1E3D]/40 p-5 sm:p-7'
          : isMinimal
            ? 'border-slate-200 p-7 sm:p-9'
            : 'border-slate-300 p-6 sm:p-8'
      } ${isEn ? 'text-left' : 'text-right'} flex flex-col justify-between ${
        grayscale ? 'print-grayscale grayscale' : ''
      }`}
    >
      {/* Smart Frame Presets & Classic Notary Inner Frame */}
      {smartFramePreset === 'classic_double' || (smartFramePreset === 'none' && isClassic) ? (
        <div className="pointer-events-none absolute inset-2.5 border-2 border-double border-[#0F1E3D]/35 rounded-sm z-0" />
      ) : null}
      {smartFramePreset === 'minimal_corner' && (
        <>
          <div className="pointer-events-none absolute top-2.5 start-2.5 w-6 h-6 border-t-2 border-s-2 border-[#0F1E3D]/50 z-0" />
          <div className="pointer-events-none absolute top-2.5 end-2.5 w-6 h-6 border-t-2 border-e-2 border-[#0F1E3D]/50 z-0" />
          <div className="pointer-events-none absolute bottom-2.5 start-2.5 w-6 h-6 border-b-2 border-s-2 border-[#0F1E3D]/50 z-0" />
          <div className="pointer-events-none absolute bottom-2.5 end-2.5 w-6 h-6 border-b-2 border-e-2 border-[#0F1E3D]/50 z-0" />
        </>
      )}
      {smartFramePreset === 'luxury_gold' && (
        <>
          <div className="pointer-events-none absolute inset-2 border-2 border-[#B45309]/50 rounded-sm z-0" />
          <div className="pointer-events-none absolute inset-3.5 border border-[#D97706]/35 rounded-sm z-0" />
        </>
      )}

      {/* Live Alignment Snap Guides */}
      {editable && snapGuideX !== null && (
        <div
          data-testid="alignment-guide-x"
          style={{ left: `${snapGuideX}%` }}
          className="pointer-events-none absolute top-0 bottom-0 w-px border-s-2 border-dashed border-[#1D4ED8] z-30"
        />
      )}
      {editable && snapGuideY !== null && (
        <div
          data-testid="alignment-guide-y"
          style={{ top: `${snapGuideY}%` }}
          className="pointer-events-none absolute left-0 right-0 h-px border-t-2 border-dashed border-[#1D4ED8] z-30"
        />
      )}

      {/* 3-Mode Custom Watermark Layer (Pro/Ultra) */}
      {watermarkConfig?.enabled && (watermarkConfig.text.trim() || watermarkConfig.logoDataUrl) && (
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 overflow-hidden z-[5]"
          style={{ opacity: Math.max(0.04, Math.min(0.45, watermarkConfig.opacity || 0.12)) }}
        >
          {watermarkConfig.mode === 'tiled' ? (
            <div
              className="w-[150%] h-[150%] -translate-x-[15%] -translate-y-[15%] grid grid-cols-3 gap-12 items-center justify-items-center"
              style={{ transform: `rotate(${watermarkConfig.rotation ?? -25}deg)` }}
            >
              {Array.from({ length: 9 }).map((_, idx) => (
                <div key={idx} className="flex flex-col items-center gap-1 text-center">
                  {watermarkConfig.logoDataUrl && (
                    <img
                      src={watermarkConfig.logoDataUrl}
                      alt=""
                      className="w-10 h-10 object-contain opacity-80"
                    />
                  )}
                  {watermarkConfig.text.trim() && (
                    <span
                      className="text-base sm:text-lg font-extrabold tracking-tight whitespace-nowrap"
                      style={{ color: watermarkConfig.color || '#0F1E3D' }}
                    >
                      {watermarkConfig.text}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : watermarkConfig.mode === 'corner' ? (
            <div className="absolute bottom-6 end-6 flex items-center gap-2 text-end">
              {watermarkConfig.logoDataUrl && (
                <img
                  src={watermarkConfig.logoDataUrl}
                  alt=""
                  className="w-8 h-8 object-contain"
                />
              )}
              {watermarkConfig.text.trim() && (
                <span
                  className="text-xs font-extrabold tracking-wide"
                  style={{ color: watermarkConfig.color || '#0F1E3D' }}
                >
                  {watermarkConfig.text}
                </span>
              )}
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-center px-6">
              <div
                className="flex flex-col items-center gap-2"
                style={{ transform: `rotate(${watermarkConfig.rotation ?? -25}deg)` }}
              >
                {watermarkConfig.logoDataUrl && (
                  <img
                    src={watermarkConfig.logoDataUrl}
                    alt=""
                    className="w-16 h-16 object-contain"
                  />
                )}
                {watermarkConfig.text.trim() && (
                  <span
                    className="text-3xl sm:text-4xl font-black tracking-tight"
                    style={{ color: watermarkConfig.color || '#0F1E3D' }}
                  >
                    {watermarkConfig.text}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Subtle Preview Watermark when Paid Template is Locked */}
      {!unlocked && (
        <div className="pointer-events-none select-none absolute inset-0 flex items-center justify-center opacity-10 z-10">
          <span className="text-4xl font-extrabold -rotate-25 text-[#0F1E3D]">
            {isEn ? `${displayBrand} Preview` : `پیش‌نمایش ${displayBrand}`}
          </span>
        </div>
      )}

      <div className="relative z-10">
        {/* Smart Auto-Fitting Top Header Presets */}
        {smartHeaderPreset === 'legal_scales' && (
          <div className="mb-3 pb-2.5 border-b border-[#0F1E3D]/20 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ScalesOfJusticeEmblem color={isModern ? '#0F1E3D' : '#0F1E3D'} size={34} />
              <div className="text-[11px] font-bold text-[#0F1E3D]">
                <p className="text-xs font-extrabold">
                  {isEn ? 'In the Name of God' : 'بسمه تعالی'}
                </p>
                <p className="text-[10px] text-slate-500">
                  {isEn ? 'Formal Contract & Covenant' : 'سند و قرارداد تنظیمی معتبر'}
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold text-slate-500 tabular-nums">
              {isEn ? `Ref: ${trackingCode}` : `شناسه: ${trackingCode}`}
            </span>
          </div>
        )}

        {smartHeaderPreset === 'corporate' && (
          <div className="mb-3 px-3 py-2 rounded-lg bg-[#0F1E3D] text-white flex items-center justify-between gap-3 text-[11px]">
            <span className="font-extrabold tracking-wide">
              {isEn ? 'CORPORATE & COMMERCIAL RECORD' : 'سند رسمی شرکتی و بازرگانی'}
            </span>
            <span className="text-blue-200 tabular-nums">{dateLabel}</span>
          </div>
        )}

        {smartHeaderPreset === 'freelance_finance' && (
          <div className="mb-3 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center justify-between gap-3 text-[11px]">
            <span className="font-extrabold">
              {isEn ? 'FREELANCE & FINANCIAL AGREEMENT' : 'توافق‌نامه فریلنسری و خدمات آنلاین'}
            </span>
            <span className="font-bold tabular-nums">{trackingCode}</span>
          </div>
        )}

        {/* Letterhead Header Styled by Selected Style */}
        <div
          className={
            isModern
              ? '-mx-6 -mt-2 sm:-mx-8 mb-5 px-6 sm:px-8 py-5 bg-[#0F1E3D] text-white flex items-start justify-between gap-4'
              : isMinimal
                ? 'flex items-start justify-between gap-4 pb-4 border-b border-slate-300'
                : isClassic
                  ? 'flex items-start justify-between gap-4 pb-4 border-b-2 border-[#0F1E3D]'
                  : 'flex items-start justify-between gap-4 pb-4 border-b-2 border-slate-800 bg-slate-50/70 -mx-2 px-3 pt-2 rounded-t-lg'
          }
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {effectiveLogo && (
              <div
                className={`w-11 h-11 rounded-xl bg-white p-1 shrink-0 shadow-xs flex items-center justify-center ${
                  isModern ? 'border border-white/30' : 'border border-slate-200'
                }`}
              >
                <img
                  src={effectiveLogo}
                  alt={isEn ? 'Business Logo' : 'لوگوی اختصاصی'}
                  className="w-full h-full object-contain rounded-lg"
                />
              </div>
            )}
            <div className="min-w-0 flex-1">
              {isBilingual && (
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">
                  Official Legal Document · سند رسمی دوزبانه
                </p>
              )}
              {editable && onChangeTitle ? (
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    aria-label={isEn ? 'Edit document title directly' : 'ویرایش مستقیم عنوان سند'}
                    value={documentTitle}
                    onChange={(e) => onChangeTitle(e.target.value)}
                    className={`font-extrabold text-base sm:text-lg bg-transparent border border-dashed rounded-lg px-2 py-0.5 focus:outline-none w-full ${
                      isModern
                        ? 'text-white border-white/35 hover:border-white/75 focus:border-white'
                        : 'text-[#0F1E3D] border-sky-400/50 hover:border-sky-500 focus:border-[#0F1E3D]'
                    }`}
                  />
                  <span
                    className={`no-print inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                      isModern
                        ? 'bg-white/15 text-blue-100'
                        : 'bg-sky-50 text-sky-700 border border-sky-200'
                    }`}
                  >
                    <Pencil className="w-2.5 h-2.5" />
                    <span>{isEn ? 'Edit' : 'ویرایش'}</span>
                  </span>
                </div>
              ) : (
                <h4
                  className={`font-extrabold text-base sm:text-lg ${
                    isModern ? 'text-white' : 'text-[#0F1E3D]'
                  }`}
                >
                  {documentTitle}
                </h4>
              )}
              <p
                className={`text-[11px] mt-0.5 ${
                  isModern ? 'text-blue-200' : 'text-slate-500'
                }`}
              >
                {isEn
                  ? 'Official document prepared on deskoplus.ir'
                  : 'سند رسمی تنظیم شده در deskoplus.ir'}
              </p>
            </div>
          </div>

          <div
            className={`${isEn ? 'text-right' : 'text-left'} text-[11px] tabular-nums shrink-0 ${
              isModern ? 'text-blue-100' : 'text-slate-600'
            }`}
          >
            <p className={`font-bold ${isModern ? 'text-white' : 'text-[#0F1E3D]'}`}>
              {isBilingual ? `ID / کد: ${trackingCode}` : trackingCode}
            </p>
            <p>{isBilingual ? `Date / تاریخ: ${dateLabel}` : dateLabel}</p>
            {localizedTags.length > 0 && !tagsPos && (
              <div
                onPointerDown={editable && onTagsPosChange ? beginDrag({ kind: 'tags' }) : undefined}
                title={
                  editable
                    ? isEn
                      ? 'Drag to reposition tags freely'
                      : 'برای جابجایی آزاد روی برگه بکشید'
                    : undefined
                }
                className={`mt-1 inline-flex items-center gap-1 text-[10px] font-semibold ${
                  isModern ? 'text-sky-200' : 'text-[#1A3263]'
                } ${editable && onTagsPosChange ? 'cursor-grab active:cursor-grabbing hover:underline' : ''}`}
              >
                {editable && onTagsPosChange && <Move className="w-2.5 h-2.5 opacity-60 no-print" />}
                <span>{localizedTags.map((t) => t.label).join(' · ')}</span>
              </div>
            )}
          </div>
        </div>

        {/* Modular Optional Parties Box */}
        {showPartiesBox && (
          <div
            className={`grid grid-cols-2 gap-3 my-4 p-3 rounded-lg border text-xs ${
              isMinimal
                ? 'bg-white border-slate-200'
                : isClassic
                  ? 'bg-[#F8FAFC] border-[#0F1E3D]/25'
                  : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-1">
                <span className="font-bold text-[#0F1E3D]">
                  {isBilingual
                    ? `First Party (${template.partyOneRole}) / طرف اول:`
                    : `${template.partyOneRole}:`}
                </span>
                {editable && onChangeFieldValue ? (
                  <input
                    type="text"
                    value={partyOneName === template.partyOneRole ? '' : partyOneName}
                    placeholder={template.partyOneRole}
                    onChange={(e) => onChangeFieldValue('party1Name', e.target.value)}
                    className="min-w-[90px] flex-1 bg-white/80 border border-dashed border-sky-400/60 focus:border-[#0F1E3D] rounded px-1.5 py-0.5 text-xs font-semibold text-slate-900 focus:outline-none"
                  />
                ) : (
                  <span>{partyOneName || '........'}</span>
                )}
              </div>
              <div className="text-[11px] text-slate-500 flex items-center gap-1">
                <span>
                  {isBilingual
                    ? 'ID / شناسه ملی:'
                    : isEn
                      ? 'ID / Reg. No.:'
                      : 'شناسه/کد ملی:'}
                </span>
                {editable && onChangeFieldValue ? (
                  <input
                    type="text"
                    value={partyOneId === '—' ? '' : partyOneId}
                    placeholder="........"
                    onChange={(e) => onChangeFieldValue('party1Id', e.target.value)}
                    className="w-28 bg-white/80 border border-dashed border-sky-400/50 focus:border-[#0F1E3D] rounded px-1.5 py-0.5 text-[11px] tabular-nums text-slate-800 focus:outline-none"
                  />
                ) : (
                  <span className="tabular-nums">{partyOneId || '........'}</span>
                )}
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-1">
                <span className="font-bold text-[#0F1E3D]">
                  {isBilingual
                    ? `Second Party (${template.partyTwoRole}) / طرف دوم:`
                    : `${template.partyTwoRole}:`}
                </span>
                {editable && onChangeFieldValue ? (
                  <input
                    type="text"
                    value={partyTwoName === template.partyTwoRole ? '' : partyTwoName}
                    placeholder={template.partyTwoRole}
                    onChange={(e) => onChangeFieldValue('party2Name', e.target.value)}
                    className="min-w-[90px] flex-1 bg-white/80 border border-dashed border-sky-400/60 focus:border-[#0F1E3D] rounded px-1.5 py-0.5 text-xs font-semibold text-slate-900 focus:outline-none"
                  />
                ) : (
                  <span>{partyTwoName || '........'}</span>
                )}
              </div>
              <div className="text-[11px] text-slate-500 flex items-center gap-1">
                <span>
                  {isBilingual
                    ? 'ID / شناسه ملی:'
                    : isEn
                      ? 'ID / Reg. No.:'
                      : 'شناسه/کد ملی:'}
                </span>
                {editable && onChangeFieldValue ? (
                  <input
                    type="text"
                    value={partyTwoId === '—' ? '' : partyTwoId}
                    placeholder="........"
                    onChange={(e) => onChangeFieldValue('party2Id', e.target.value)}
                    className="w-28 bg-white/80 border border-dashed border-sky-400/50 focus:border-[#0F1E3D] rounded px-1.5 py-0.5 text-[11px] tabular-nums text-slate-800 focus:outline-none"
                  />
                ) : (
                  <span className="tabular-nums">{partyTwoId || '........'}</span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Clauses with Unmistakable Click-to-Edit & Delete Controls */}
        <div className={`space-y-2.5 text-xs leading-7 text-slate-800 ${showPartiesBox ? '' : 'mt-5'}`}>
          {clauses.map((clauseText, idx) => {
            const isEditing = editable && editingClauseIdx === idx;
            return (
              <div
                key={idx}
                className={
                  editable
                    ? 'group relative rounded-xl p-2 -mx-2 border border-dashed border-slate-200/90 hover:border-sky-400/80 hover:bg-sky-50/40 transition-colors'
                    : ''
                }
              >
                <div className="flex items-start justify-between gap-2">
                  <p
                    onClick={() => {
                      if (editable && rawClauses && onChangeRawClause) {
                        setEditingClauseIdx(isEditing ? null : idx);
                      }
                    }}
                    className={`text-justify flex-1 ${
                      editable && onChangeRawClause ? 'cursor-pointer' : ''
                    }`}
                  >
                    {clauseText}
                  </p>

                  {editable && (
                    <div className="no-print flex items-center gap-1 shrink-0 pt-0.5">
                      {rawClauses && onChangeRawClause && (
                        <button
                          type="button"
                          onClick={() => setEditingClauseIdx(isEditing ? null : idx)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
                            isEditing
                              ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                              : 'bg-sky-50 text-[#0F1E3D] border-sky-300/80 hover:bg-[#0F1E3D] hover:text-white'
                          }`}
                        >
                          {isEditing ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>{isEn ? 'Done' : 'ثبت'}</span>
                            </>
                          ) : (
                            <>
                              <Pencil className="w-3 h-3" />
                              <span>{isEn ? 'Edit' : 'ویرایش متن'}</span>
                            </>
                          )}
                        </button>
                      )}
                      {onDeleteClause && (
                        <button
                          type="button"
                          onClick={() => {
                            if (editingClauseIdx === idx) setEditingClauseIdx(null);
                            onDeleteClause(idx);
                          }}
                          aria-label={isEn ? `Delete clause ${idx + 1}` : `حذف بند ${idx + 1}`}
                          className="p-1 rounded-lg border border-slate-200 bg-white text-slate-400 hover:text-rose-600 hover:border-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {isEditing && rawClauses && onChangeRawClause && (
                  <div className="no-print mt-2">
                    <textarea
                      rows={2}
                      value={rawClauses[idx] ?? ''}
                      onChange={(e) => onChangeRawClause(idx, e.target.value)}
                      autoFocus
                      className="w-full rounded-lg border border-[#0F1E3D]/40 bg-white p-2 text-[11px] text-slate-800 focus:outline-none focus:border-[#0F1E3D]"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Area: Optional Party Mobile Verification + Signature Frames + Optional Extra Witness Block */}
      <div className="relative z-10 mt-7 pt-4 border-t border-slate-200 space-y-3">
        {(mobileVerifiedParty1 || mobileVerifiedParty2) && (
          <div className="rounded-lg bg-emerald-50/90 border border-emerald-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold text-emerald-800 tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>
                {isEn
                  ? `Mobile-verified with unique tracking code (${trackingCode}):`
                  : `تاییدشده با شماره موبایل و کد رهگیری یکتا (${trackingCode}):`}
              </span>
            </span>
            <span dir="ltr">
              {[
                mobileVerifiedParty1 ? `${template.partyOneRole}: ${mobileVerifiedParty1}` : null,
                mobileVerifiedParty2 ? `${template.partyTwoRole}: ${mobileVerifiedParty2}` : null,
              ]
                .filter(Boolean)
                .join('  |  ')}
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          {/* Party 1 Signature & Fingerprint Frame */}
          <div className="rounded-lg border border-slate-300 p-3 min-h-[96px] flex flex-col items-center justify-between text-center bg-white/80">
            {editable && onChangeParty1SigLabel ? (
              <input
                type="text"
                aria-label={isEn ? 'Edit Party 1 signature label' : 'ویرایش عنوان کادر امضای طرف اول'}
                value={party1SigLabel ?? defaultParty1SigLabel}
                onChange={(e) => onChangeParty1SigLabel(e.target.value)}
                className="w-full text-center text-[11px] font-bold text-[#0F1E3D] bg-transparent border border-dashed border-sky-300 hover:border-sky-500 focus:border-[#0F1E3D] rounded px-1.5 py-0.5 focus:outline-none"
              />
            ) : (
              <span className="text-[11px] font-bold text-[#0F1E3D]">
                {effectiveParty1SigLabel}
              </span>
            )}

            {signaturesEnabled && party1Sig ? (
              <img
                src={party1Sig}
                alt={isEn ? 'First party signature' : 'امضای طرف اول'}
                className="h-12 object-contain my-1"
              />
            ) : (
              <span className="text-[10px] text-slate-400 my-2">
                {isEn
                  ? 'Written Signature & Fingerprint Space'
                  : 'محل امضا و اثر انگشت (کتبی / رسمی)'}
              </span>
            )}

            <span className="text-[10px] text-slate-500">
              {partyOneName || template.partyOneRole}
            </span>
          </div>

          {/* Party 2 Signature & Fingerprint Frame */}
          <div className="rounded-lg border border-slate-300 p-3 min-h-[96px] flex flex-col items-center justify-between text-center bg-white/80">
            {editable && onChangeParty2SigLabel ? (
              <input
                type="text"
                aria-label={isEn ? 'Edit Party 2 signature label' : 'ویرایش عنوان کادر امضای طرف دوم'}
                value={party2SigLabel ?? defaultParty2SigLabel}
                onChange={(e) => onChangeParty2SigLabel(e.target.value)}
                className="w-full text-center text-[11px] font-bold text-[#0F1E3D] bg-transparent border border-dashed border-sky-300 hover:border-sky-500 focus:border-[#0F1E3D] rounded px-1.5 py-0.5 focus:outline-none"
              />
            ) : (
              <span className="text-[11px] font-bold text-[#0F1E3D]">
                {effectiveParty2SigLabel}
              </span>
            )}

            {signaturesEnabled && party2Sig ? (
              <img
                src={party2Sig}
                alt={isEn ? 'Second party signature' : 'امضای طرف دوم'}
                className="h-12 object-contain my-1"
              />
            ) : (
              <span className="text-[10px] text-slate-400 my-2">
                {isEn
                  ? 'Written Signature & Fingerprint Space'
                  : 'محل امضا و اثر انگشت (کتبی / رسمی)'}
              </span>
            )}

            <span className="text-[10px] text-slate-500">
              {partyTwoName || template.partyTwoRole}
            </span>
          </div>
        </div>

        {/* Modular Extra Witness / Guarantor Signature Frame */}
        {showExtraWitnessBlock && (
          <div className="rounded-lg border border-slate-300 p-3 min-h-[76px] flex flex-col items-center justify-between text-center bg-slate-50/70">
            {editable && onChangeExtraWitnessLabel ? (
              <input
                type="text"
                aria-label={isEn ? 'Edit witness signature label' : 'ویرایش عنوان کادر امضای شهود'}
                value={extraWitnessLabel ?? defaultExtraWitnessLabel}
                onChange={(e) => onChangeExtraWitnessLabel(e.target.value)}
                className="w-full text-center text-[11px] font-bold text-[#0F1E3D] bg-transparent border border-dashed border-sky-300 hover:border-sky-500 focus:border-[#0F1E3D] rounded px-1.5 py-0.5 focus:outline-none"
              />
            ) : (
              <span className="text-[11px] font-bold text-[#0F1E3D]">
                {extraWitnessLabel?.trim() || defaultExtraWitnessLabel}
              </span>
            )}

            <span className="text-[10px] text-slate-400 my-2">
              {isEn
                ? 'Witness / Guarantor Name, National ID, Signature & Seal Space'
                : 'نام و نام خانوادگی، کد ملی، امضا و اثر انگشت شاهد یا ضامن'}
            </span>
          </div>
        )}

        {/* Dynamic Extra Signature Boxes */}
        {extraSignatureBoxes.length > 0 && (
          <div
            className={`grid gap-3 ${
              extraSignatureBoxes.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
            }`}
          >
            {extraSignatureBoxes.map((box) => (
              <div
                key={box.id}
                className="relative rounded-lg border border-slate-300 p-3 min-h-[82px] flex flex-col items-center justify-between text-center bg-white/80"
              >
                {editable && onRemoveExtraSignatureBox && (
                  <button
                    type="button"
                    onClick={() => onRemoveExtraSignatureBox(box.id)}
                    aria-label={isEn ? 'Remove signature box' : 'حذف کادر امضا'}
                    className="no-print absolute top-1.5 end-1.5 w-5 h-5 rounded-full bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
                {editable && onChangeExtraSignatureBoxLabel ? (
                  <input
                    type="text"
                    value={box.label}
                    onChange={(e) => onChangeExtraSignatureBoxLabel(box.id, e.target.value)}
                    className="w-full text-center text-[11px] font-bold text-[#0F1E3D] bg-transparent border border-dashed border-sky-300 hover:border-sky-500 focus:border-[#0F1E3D] rounded px-4 py-0.5 focus:outline-none"
                  />
                ) : (
                  <span className="text-[11px] font-bold text-[#0F1E3D]">{box.label}</span>
                )}
                <span className="text-[10px] text-slate-400 my-2">
                  {box.sublabel ||
                    (isEn
                      ? 'Signature, Seal & Fingerprint Space'
                      : 'محل امضا، مهر و اثر انگشت')}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Ultra QR Code Verification Block */}
        {qrVerificationEnabled && (
          <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-200/70">
            <div className="text-[10px] text-slate-500 leading-relaxed">
              <p className="font-bold text-[#0F1E3D]">
                {isEn
                  ? 'Scan QR code to verify document record'
                  : 'استعلام الکترونیک اصالت سند با اسکن رمزینه'}
              </p>
              <p className="tabular-nums">
                {`https://deskoplus.ir/#verify/${trackingCode}`}
              </p>
            </div>
            <div className="p-1 rounded-lg border border-slate-200 bg-white shrink-0">
              <QrCodeSvg
                value={`https://deskoplus.ir/#verify/${trackingCode}`}
                size={52}
                alt={isEn ? 'Document verification QR code' : 'رمزینه استعلام اصالت سند'}
              />
            </div>
          </div>
        )}
      </div>

      {/* Draggable Floating Tags Badge Group */}
      {localizedTags.length > 0 && tagsPos && (
        <div
          onPointerDown={beginDrag({ kind: 'tags' })}
          style={{
            left: `${tagsPos.x}%`,
            top: `${tagsPos.y}%`,
            transform: 'translate3d(-50%, -50%, 0)',
          }}
          className={`absolute z-20 select-none rounded-xl border border-[#0F1E3D]/35 bg-white/95 px-2.5 py-1 shadow-xs flex items-center gap-1.5 text-[10px] font-bold text-[#1A3263] ${
            editable ? 'touch-none cursor-grab active:cursor-grabbing' : 'pointer-events-none'
          }`}
        >
          {editable && <Move className="w-3 h-3 opacity-60 no-print" />}
          <span>{localizedTags.map((t) => t.label).join(' · ')}</span>
          {editable && onTagsPosChange && (
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => onTagsPosChange(undefined)}
              title={isEn ? 'Snap back to header' : 'بازگشت به سربرگ'}
              className="no-print p-0.5 hover:text-[#0F1E3D] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          )}
          {editable && onRemoveTag && localizedTags.length === 1 && (
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => onRemoveTag(localizedTags[0].raw)}
              title={isEn ? 'Remove tag' : 'حذف برچسب'}
              className="no-print p-0.5 hover:text-rose-600 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      )}

      {/* Draggable Authentic Vector SVG Verification Stamp Seal */}
      {showStampBadge && (
        <div
          role={editable ? 'button' : undefined}
          tabIndex={editable ? 0 : undefined}
          aria-label={
            editable
              ? isEn
                ? 'Draggable digital verification stamp'
                : 'مهر قابل جابجایی سند (بکشید تا تراز شود)'
              : isEn
                ? 'Digital verification stamp'
                : 'مهر تایید دیجیتال سند'
          }
          onPointerDown={beginDrag({ kind: 'stamp' })}
          style={{
            left: `${stampPos.x}%`,
            top: `${stampPos.y}%`,
            transform: 'translate3d(-50%, -50%, 0) rotate(-6deg)',
          }}
          className={`absolute z-20 select-none ${
            editable ? 'touch-none cursor-grab active:cursor-grabbing' : 'pointer-events-none'
          }`}
        >
          <VerificationSealGraphic trackingCode={trackingCode} isEn={isEn} />
        </div>
      )}

      {/* Draggable Optional Legacy Custom Text Stamp */}
      {customStampText && customStampText.trim() !== '' && (
        <div
          onPointerDown={beginDrag({ kind: 'customStamp' })}
          style={{
            left: `${customStampPos.x}%`,
            top: `${customStampPos.y}%`,
            transform: 'translate3d(-50%, -50%, 0) rotate(-3deg)',
          }}
          className={`group absolute z-20 select-none ${
            editable ? 'touch-none cursor-grab active:cursor-grabbing' : 'pointer-events-none'
          }`}
        >
          <StampGraphic
            label={customStampText}
            inkColor="crimson"
            stampKind="text"
            shape="box-note"
            borderStyle="dashed-gold"
            isEn={isEn}
          />
          {editable && onClearCustomStamp && (
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onClearCustomStamp();
              }}
              aria-label={isEn ? 'Delete custom stamp' : 'حذف کادر متنی'}
              className="no-print opacity-0 group-hover:opacity-100 transition-opacity absolute -top-2 -end-2 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center shadow cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Diverse Graphic Stamps & Editable Multi-Line Text Boxes */}
      {stampLayers.map((layer) => {
        const displayLabel = isEn && layer.labelEn ? layer.labelEn : layer.label;
        const rotation = layer.rotation ?? (layer.stampKind === 'text' ? 0 : -5);
        const scale = layer.scale ?? 1;
        const isTextBox =
          layer.stampKind === 'text' || (layer.shape && layer.shape.startsWith('box-'));
        const isSelected =
          editable && selectedOverlay?.kind === 'stampLayer' && selectedOverlay.id === layer.id;
        const isEditingThis = editable && editingStampId === layer.id;

        const cycleBoxBorderStyle = (current?: StampBoxBorderStyle): StampBoxBorderStyle => {
          if (current === 'solid-navy') return 'dashed-gold';
          if (current === 'dashed-gold') return 'double-formal';
          return 'solid-navy';
        };

        return (
          <div
            key={layer.id}
            onClick={(e) => e.stopPropagation()}
            onDoubleClick={(e) => {
              if (!editable || !isTextBox) return;
              e.stopPropagation();
              setSelectedOverlay({ kind: 'stampLayer', id: layer.id });
              setEditingStampId(layer.id);
            }}
            onPointerDown={isEditingThis ? undefined : beginDrag({ kind: 'stampLayer', id: layer.id })}
            style={{
              left: `${layer.x}%`,
              top: `${layer.y}%`,
              transform: `translate3d(-50%, -50%, 0) rotate(${rotation}deg) scale(${scale})`,
            }}
            className={`group absolute z-20 select-none ${
              editable
                ? isEditingThis
                  ? 'z-30'
                  : 'touch-none cursor-grab active:cursor-grabbing'
                : 'pointer-events-none'
            } ${
              isSelected
                ? 'ring-2 ring-dashed ring-[#0F1E3D]/70 rounded-xl p-1'
                : ''
            }`}
          >
            {isEditingThis && onStampLayersChange ? (
              <div
                onClick={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                className="no-print w-56 rounded-xl border-2 border-[#0F1E3D] bg-white p-2 shadow-xl space-y-1.5"
              >
                <textarea
                  rows={3}
                  autoFocus
                  value={displayLabel}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    onStampLayersChange(
                      stampLayers.map((s) =>
                        s.id === layer.id
                          ? isEn
                            ? { ...s, labelEn: nextVal }
                            : { ...s, label: nextVal }
                          : s
                      )
                    );
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-[11px] font-bold text-slate-900 focus:outline-none focus:border-[#0F1E3D]"
                />
                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => setEditingStampId(null)}
                    className="px-2.5 py-1 rounded-lg bg-[#0F1E3D] text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3 h-3" />
                    <span>{isEn ? 'Done' : 'ثبت متن'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <StampGraphic
                label={displayLabel}
                inkColor={layer.inkColor}
                customHex={layer.customHex}
                shape={layer.shape}
                stampKind={layer.stampKind}
                borderStyle={layer.borderStyle}
                stickerKey={layer.stickerKey}
                isEn={isEn}
              />
            )}

            {editable && onStampLayersChange && !isEditingThis && (
              <>
                {/* Free 360° Pointer-Drag Rotate Handle */}
                {isSelected && (
                  <button
                    type="button"
                    onPointerDown={beginFreeRotate('stampLayer', layer.id)}
                    title={isEn ? 'Drag to rotate 360°' : 'بکشید و ۳۶۰ درجه بچرخانید'}
                    aria-label={isEn ? 'Rotate stamp freely' : 'چرخش آزاد مهر'}
                    className="no-print absolute -top-8 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-[#0F1E3D] text-white shadow-md border-2 border-white flex items-center justify-center cursor-grab active:cursor-grabbing"
                  >
                    <RotateCw className="w-3 h-3" />
                  </button>
                )}

                {/* Safe-Margin Selection Controls Toolbar */}
                <div
                  className={`no-print ${
                    isSelected ? 'opacity-100 pointer-events-auto' : 'opacity-0 group-hover:opacity-100'
                  } transition-opacity absolute -bottom-8 left-1/2 -translate-x-1/2 bg-[#0F1E3D] text-white rounded-xl px-1.5 py-0.5 flex items-center gap-1 shadow-lg whitespace-nowrap`}
                >
                  {isTextBox && (
                    <>
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingStampId(layer.id);
                        }}
                        title={isEn ? 'Edit text inside box' : 'ویرایش متن داخل کادر'}
                        aria-label={isEn ? 'Edit text' : 'ویرایش متن'}
                        className="p-1 text-sky-300 hover:text-white cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          onStampLayersChange(
                            stampLayers.map((s) =>
                              s.id === layer.id
                                ? { ...s, borderStyle: cycleBoxBorderStyle(s.borderStyle) }
                                : s
                            )
                          );
                        }}
                        title={isEn ? 'Switch box frame style' : 'تغییر نوع حاشیه کادر'}
                        aria-label={isEn ? 'Switch box frame' : 'تغییر نوع کادر'}
                        className="p-1 text-amber-300 hover:text-white cursor-pointer"
                      >
                        <Frame className="w-3 h-3" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onStampLayersChange(
                        stampLayers.map((s) =>
                          s.id === layer.id ? { ...s, rotation: (s.rotation ?? rotation) - 15 } : s
                        )
                      );
                    }}
                    aria-label={isEn ? 'Rotate left 15 degrees' : 'چرخش ۱۵ درجه چپ'}
                    className="p-1 hover:text-sky-300 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onStampLayersChange(
                        stampLayers.map((s) =>
                          s.id === layer.id ? { ...s, rotation: (s.rotation ?? rotation) + 15 } : s
                        )
                      );
                    }}
                    aria-label={isEn ? 'Rotate right 15 degrees' : 'چرخش ۱۵ درجه راست'}
                    className="p-1 hover:text-sky-300 cursor-pointer"
                  >
                    <RotateCw className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onStampLayersChange(
                        stampLayers.map((s) =>
                          s.id === layer.id
                            ? { ...s, scale: Math.max(0.65, Number(((s.scale ?? 1) - 0.1).toFixed(2))) }
                            : s
                        )
                      );
                    }}
                    aria-label={isEn ? 'Shrink stamp' : 'کوچک کردن مهر'}
                    className="p-1 hover:text-sky-300 cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onStampLayersChange(
                        stampLayers.map((s) =>
                          s.id === layer.id
                            ? { ...s, scale: Math.min(1.5, Number(((s.scale ?? 1) + 0.1).toFixed(2))) }
                            : s
                        )
                      );
                    }}
                    aria-label={isEn ? 'Enlarge stamp' : 'بزرگ کردن مهر'}
                    className="p-1 hover:text-sky-300 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedOverlay(null);
                      onStampLayersChange(stampLayers.filter((s) => s.id !== layer.id));
                    }}
                    aria-label={isEn ? 'Remove stamp' : 'حذف مهر'}
                    className="p-1 text-rose-300 hover:text-rose-200 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </>
            )}
          </div>
        );
      })}

      {/* Ultra Custom Gallery Image / Seal Layers (Draggable + Rotatable + Resizable) */}
      {imageStamps.map((imgLayer) => {
        const rotation = imgLayer.rotation ?? 0;
        const isSelected =
          editable && selectedOverlay?.kind === 'imageStamp' && selectedOverlay.id === imgLayer.id;

        return (
          <div
            key={imgLayer.id}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={beginDrag({ kind: 'imageStamp', id: imgLayer.id })}
            style={{
              left: `${imgLayer.x}%`,
              top: `${imgLayer.y}%`,
              width: `${imgLayer.widthPx}px`,
              transform: `translate3d(-50%, -50%, 0) rotate(${rotation}deg)`,
            }}
            className={`group absolute z-20 select-none rounded-lg ${
              editable
                ? `touch-none cursor-grab active:cursor-grabbing border border-dashed p-1 ${
                    isSelected
                      ? 'border-[#0F1E3D] ring-2 ring-[#0F1E3D]/30'
                      : 'border-transparent hover:border-[#0F1E3D]/60'
                  }`
                : 'pointer-events-none'
            }`}
          >
            <img
              src={imgLayer.dataUrl}
              alt={imgLayer.label}
              draggable={false}
              className="w-full h-auto object-contain drop-shadow-xs pointer-events-none"
            />
            {editable && onImageStampsChange && (
              <>
                {isSelected && (
                  <button
                    type="button"
                    onPointerDown={beginFreeRotate('imageStamp', imgLayer.id)}
                    title={isEn ? 'Drag to rotate 360°' : 'بکشید و ۳۶۰ درجه بچرخانید'}
                    aria-label={isEn ? 'Rotate gallery seal freely' : 'چرخش آزاد مهر تصویری'}
                    className="no-print absolute -top-8 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-[#0F1E3D] text-white shadow-md border-2 border-white flex items-center justify-center cursor-grab active:cursor-grabbing"
                  >
                    <RotateCw className="w-3 h-3" />
                  </button>
                )}

                <div
                  className={`no-print ${
                    isSelected ? 'opacity-100 pointer-events-auto' : 'opacity-0 group-hover:opacity-100'
                  } transition-opacity absolute -bottom-8 left-1/2 -translate-x-1/2 bg-[#0F1E3D] text-white rounded-xl px-1.5 py-0.5 flex items-center gap-1 shadow-lg whitespace-nowrap`}
                >
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onImageStampsChange(
                        imageStamps.map((item) =>
                          item.id === imgLayer.id
                            ? { ...item, rotation: (item.rotation ?? 0) - 15 }
                            : item
                        )
                      );
                    }}
                    aria-label={isEn ? 'Rotate left' : 'چرخش چپ'}
                    className="p-1 hover:text-sky-300 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onImageStampsChange(
                        imageStamps.map((item) =>
                          item.id === imgLayer.id
                            ? { ...item, rotation: (item.rotation ?? 0) + 15 }
                            : item
                        )
                      );
                    }}
                    aria-label={isEn ? 'Rotate right' : 'چرخش راست'}
                    className="p-1 hover:text-sky-300 cursor-pointer"
                  >
                    <RotateCw className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onImageStampsChange(
                        imageStamps.map((item) =>
                          item.id === imgLayer.id
                            ? { ...item, widthPx: Math.max(55, item.widthPx - 16) }
                            : item
                        )
                      );
                    }}
                    aria-label={isEn ? 'Shrink image stamp' : 'کوچک کردن مهر تصویری'}
                    className="p-1 hover:text-sky-300 cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onImageStampsChange(
                        imageStamps.map((item) =>
                          item.id === imgLayer.id
                            ? { ...item, widthPx: Math.min(240, item.widthPx + 16) }
                            : item
                        )
                      );
                    }}
                    aria-label={isEn ? 'Enlarge image stamp' : 'بزرگ کردن مهر تصویری'}
                    className="p-1 hover:text-sky-300 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedOverlay(null);
                      onImageStampsChange(imageStamps.filter((item) => item.id !== imgLayer.id));
                    }}
                    aria-label={isEn ? 'Delete image stamp' : 'حذف مهر تصویری'}
                    className="p-1 text-rose-300 hover:text-rose-200 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </>
            )}
          </div>
        );
      })}

      {/* Draggable & Resizable Line Divider Layers */}
      {lineLayers.map((line) => {
        const rotation = line.rotation ?? 0;
        const isSelected =
          editable && selectedOverlay?.kind === 'lineLayer' && selectedOverlay.id === line.id;
        return (
          <div
            key={line.id}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={beginDrag({ kind: 'lineLayer', id: line.id })}
            style={{
              left: `${line.x}%`,
              top: `${line.y}%`,
              width: `${line.widthPct}%`,
              transform: `translate3d(-50%, -50%, 0) rotate(${rotation}deg)`,
            }}
            className={`group absolute z-20 select-none py-2 ${
              editable
                ? `touch-none cursor-grab active:cursor-grabbing rounded ${
                    isSelected
                      ? 'ring-2 ring-dashed ring-[#0F1E3D]/60 px-1'
                      : 'hover:ring-1 hover:ring-dashed hover:ring-[#0F1E3D]/40'
                  }`
                : 'pointer-events-none'
            }`}
          >
            <LineLayerGraphic layer={line} />

            {editable && onLineLayersChange && (
              <>
                {isSelected && (
                  <button
                    type="button"
                    onPointerDown={beginFreeRotate('lineLayer', line.id)}
                    title={isEn ? 'Drag to rotate 360°' : 'بکشید و بچرخانید'}
                    aria-label={isEn ? 'Rotate line freely' : 'چرخش خط'}
                    className="no-print absolute -top-7 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-[#0F1E3D] text-white shadow-md border-2 border-white flex items-center justify-center cursor-grab active:cursor-grabbing"
                  >
                    <RotateCw className="w-3 h-3" />
                  </button>
                )}

                <div
                  className={`no-print ${
                    isSelected ? 'opacity-100 pointer-events-auto' : 'opacity-0 group-hover:opacity-100'
                  } transition-opacity absolute -bottom-7 left-1/2 -translate-x-1/2 bg-[#0F1E3D] text-white rounded-xl px-1.5 py-0.5 flex items-center gap-1 shadow-lg whitespace-nowrap`}
                >
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onLineLayersChange(
                        lineLayers.map((item) =>
                          item.id === line.id
                            ? { ...item, style: item.style === 'solid' ? 'dashed' : 'solid' }
                            : item
                        )
                      );
                    }}
                    title={isEn ? 'Toggle solid/dashed' : 'تغییر صاف/خط‌چین'}
                    className="px-1.5 py-0.5 text-[10px] font-bold hover:text-sky-300 cursor-pointer"
                  >
                    {line.style === 'solid' ? (isEn ? 'Dash' : 'خط‌چین') : isEn ? 'Solid' : 'صاف'}
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onLineLayersChange(
                        lineLayers.map((item) =>
                          item.id === line.id
                            ? { ...item, widthPct: Math.max(15, item.widthPct - 10) }
                            : item
                        )
                      );
                    }}
                    aria-label={isEn ? 'Shorten line' : 'کوتاه کردن خط'}
                    className="p-1 hover:text-sky-300 cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onLineLayersChange(
                        lineLayers.map((item) =>
                          item.id === line.id
                            ? { ...item, widthPct: Math.min(92, item.widthPct + 10) }
                            : item
                        )
                      );
                    }}
                    aria-label={isEn ? 'Lengthen line' : 'بلند کردن خط'}
                    className="p-1 hover:text-sky-300 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedOverlay(null);
                      onLineLayersChange(lineLayers.filter((item) => item.id !== line.id));
                    }}
                    aria-label={isEn ? 'Delete line' : 'حذف خط'}
                    className="p-1 text-rose-300 hover:text-rose-200 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const DocumentSheet = memo(DocumentSheetComponent);
DocumentSheet.displayName = 'DocumentSheet';
