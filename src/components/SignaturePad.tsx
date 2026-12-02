import React, { useEffect, useRef, useState } from 'react';
import { Check, Eraser, PenTool } from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';

interface SignaturePadProps {
  partyOneRole: string;
  partyTwoRole: string;
  onApplySignature: (party: 'party1' | 'party2', dataUrl: string) => void;
  party1Sig?: string;
  party2Sig?: string;
  onClearSavedSignature: (party: 'party1' | 'party2') => void;
}

export const SignaturePad: React.FC<SignaturePadProps> = ({
  partyOneRole,
  partyTwoRole,
  onApplySignature,
  party1Sig,
  party2Sig,
  onClearSavedSignature,
}) => {
  const { lang } = useSanadino();
  const isEn = lang === 'en';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const [inkColor, setInkColor] = useState<'#0F1E3D' | '#0F172A'>('#0F1E3D');
  const [activeTarget, setActiveTarget] = useState<'party1' | 'party2'>('party1');
  const [hasStroke, setHasStroke] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.6;
  }, []);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic pointer capture failure
    }
    const { x, y } = getPoint(e);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    isDrawingRef.current = true;
    setHasStroke(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
  };

  const applyToDocument = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasStroke) return;
    const dataUrl = canvas.toDataURL('image/png');
    onApplySignature(activeTarget, dataUrl);
    clearCanvas();
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0E1525] p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-[#0F1E3D] dark:text-slate-100 flex items-center gap-1.5">
          <PenTool className="w-3.5 h-3.5" />
          <span>{isEn ? 'Touch & Stylus Signature Pad' : 'پد امضای لمسی و قلم نوری'}</span>
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setInkColor('#0F1E3D')}
            aria-label={isEn ? 'Navy Ink' : 'جوهر آبی سرمه‌ای'}
            className={`w-6 h-6 rounded-lg bg-[#0F1E3D] border-2 cursor-pointer ${
              inkColor === '#0F1E3D' ? 'border-blue-400 scale-105' : 'border-transparent opacity-70'
            }`}
          />
          <button
            type="button"
            onClick={() => setInkColor('#0F172A')}
            aria-label={isEn ? 'Black Ink' : 'جوهر مشکی'}
            className={`w-6 h-6 rounded-lg bg-[#0F172A] border-2 cursor-pointer ${
              inkColor === '#0F172A' ? 'border-slate-400 scale-105' : 'border-transparent opacity-70'
            }`}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700">
        <button
          type="button"
          onClick={() => setActiveTarget('party1')}
          className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors truncate cursor-pointer ${
            activeTarget === 'party1'
              ? 'bg-[#0F1E3D] text-white'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          {isEn ? `Sign: ${partyOneRole}` : `امضای ${partyOneRole}`}
        </button>
        <button
          type="button"
          onClick={() => setActiveTarget('party2')}
          className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors truncate cursor-pointer ${
            activeTarget === 'party2'
              ? 'bg-[#0F1E3D] text-white'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          {isEn ? `Sign: ${partyTwoRole}` : `امضای ${partyTwoRole}`}
        </button>
      </div>

      <div className="relative rounded-xl border border-dashed border-slate-300 dark:border-slate-600 bg-white overflow-hidden">
        <canvas
          ref={canvasRef}
          width={360}
          height={130}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          data-testid="signature-canvas"
          className="w-full h-28 touch-none cursor-crosshair block"
        />
        {!hasStroke && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-slate-400 px-3 text-center">
            {isEn
              ? 'Sign inside this box with finger or mouse'
              : 'با انگشت یا ماوس در این کادر امضا بکشید'}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={clearCanvas}
          className="px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
        >
          <Eraser className="w-3.5 h-3.5" />
          <span>{isEn ? 'Clear' : 'پاک کردن'}</span>
        </button>

        <button
          type="button"
          disabled={!hasStroke}
          onClick={applyToDocument}
          className="btn-navy-tactile disabled:opacity-45 text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <Check className="w-3.5 h-3.5" />
          <span>{isEn ? 'Apply Signature' : 'درج امضا روی سند'}</span>
        </button>
      </div>

      {(party1Sig || party2Sig) && (
        <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
          {party1Sig && (
            <button
              type="button"
              onClick={() => onClearSavedSignature('party1')}
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-600 cursor-pointer"
            >
              {isEn ? `Remove ${partyOneRole} Sign` : `حذف امضای ${partyOneRole}`}
            </button>
          )}
          {party2Sig && (
            <button
              type="button"
              onClick={() => onClearSavedSignature('party2')}
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-600 cursor-pointer"
            >
              {isEn ? `Remove ${partyTwoRole} Sign` : `حذف امضای ${partyTwoRole}`}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
