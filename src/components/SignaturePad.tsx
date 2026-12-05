import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Eraser,
  Link2,
  PenTool,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { normalizeDigits } from '../utils/numberToPersianWords';
import { readLocalRemoteSignaturePayload } from '../utils/remoteSign';

interface SignaturePadProps {
  partyOneRole: string;
  partyTwoRole: string;
  onApplySignature: (party: 'party1' | 'party2', dataUrl: string) => void;
  party1Sig?: string;
  party2Sig?: string;
  onClearSavedSignature: (party: 'party1' | 'party2') => void;
  signaturesEnabled: boolean;
  onToggleSignaturesEnabled: (enabled: boolean) => void;
  trackingCode: string;
  onGenerateRemoteLink: () => string;
  mobileVerifiedParty1: string;
  onChangeMobileParty1: (mobile: string) => void;
  mobileVerifiedParty2: string;
  onChangeMobileParty2: (mobile: string) => void;
  onSyncRemoteMobile?: (mobile: string) => void;
}

export const SignaturePad: React.FC<SignaturePadProps> = ({
  partyOneRole,
  partyTwoRole,
  onApplySignature,
  party1Sig,
  party2Sig,
  onClearSavedSignature,
  signaturesEnabled,
  onToggleSignaturesEnabled,
  trackingCode,
  onGenerateRemoteLink,
  mobileVerifiedParty1,
  onChangeMobileParty1,
  mobileVerifiedParty2,
  onChangeMobileParty2,
  onSyncRemoteMobile,
}) => {
  const { lang, showToast } = useSanadino();
  const isEn = lang === 'en';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  const partyDraftsRef = useRef<{ party1: string; party2: string }>({
    party1: '',
    party2: '',
  });

  const [inkColor, setInkColor] = useState<'#0F1E3D' | '#0F172A'>('#0F1E3D');
  const [activeTarget, setActiveTarget] = useState<'party1' | 'party2'>('party1');
  const [hasStroke, setHasStroke] = useState(false);
  const [generatedLink, setGeneratedLink] = useState('');
  const [linkCopied, setLinkCopied] = useState(false);

  const [mobile1Draft, setMobile1Draft] = useState(mobileVerifiedParty1);
  const [mobile2Draft, setMobile2Draft] = useState(mobileVerifiedParty2);

  useEffect(() => {
    setMobile1Draft(mobileVerifiedParty1);
  }, [mobileVerifiedParty1]);

  useEffect(() => {
    setMobile2Draft(mobileVerifiedParty2);
  }, [mobileVerifiedParty2]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.6;
  }, [signaturesEnabled]);

  const restoreDraftForParty = (target: 'party1' | 'party2') => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const savedDraft = partyDraftsRef.current[target];
    if (savedDraft) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = savedDraft;
      setHasStroke(true);
    } else {
      setHasStroke(false);
    }
  };

  const handleSwitchTarget = (nextTarget: 'party1' | 'party2') => {
    if (nextTarget === activeTarget) return;
    const canvas = canvasRef.current;
    if (canvas && hasStroke) {
      partyDraftsRef.current[activeTarget] = canvas.toDataURL('image/png');
    } else {
      partyDraftsRef.current[activeTarget] = '';
    }
    setActiveTarget(nextTarget);
    restoreDraftForParty(nextTarget);
  };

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
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas && hasStroke) {
      const dataUrl = canvas.toDataURL('image/png');
      partyDraftsRef.current[activeTarget] = dataUrl;
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    partyDraftsRef.current[activeTarget] = '';
    setHasStroke(false);
  };

  const applyToDocument = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasStroke) return;
    const dataUrl = canvas.toDataURL('image/png');
    partyDraftsRef.current[activeTarget] = dataUrl;
    onApplySignature(activeTarget, dataUrl);
  };

  const handleCreateRemoteLink = async () => {
    const url = onGenerateRemoteLink();
    setGeneratedLink(url);
    try {
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      showToast(
        isEn
          ? 'Remote Party 2 signing link copied!'
          : 'لینک امضای آنلاین طرف دوم ساخته و کپی شد!'
      );
      setTimeout(() => setLinkCopied(false), 2500);
    } catch {
      showToast(
        isEn
          ? 'Remote link generated — copy it from the box below.'
          : 'لینک امضای آنلاین ساخته شد؛ از کادر زیر کپی کنید.'
      );
    }
  };

  const handleSyncRemote = () => {
    const remotePayload = readLocalRemoteSignaturePayload(trackingCode);
    if (remotePayload?.party2Sig) {
      onApplySignature('party2', remotePayload.party2Sig);
      if (remotePayload.party2Mobile && onSyncRemoteMobile) {
        onSyncRemoteMobile(remotePayload.party2Mobile);
      }
      showToast(
        isEn
          ? 'Remote Party 2 signature synced onto your contract!'
          : 'امضای آنلاین طرف دوم دریافت و روی سند ثبت شد!'
      );
    } else {
      showToast(
        isEn
          ? 'No remote signature found yet for this tracking code.'
          : 'هنوز امضای جدیدی برای این کد رهگیری ثبت نشده است.'
      );
    }
  };

  const verifyPartyMobile = (party: 'party1' | 'party2') => {
    const raw = party === 'party1' ? mobile1Draft : mobile2Draft;
    const cleaned = normalizeDigits(raw).replace(/[\s-]/g, '');
    if (cleaned.length < 10 || !/^\+?\d{10,15}$/.test(cleaned)) {
      showToast(
        isEn
          ? 'Enter a valid 11-digit mobile number (e.g. 09123456789).'
          : 'لطفاً شماره موبایل معتبر وارد کنید (مثلاً ۰۹۱۲۳۴۵۶۷۸۹).'
      );
      return;
    }
    if (party === 'party1') {
      onChangeMobileParty1(cleaned);
    } else {
      onChangeMobileParty2(cleaned);
    }
    showToast(
      isEn
        ? `Mobile ${cleaned} verified & stamped on sheet.`
        : `تاییدیه پیامکی شماره ${cleaned} روی سند ثبت شد.`
    );
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0E1525] p-3.5 space-y-3">
      {/* Master Enable/Disable Drawn Digital Signature Toggle (OFF by default) */}
      <label className="flex items-start justify-between gap-2.5 pb-2.5 border-b border-slate-200/70 dark:border-slate-800 cursor-pointer">
        <div>
          <span className="text-xs font-extrabold text-[#0F1E3D] dark:text-slate-100 flex items-center gap-1.5">
            <PenTool className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isEn
                ? 'Add Drawn Digital Signature on Sheet'
                : 'افزودن امضای دیجیتال ترسیمی روی برگه'}
            </span>
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5 leading-snug">
            {isEn
              ? 'Default is clean written signature & fingerprint frames ready to print.'
              : 'در حالت پیش‌فرض کادر «محل امضا و اثر انگشت» با عنوان طرفین آماده چاپ است.'}
          </span>
        </div>
        <input
          type="checkbox"
          checked={signaturesEnabled}
          onChange={(e) => onToggleSignaturesEnabled(e.target.checked)}
          data-testid="toggle-signatures-enabled"
          className="accent-[#0F1E3D] w-4 h-4 mt-0.5 shrink-0"
        />
      </label>

      {signaturesEnabled ? (
        <>
          {/* Clear Legal Disclaimer */}
          <div className="rounded-xl bg-amber-50/90 dark:bg-amber-950/35 border border-amber-200/80 dark:border-amber-800/70 p-2.5 text-[11px] leading-relaxed text-amber-900 dark:text-amber-200 flex items-start gap-2">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <p>
              {isEn
                ? 'Legal Guide: Drawn digital signatures are intended for remote informal/internal agreements. For notarized/printed physical agreements requiring wet ink and fingerprints, switch this OFF so the printed signature & fingerprint frames remain blank for manual signing.'
                : 'راهنمای حقوقی: امضای ترسیمی دیجیتال صرفاً برای توافقات غیرحضوری، اسناد داخلی یا پیش‌نویس‌های دوطرفه کاربرد دارد. در اسناد رسمی چاپی که نیاز به امضای فیزیکی و اثر انگشت دارند، بهتر است گزینه بالا را خاموش بگذارید تا کادر «محل امضا و اثر انگشت» با عنوان طرفین برای امضای دستی روی کاغذ آماده چاپ بماند.'}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              {isEn ? 'Touch & Stylus Pad' : 'پد امضای لمسی و قلم نوری'}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setInkColor('#0F1E3D')}
                aria-label={isEn ? 'Navy Ink' : 'جوهر آبی سرمه‌ای'}
                className={`w-6 h-6 rounded-lg bg-[#0F1E3D] border-2 cursor-pointer ${
                  inkColor === '#0F1E3D'
                    ? 'border-blue-400 scale-105'
                    : 'border-transparent opacity-70'
                }`}
              />
              <button
                type="button"
                onClick={() => setInkColor('#0F172A')}
                aria-label={isEn ? 'Black Ink' : 'جوهر مشکی'}
                className={`w-6 h-6 rounded-lg bg-[#0F172A] border-2 cursor-pointer ${
                  inkColor === '#0F172A'
                    ? 'border-slate-400 scale-105'
                    : 'border-transparent opacity-70'
                }`}
              />
            </div>
          </div>

          {/* Independent Party Tabs */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => handleSwitchTarget('party1')}
              data-testid="sig-tab-party1"
              className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors truncate cursor-pointer flex items-center justify-center gap-1 ${
                activeTarget === 'party1'
                  ? 'bg-[#0F1E3D] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span className="truncate">{isEn ? partyOneRole : `امضای ${partyOneRole}`}</span>
              {party1Sig && <Check className="w-3 h-3 text-emerald-400 shrink-0" />}
            </button>
            <button
              type="button"
              onClick={() => handleSwitchTarget('party2')}
              data-testid="sig-tab-party2"
              className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors truncate cursor-pointer flex items-center justify-center gap-1 ${
                activeTarget === 'party2'
                  ? 'bg-[#0F1E3D] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span className="truncate">{isEn ? partyTwoRole : `امضای ${partyTwoRole}`}</span>
              {party2Sig && <Check className="w-3 h-3 text-emerald-400 shrink-0" />}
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
                  ? `Sign for ${activeTarget === 'party1' ? partyOneRole : partyTwoRole}`
                  : `امضای ${activeTarget === 'party1' ? partyOneRole : partyTwoRole} را بکشید`}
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
              data-testid="apply-signature-btn"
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
                  {isEn ? `Remove ${partyOneRole}` : `حذف امضای ${partyOneRole}`}
                </button>
              )}
              {party2Sig && (
                <button
                  type="button"
                  onClick={() => onClearSavedSignature('party2')}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-600 cursor-pointer"
                >
                  {isEn ? `Remove ${partyTwoRole}` : `حذف امضای ${partyTwoRole}`}
                </button>
              )}
            </div>
          )}

          {/* Remote Party 2 Online Signing Link Workflow */}
          <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 space-y-2">
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={handleCreateRemoteLink}
                data-testid="generate-remote-sign-btn"
                className="flex-1 py-2 px-3 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-[#0F1E3D] dark:text-blue-200 text-xs font-bold flex items-center justify-center gap-1.5 hover:border-[#0F1E3D] cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {isEn ? 'Send Remote Signing Link' : 'ارسال لینک امضای آنلاین به طرف دوم'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleSyncRemote}
                title={isEn ? 'Check synced Party 2 signature' : 'بررسی دریافت امضای طرف دوم'}
                className="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] text-slate-600 dark:text-slate-300 hover:border-[#0F1E3D] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {generatedLink && (
              <div className="rounded-xl bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700 p-2 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    readOnly
                    value={generatedLink}
                    dir="ltr"
                    className="flex-1 bg-transparent text-[10px] text-slate-600 dark:text-slate-300 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCreateRemoteLink}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#0F1E3D] text-white text-[10px] font-bold cursor-pointer"
                  >
                    {linkCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{linkCopied ? (isEn ? 'Copied' : 'کپی') : isEn ? 'Copy' : 'کپی'}</span>
                  </button>
                </div>
                <a
                  href={generatedLink}
                  className="inline-block text-[10px] font-bold text-blue-600 dark:text-sky-300 hover:underline"
                >
                  {isEn ? 'Open signing page now ↗' : 'باز کردن صفحه امضای طرف دوم ↗'}
                </a>
              </div>
            )}
          </div>
        </>
      ) : (
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          {isEn
            ? 'Signature & fingerprint boxes stay neatly printed at the bottom for wet-ink signatures. Enable above only if you want drawn digital strokes or remote signing.'
            : 'کادرهای «محل امضا و اثر انگشت» با نام طرفین در پایین برگه آماده چاپ برای امضای دستی هستند. برای کشیدن امضای لمسی یا ارسال لینک امضای آنلاین، گزینه بالا را روشن کنید.'}
        </p>
      )}

      {/* Optional Party Mobile Verification (Always available) */}
      <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-[#0F1E3D] dark:text-slate-100 flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>
              {isEn ? 'Party Mobile Verification (Optional)' : 'تاییدیه شماره موبایل طرفین'}
            </span>
          </span>
          {(mobileVerifiedParty1 || mobileVerifiedParty2) && (
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          )}
        </div>

        <div className="space-y-2 text-[11px]">
          <div className="flex items-center gap-1.5">
            <input
              type="tel"
              inputMode="tel"
              dir="ltr"
              value={mobile1Draft}
              onChange={(e) => setMobile1Draft(e.target.value)}
              placeholder={isEn ? `${partyOneRole} mobile` : `موبایل ${partyOneRole}`}
              className="flex-1 min-w-0 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3.5 py-2 text-xs text-left tabular-nums text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D] focus:ring-2 focus:ring-[#0F1E3D]/15"
            />
            {mobileVerifiedParty1 ? (
              <button
                type="button"
                onClick={() => {
                  onChangeMobileParty1('');
                  setMobile1Draft('');
                }}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-bold shrink-0 cursor-pointer"
              >
                {isEn ? 'Verified ×' : 'تاییدشده ×'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => verifyPartyMobile('party1')}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#0F1E3D] hover:bg-[#183163] text-white font-bold shrink-0 cursor-pointer"
              >
                {isEn ? 'Verify' : 'تایید'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <input
              type="tel"
              inputMode="tel"
              dir="ltr"
              value={mobile2Draft}
              onChange={(e) => setMobile2Draft(e.target.value)}
              placeholder={isEn ? `${partyTwoRole} mobile` : `موبایل ${partyTwoRole}`}
              className="flex-1 min-w-0 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3.5 py-2 text-xs text-left tabular-nums text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D] focus:ring-2 focus:ring-[#0F1E3D]/15"
            />
            {mobileVerifiedParty2 ? (
              <button
                type="button"
                onClick={() => {
                  onChangeMobileParty2('');
                  setMobile2Draft('');
                }}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-bold shrink-0 cursor-pointer"
              >
                {isEn ? 'Verified ×' : 'تاییدشده ×'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => verifyPartyMobile('party2')}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#0F1E3D] hover:bg-[#183163] text-white font-bold shrink-0 cursor-pointer"
              >
                {isEn ? 'Verify' : 'تایید'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
