import React, { useRef, useState } from 'react';
import { Check, Move, Trash2 } from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { DESKOPLUS_LOGO_URL } from '../data/defaultData';
import { localizeTag } from '../data/translations';
import {
  ContractTemplate,
  CustomPaperDimensions,
  PaperOrientation,
  PaperSize,
} from '../types/sanadino';
import { formatPaperSizeLabel } from '../utils/paperSizes';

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
  clauses: string[];
  rawClauses?: string[];
  onChangeRawClause?: (index: number, value: string) => void;
  onDeleteClause?: (index: number) => void;
  party1Sig?: string;
  party2Sig?: string;
  paperSize: PaperSize;
  orientation: PaperOrientation;
  customPaper?: CustomPaperDimensions;
  editable?: boolean;
  unlocked?: boolean;
  grayscale?: boolean;
  showStampBadge: boolean;
  stampPos: { x: number; y: number };
  onStampPosChange?: (pos: { x: number; y: number }) => void;
  dataTestId?: string;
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
  clauses,
  rawClauses,
  onChangeRawClause,
  onDeleteClause,
  party1Sig,
  party2Sig,
  paperSize,
  orientation,
  customPaper,
  editable = false,
  unlocked = true,
  grayscale = false,
  showStampBadge,
  stampPos,
  onStampPosChange,
  dataTestId,
}) => {
  const { lang } = useSanadino();
  const isEn = lang === 'en';
  const internalRef = useRef<HTMLDivElement | null>(null);
  const activeRef = sheetRef ?? internalRef;

  const [isDraggingStamp, setIsDraggingStamp] = useState(false);
  const [snapGuideX, setSnapGuideX] = useState<number | null>(null);
  const [snapGuideY, setSnapGuideY] = useState<number | null>(null);
  const lastHapticSnapRef = useRef<string>('');

  const displayBrand = isEn && siteTitle === 'دسکو پلاس' ? 'DeskoPlus' : siteTitle;
  const effectiveLogo = logoUrl || DESKOPLUS_LOGO_URL;
  const localizedTags = tags.map((t) => localizeTag(t, lang));

  const handleStampPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!editable || !onStampPosChange) return;
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic pointer capture errors
    }
    setIsDraggingStamp(true);
  };

  const handleSheetPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!editable || !isDraggingStamp || !activeRef.current || !onStampPosChange) return;
    const rect = activeRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    let xPct = ((e.clientX - rect.left) / rect.width) * 100;
    let yPct = ((e.clientY - rect.top) / rect.height) * 100;

    xPct = Math.max(12, Math.min(88, xPct));
    yPct = Math.max(10, Math.min(92, yPct));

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
    onStampPosChange({ x: xPct, y: yPct });
  };

  const handleSheetPointerUp = () => {
    if (isDraggingStamp) {
      setIsDraggingStamp(false);
      setSnapGuideX(null);
      setSnapGuideY(null);
    }
  };

  return (
    <div
      id={id}
      ref={activeRef}
      dir={isEn ? 'ltr' : 'rtl'}
      data-testid={dataTestId}
      onPointerMove={handleSheetPointerMove}
      onPointerUp={handleSheetPointerUp}
      onPointerLeave={handleSheetPointerUp}
      style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
      className={`relative overflow-hidden w-full flex-1 rounded-md shadow-xl border border-slate-300 p-7 sm:p-9 ${
        isEn ? 'text-left' : 'text-right'
      } flex flex-col justify-between ${grayscale ? 'print-grayscale grayscale' : ''}`}
    >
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

      <div>
        {/* Sheet Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b-2 border-[#0F1E3D]">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {effectiveLogo && (
              <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 p-1 shrink-0 shadow-xs flex items-center justify-center">
                <img
                  src={effectiveLogo}
                  alt={isEn ? 'DeskoPlus / Business Logo' : 'لوگوی سند دسکو پلاس'}
                  className="w-full h-full object-contain rounded-lg"
                />
              </div>
            )}
            <div className="min-w-0 flex-1">
              {editable && onChangeTitle ? (
                <input
                  type="text"
                  aria-label={isEn ? 'Edit document title directly' : 'ویرایش مستقیم عنوان سند'}
                  value={documentTitle}
                  onChange={(e) => onChangeTitle(e.target.value)}
                  className="font-extrabold text-base sm:text-lg text-[#0F1E3D] bg-transparent border-b border-transparent hover:border-slate-300 focus:border-[#0F1E3D] focus:outline-none w-full"
                />
              ) : (
                <h4 className="font-extrabold text-base sm:text-lg text-[#0F1E3D]">
                  {documentTitle}
                </h4>
              )}
              <p className="text-[11px] text-slate-500 mt-0.5">
                {formatPaperSizeLabel(paperSize, orientation, customPaper, lang)} ·{' '}
                {isEn ? `Prepared via ${displayBrand}` : `سند تنظیم‌شده در ${displayBrand}`}
              </p>
            </div>
          </div>

          <div
            className={`${isEn ? 'text-right' : 'text-left'} text-[11px] text-slate-600 tabular-nums shrink-0`}
          >
            <p className="font-bold text-[#0F1E3D]">{trackingCode}</p>
            <p>{dateLabel}</p>
            {localizedTags.length > 0 && (
              <p className="text-[10px] font-semibold text-[#1A3263] mt-0.5">
                {localizedTags.join(' · ')}
              </p>
            )}
          </div>
        </div>

        {/* Parties Box */}
        <div className="grid grid-cols-2 gap-3 my-4 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
          <div>
            <span className="font-bold text-[#0F1E3D]">{template.partyOneRole}: </span>
            <span>{partyOneName || '........'}</span>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {isEn ? 'ID / Reg. No.:' : 'شناسه/کد ملی:'} {partyOneId || '........'}
            </div>
          </div>
          <div>
            <span className="font-bold text-[#0F1E3D]">{template.partyTwoRole}: </span>
            <span>{partyTwoName || '........'}</span>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {isEn ? 'ID / Reg. No.:' : 'شناسه/کد ملی:'} {partyTwoId || '........'}
            </div>
          </div>
        </div>

        {/* Clauses */}
        <div className="space-y-2.5 text-xs leading-7 text-slate-800">
          {clauses.map((clauseText, idx) => (
            <div
              key={idx}
              className={
                editable
                  ? 'group relative rounded-lg p-1.5 -mx-1.5 hover:bg-slate-50 transition-colors'
                  : ''
              }
            >
              <p className={`text-justify ${editable ? 'pe-6' : ''}`}>{clauseText}</p>
              {editable && onDeleteClause && (
                <button
                  type="button"
                  onClick={() => onDeleteClause(idx)}
                  aria-label={isEn ? `Delete clause ${idx + 1}` : `حذف بند ${idx + 1}`}
                  className="no-print opacity-0 group-hover:opacity-100 absolute end-1 top-1.5 p-1 rounded-md text-slate-400 hover:text-rose-600 transition-opacity cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              {editable && rawClauses && onChangeRawClause && (
                <details className="no-print mt-1">
                  <summary className="text-[10px] text-slate-400 hover:text-[#0F1E3D] cursor-pointer list-none">
                    {isEn ? 'Edit clause text directly' : 'ویرایش مستقیم متن این بند'}
                  </summary>
                  <textarea
                    rows={2}
                    value={rawClauses[idx] ?? ''}
                    onChange={(e) => onChangeRawClause(idx, e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-[11px] text-slate-800 focus:outline-none focus:border-[#0F1E3D]"
                  />
                </details>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Signature & Fingerprint Frames */}
      <div className="mt-8 pt-4 border-t border-slate-200 grid grid-cols-2 gap-4">
        <div className="rounded-lg border border-slate-300 p-3 min-h-[94px] flex flex-col items-center justify-between text-center">
          <span className="text-[11px] font-bold text-[#0F1E3D]">
            {isEn
              ? `Signature & Seal (${template.partyOneRole})`
              : `امضا و اثر انگشت ${template.partyOneRole}`}
          </span>
          {party1Sig ? (
            <img
              src={party1Sig}
              alt={isEn ? 'First party signature' : 'امضای طرف اول'}
              className="h-12 object-contain my-1"
            />
          ) : (
            <span className="text-[10px] text-slate-400">
              {isEn ? 'Signature / Official Seal' : 'محل امضا / اثر انگشت'}
            </span>
          )}
          <span className="text-[10px] text-slate-500">
            {partyOneName || template.partyOneRole}
          </span>
        </div>

        <div className="rounded-lg border border-slate-300 p-3 min-h-[94px] flex flex-col items-center justify-between text-center">
          <span className="text-[11px] font-bold text-[#0F1E3D]">
            {isEn
              ? `Signature & Seal (${template.partyTwoRole})`
              : `امضا و اثر انگشت ${template.partyTwoRole}`}
          </span>
          {party2Sig ? (
            <img
              src={party2Sig}
              alt={isEn ? 'Second party signature' : 'امضای طرف دوم'}
              className="h-12 object-contain my-1"
            />
          ) : (
            <span className="text-[10px] text-slate-400">
              {isEn ? 'Signature / Official Seal' : 'محل امضا / اثر انگشت'}
            </span>
          )}
          <span className="text-[10px] text-slate-500">
            {partyTwoName || template.partyTwoRole}
          </span>
        </div>
      </div>

      {/* Draggable / Positioned Official Stamp Seal */}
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
          onPointerDown={handleStampPointerDown}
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
    </div>
  );
};
