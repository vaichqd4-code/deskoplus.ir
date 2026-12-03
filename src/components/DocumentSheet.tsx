import React, { useRef, useState } from 'react';
import {
  Check,
  Minus,
  Move,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Stamp,
  Trash2,
  X,
} from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { DESKOPLUS_LOGO_URL } from '../data/defaultData';
import { localizeTag } from '../data/translations';
import {
  ContractTemplate,
  CustomPaperDimensions,
  ImageStampLayer,
  LetterheadStyle,
  PaperOrientation,
  PaperSize,
  SheetPos,
  StampInkColor,
  StampLayer,
} from '../types/sanadino';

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
  dataTestId?: string;
}

type DragTarget =
  | { kind: 'stamp' }
  | { kind: 'tags' }
  | { kind: 'customStamp' }
  | { kind: 'stampLayer'; id: string }
  | { kind: 'imageStamp'; id: string }
  | null;

function getStampInkClasses(color: StampInkColor): string {
  switch (color) {
    case 'crimson':
      return 'border-rose-700/80 text-rose-800 bg-white/92';
    case 'emerald':
      return 'border-emerald-700/80 text-emerald-800 bg-white/92';
    case 'gold':
      return 'border-amber-600/85 text-amber-800 bg-amber-50/95';
    case 'navy':
    default:
      return 'border-[#0F1E3D]/80 text-[#0F1E3D] bg-white/92';
  }
}

function getStampShapeClasses(shape?: StampLayer['shape']): string {
  switch (shape) {
    case 'oval':
      return 'rounded-full border-2 px-3.5 py-1.5';
    case 'double':
      return 'rounded-xl border-2 border-double ring-1 ring-inset ring-current/30 px-3 py-1.5';
    case 'ribbon':
      return 'rounded-md border border-dashed px-3 py-1';
    case 'rect':
    default:
      return 'rounded-lg border-2 px-3 py-1';
  }
}

export const DocumentSheet: React.FC<DocumentSheetProps> = ({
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
  dataTestId,
}) => {
  const { lang } = useSanadino();
  const isEn = lang === 'en';
  const internalRef = useRef<HTMLDivElement | null>(null);
  const activeRef = sheetRef ?? internalRef;

  const [dragTarget, setDragTarget] = useState<DragTarget>(null);
  const [snapGuideX, setSnapGuideX] = useState<number | null>(null);
  const [snapGuideY, setSnapGuideY] = useState<number | null>(null);
  const [editingClauseIdx, setEditingClauseIdx] = useState<number | null>(null);
  const lastHapticSnapRef = useRef<string>('');

  const displayBrand = isEn && siteTitle === 'دسکو پلاس' ? 'DeskoPlus' : siteTitle;
  const effectiveLogo = logoUrl || DESKOPLUS_LOGO_URL;
  const localizedTags = tags.map((t) => ({ raw: t, label: localizeTag(t, lang) }));

  const defaultParty1SigLabel = isEn
    ? `Signature & Fingerprint (${template.partyOneRole}): ${partyOneName || template.partyOneRole}`
    : `محل امضا و اثر انگشت ${template.partyOneRole}: ${partyOneName || template.partyOneRole}`;

  const defaultParty2SigLabel = isEn
    ? `Signature & Fingerprint (${template.partyTwoRole}): ${partyTwoName || template.partyTwoRole}`
    : `محل امضا و اثر انگشت ${template.partyTwoRole}: ${partyTwoName || template.partyTwoRole}`;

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
    setDragTarget(target);
  };

  const handleSheetPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!editable || !dragTarget || !activeRef.current) return;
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
    }
  };

  const handleSheetPointerUp = () => {
    if (dragTarget) {
      setDragTarget(null);
      setSnapGuideX(null);
      setSnapGuideY(null);
    }
  };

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
      {/* Classic Double Notary Inner Frame */}
      {isClassic && (
        <div className="pointer-events-none absolute inset-2.5 border-2 border-double border-[#0F1E3D]/35 rounded-sm z-0" />
      )}

      {/* Live Alignment Snap Guides */}
      {editable && snapGuideX !== null && (
        <div
          data-testid="alignment-guide-x"
          style={{ left: `${snapGuideX}%` }}
          className="pointer-events-none absolute top-0 bottom-0 w-px border-l-2 border-dashed border-[#1D4ED8] z-30"
        />
      )}
      {editable && snapGuideY !== null && (
        <div
          data-testid="alignment-guide-y"
          style={{ top: `${snapGuideY}%` }}
          className="pointer-events-none absolute left-0 right-0 h-px border-t-2 border-dashed border-[#1D4ED8] z-30"
        />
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
        {/* Letterhead Header Styled by Selected Style */}
        <div
          className={
            isModern
              ? '-mx-6 -mt-6 sm:-mx-8 sm:-mt-8 mb-5 px-6 sm:px-8 py-5 bg-[#0F1E3D] text-white flex items-start justify-between gap-4'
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
                  alt={isEn ? 'DeskoPlus / Business Logo' : 'لوگوی سند دسکو پلاس'}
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
                {isBilingual
                  ? `${displayBrand} Smart Studio · سامانه هوشمند دسکو پلاس`
                  : isEn
                    ? `Prepared via ${displayBrand}`
                    : `سند رسمی تنظیم‌شده در ${displayBrand}`}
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

        {/* Parties Box (Direct Inline Editable when editable + onChangeFieldValue) */}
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

        {/* Clauses with Unmistakable Click-to-Edit & Delete Controls */}
        <div className="space-y-2.5 text-xs leading-7 text-slate-800">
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

      {/* Bottom Area: Optional Party Mobile Verification + ALWAYS-VISIBLE Signature & Fingerprint Frames */}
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
      </div>

      {/* Draggable Floating Tags Badge Group */}
      {localizedTags.length > 0 && tagsPos && (
        <div
          onPointerDown={beginDrag({ kind: 'tags' })}
          style={{
            left: `${tagsPos.x}%`,
            top: `${tagsPos.y}%`,
            transform: 'translate(-50%, -50%)',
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

      {/* Draggable Official Digital Stamp Seal */}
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
            transform: 'translate(-50%, -50%)',
          }}
          className={`absolute z-20 select-none rounded-xl border border-[#0F1E3D]/70 bg-white/95 px-2.5 py-1 shadow-xs flex items-center gap-1.5 text-[10px] font-bold text-[#0F1E3D] ${
            editable ? 'touch-none cursor-grab active:cursor-grabbing' : 'pointer-events-none'
          }`}
        >
          {editable && <Move className="w-3 h-3 opacity-60 no-print" />}
          <Check className="w-3.5 h-3.5" />
          <span>{isEn ? `Verified · ${trackingCode}` : `تاییدشده · ${trackingCode}`}</span>
        </div>
      )}

      {/* Draggable Optional Legacy Custom Stamp Label */}
      {customStampText && customStampText.trim() !== '' && (
        <div
          onPointerDown={beginDrag({ kind: 'customStamp' })}
          style={{
            left: `${customStampPos.x}%`,
            top: `${customStampPos.y}%`,
            transform: 'translate(-50%, -50%) rotate(-4deg)',
          }}
          className={`absolute z-20 select-none rounded-xl border-2 border-dashed border-rose-700/70 bg-white/90 px-3 py-1.5 shadow-xs flex items-center gap-1.5 text-[11px] font-extrabold text-rose-800 ${
            editable ? 'touch-none cursor-grab active:cursor-grabbing' : 'pointer-events-none'
          }`}
        >
          {editable && <Move className="w-3 h-3 opacity-60 no-print" />}
          <Stamp className="w-3.5 h-3.5 shrink-0" />
          <span>{customStampText}</span>
          {editable && onClearCustomStamp && (
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onClearCustomStamp}
              aria-label={isEn ? 'Delete custom stamp' : 'حذف مهر متنی'}
              className="no-print p-0.5 hover:text-rose-950 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      )}

      {/* 30+ Tiered Draggable Preset & Custom Stamps Overlay */}
      {stampLayers.map((layer) => {
        const displayLabel = isEn && layer.labelEn ? layer.labelEn : layer.label;
        return (
          <div
            key={layer.id}
            onPointerDown={beginDrag({ kind: 'stampLayer', id: layer.id })}
            style={{
              left: `${layer.x}%`,
              top: `${layer.y}%`,
              transform: 'translate(-50%, -50%) rotate(-3deg)',
            }}
            className={`absolute z-20 select-none shadow-xs flex items-center gap-1.5 text-[11px] font-extrabold ${getStampInkClasses(
              layer.inkColor
            )} ${getStampShapeClasses(layer.shape)} ${
              editable ? 'touch-none cursor-grab active:cursor-grabbing' : 'pointer-events-none'
            }`}
          >
            {editable && <Move className="w-3 h-3 opacity-60 no-print shrink-0" />}
            <Stamp className="w-3.5 h-3.5 shrink-0" />
            <span className="whitespace-nowrap">{displayLabel}</span>
            {editable && onStampLayersChange && (
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => onStampLayersChange(stampLayers.filter((s) => s.id !== layer.id))}
                aria-label={isEn ? 'Remove stamp' : 'حذف مهر'}
                className="no-print p-0.5 hover:opacity-75 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        );
      })}

      {/* Ultra Custom Gallery Image / Seal Layers (Draggable + Resizable) */}
      {imageStamps.map((imgLayer) => (
        <div
          key={imgLayer.id}
          onPointerDown={beginDrag({ kind: 'imageStamp', id: imgLayer.id })}
          style={{
            left: `${imgLayer.x}%`,
            top: `${imgLayer.y}%`,
            width: `${imgLayer.widthPx}px`,
            transform: 'translate(-50%, -50%)',
          }}
          className={`group absolute z-20 select-none rounded-lg ${
            editable
              ? 'touch-none cursor-grab active:cursor-grabbing border border-dashed border-transparent hover:border-[#0F1E3D]/60 p-1'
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
            <div className="no-print opacity-0 group-hover:opacity-100 transition-opacity absolute -top-7 left-1/2 -translate-x-1/2 bg-[#0F1E3D] text-white rounded-lg px-1.5 py-0.5 flex items-center gap-1 shadow-md whitespace-nowrap">
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() =>
                  onImageStampsChange(
                    imageStamps.map((item) =>
                      item.id === imgLayer.id
                        ? { ...item, widthPx: Math.max(55, item.widthPx - 16) }
                        : item
                    )
                  )
                }
                aria-label={isEn ? 'Shrink image stamp' : 'کوچک کردن مهر تصویری'}
                className="p-0.5 hover:text-sky-300 cursor-pointer"
              >
                <Minus className="w-3 h-3" />
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() =>
                  onImageStampsChange(
                    imageStamps.map((item) =>
                      item.id === imgLayer.id
                        ? { ...item, widthPx: Math.min(240, item.widthPx + 16) }
                        : item
                    )
                  )
                }
                aria-label={isEn ? 'Enlarge image stamp' : 'بزرگ کردن مهر تصویری'}
                className="p-0.5 hover:text-sky-300 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() =>
                  onImageStampsChange(imageStamps.filter((item) => item.id !== imgLayer.id))
                }
                aria-label={isEn ? 'Delete image stamp' : 'حذف مهر تصویری'}
                className="p-0.5 text-rose-300 hover:text-rose-200 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
