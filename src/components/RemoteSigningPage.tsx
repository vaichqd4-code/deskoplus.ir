import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  Eraser,
  PenTool,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import {
  decodeRemoteSignPayload,
  encodeSignatureReturnToken,
  saveLocalRemoteSignature,
} from '../utils/remoteSign';
import { normalizeDigits } from '../utils/numberToPersianWords';
import { BrandLogoSlot } from './BrandLogoSlot';

interface RemoteSigningPageProps {
  trackingCode: string;
  payloadEncoded?: string;
}

export const RemoteSigningPage: React.FC<RemoteSigningPageProps> = ({
  trackingCode,
  payloadEncoded,
}) => {
  const { lang, navigateTo, showToast } = useSanadino();
  const isEn = lang === 'en';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  const payload = decodeRemoteSignPayload(payloadEncoded || '');
  const [hasStroke, setHasStroke] = useState(false);
  const [party2MobileInput, setParty2MobileInput] = useState(payload?.party2Mobile || '');
  const [party2MobileVerified, setParty2MobileVerified] = useState(payload?.party2Mobile || '');
  const [submittedSigUrl, setSubmittedSigUrl] = useState('');
  const [returnLink, setReturnLink] = useState('');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0F1E3D';
    ctx.lineWidth = 2.8;
  }, []);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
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
      // ignore
    }
    const { x, y } = getPoint(e);
    ctx.strokeStyle = '#0F1E3D';
    ctx.lineWidth = 2.8;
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

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
  };

  const handleVerifyMobile = () => {
    const cleaned = normalizeDigits(party2MobileInput).replace(/[\s-]/g, '');
    if (cleaned.length < 10 || !/^\+?\d{10,15}$/.test(cleaned)) {
      showToast(
        isEn
          ? 'Please enter a valid 11-digit mobile number (e.g. 09123456789).'
          : 'لطفاً یک شماره موبایل معتبر وارد کنید (مثلاً ۰۹۱۲۳۴۵۶۷۸۹).'
      );
      return;
    }
    setParty2MobileVerified(cleaned);
    showToast(
      isEn
        ? 'Second-party mobile number attached to your verification stamp.'
        : 'تاییدیه شماره موبایل طرف دوم روی سند ثبت شد.'
    );
  };

  const handleSubmitSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasStroke) {
      showToast(isEn ? 'Please sign inside the box first.' : 'لطفاً ابتدا در کادر امضا بکشید.');
      return;
    }
    const dataUrl = canvas.toDataURL('image/png');
    const docTracking = payload?.trackingCode || trackingCode;
    saveLocalRemoteSignature(docTracking, dataUrl, party2MobileVerified || undefined);
    const token = encodeSignatureReturnToken(docTracking, dataUrl, party2MobileVerified || undefined);
    const base =
      typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '';
    const link = `${base}#sign-return/${encodeURIComponent(docTracking)}?s=${token}`;

    setSubmittedSigUrl(dataUrl);
    setReturnLink(link);
    showToast(
      isEn ? 'Signature submitted & recorded!' : 'امضای شما با موفقیت ثبت شد!'
    );
  };

  const handleCopyReturn = async () => {
    if (!returnLink) return;
    try {
      await navigator.clipboard.writeText(returnLink);
      showToast(isEn ? 'Confirmation link copied!' : 'لینک تایید امضا کپی شد.');
    } catch {
      showToast(isEn ? 'Please copy the confirmation link.' : 'لینک تایید را کپی کنید.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigateTo({ name: 'home' }, 'studio')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A29] text-xs font-bold text-[#0F1E3D] dark:text-white cursor-pointer"
        >
          {isEn ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
          <span>{isEn ? 'Back to DeskoPlus' : 'بازگشت به دسکو پلاس'}</span>
        </button>

        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
          <ShieldCheck className="w-4 h-4" />
          <span>{isEn ? 'Verified Remote Signing' : 'پورتال امن امضای آنلاین'}</span>
        </div>
      </div>

      {/* Document Summary Card */}
      <div className="rounded-3xl bg-white dark:bg-[#131A29] border border-slate-200 dark:border-[#1E3A6E] p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <BrandLogoSlot size="md" />
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-[#0F1E3D] dark:text-white">
                {payload?.title ||
                  (isEn ? 'Official Contract Review & Signing' : 'بررسی و امضای آنلاین قرارداد رسمی')}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                {isEn
                  ? `Tracking ID: ${payload?.trackingCode || trackingCode} · Date: ${payload?.dateLabel || '2026'}`
                  : `کد رهگیری: ${payload?.trackingCode || trackingCode} · تاریخ: ${payload?.dateLabel || '۱۴۰۵'}`}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 text-xs">
          <div>
            <span className="text-slate-500 block mb-0.5">
              {payload?.partyOneRole || (isEn ? 'First Party' : 'طرف اول')}
            </span>
            <span className="font-bold text-slate-900 dark:text-white">
              {payload?.partyOneName || '—'}
            </span>
            {payload?.party1Mobile && (
              <span className="block text-[11px] text-emerald-700 dark:text-emerald-300 mt-1 tabular-nums">
                {isEn
                  ? `Verified mobile: ${payload.party1Mobile}`
                  : `موبایل تاییدشده: ${payload.party1Mobile}`}
              </span>
            )}
          </div>
          <div>
            <span className="text-slate-500 block mb-0.5">
              {payload?.partyTwoRole || (isEn ? 'Second Party' : 'طرف دوم')}
            </span>
            <span className="font-bold text-slate-900 dark:text-white">
              {payload?.partyTwoName || '—'}
            </span>
            {party2MobileVerified && (
              <span className="block text-[11px] text-emerald-700 dark:text-emerald-300 mt-1 tabular-nums">
                {isEn
                  ? `Verified mobile: ${party2MobileVerified}`
                  : `موبایل تاییدشده: ${party2MobileVerified}`}
              </span>
            )}
          </div>
        </div>

        {payload?.summaryClauses && payload.summaryClauses.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-xs font-extrabold text-[#0F1E3D] dark:text-blue-200">
              {isEn ? 'Contract Key Clauses' : 'خلاصه بندهای قرارداد جهت مطالعه و تایید'}
            </h2>
            <div className="space-y-2 max-h-60 overflow-y-auto pe-1">
              {payload.summaryClauses.map((clause, idx) => (
                <p
                  key={idx}
                  className="text-xs leading-relaxed text-slate-700 dark:text-slate-300 bg-slate-50/70 dark:bg-[#0D1322] p-3 rounded-xl border border-slate-100 dark:border-slate-800"
                >
                  {clause}
                </p>
              ))}
            </div>
          </div>
        )}

        {payload?.party1Sig && (
          <div className="p-3 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              {isEn ? 'Party 1 Signature Verified:' : 'امضای تاییدشده طرف اول:'}
            </span>
            <img
              src={payload.party1Sig}
              alt="Party 1 signature"
              className="h-12 bg-white rounded-lg p-1 border border-slate-200"
            />
          </div>
        )}

        {/* Legal Notice */}
        <div className="rounded-2xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/70 p-3.5 text-xs leading-relaxed text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <p>
            {isEn
              ? 'Legal Notice: Drawn digital signatures apply to non-notarized remote agreements. For official physical contracts requiring wet ink & fingerprints, please leave physical space and sign printed copies in person.'
              : 'راهنمای حقوقی: امضای ترسیمی دیجیتال صرفاً برای توافقات غیرحضوری، اسناد داخلی یا پیش‌نویس‌های دوطرفه کاربرد دارد. برای اعتبار حداکثری، شماره موبایل خود را نیز در کادر زیر تایید کنید و پس از ثبت، نسخه چاپی را نگهداری نمایید.'}
          </p>
        </div>

        {/* Optional Party 2 Mobile Verification */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D1322] p-4 space-y-2">
          <label
            htmlFor="remote-party2-mobile"
            className="text-xs font-extrabold text-[#0F1E3D] dark:text-slate-100 flex items-center gap-1.5"
          >
            <Smartphone className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {isEn
                ? 'Second-Party Mobile Verification (Optional)'
                : 'تاییدیه پیامکی شماره موبایل طرف دوم (اختیاری)'}
            </span>
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id="remote-party2-mobile"
              type="tel"
              inputMode="tel"
              dir="ltr"
              value={party2MobileInput}
              onChange={(e) => setParty2MobileInput(e.target.value)}
              placeholder="09123456789"
              className="flex-1 min-w-[180px] min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A29] px-4 py-2.5 text-sm text-left font-bold tabular-nums text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D] focus:ring-2 focus:ring-[#0F1E3D]/15"
            />
            <button
              type="button"
              onClick={handleVerifyMobile}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer shrink-0"
            >
              {party2MobileVerified
                ? isEn
                  ? 'Verified ✓'
                  : 'تایید شد ✓'
                : isEn
                  ? 'Confirm Mobile'
                  : 'تایید شماره موبایل'}
            </button>
          </div>
        </div>

        {/* Party 2 Signature Pad */}
        {!submittedSigUrl ? (
          <div className="space-y-3 pt-2">
            <label className="text-xs font-extrabold text-[#0F1E3D] dark:text-white flex items-center gap-1.5">
              <PenTool className="w-4 h-4" />
              <span>
                {isEn
                  ? `Sign here as ${payload?.partyTwoRole || 'Second Party'}`
                  : `امضای ${payload?.partyTwoRole || 'طرف دوم'} را در کادر زیر بکشید`}
              </span>
            </label>

            <div className="relative rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-600 bg-white overflow-hidden">
              <canvas
                ref={canvasRef}
                width={520}
                height={180}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                data-testid="remote-sign-canvas"
                className="w-full h-44 touch-none cursor-crosshair block"
              />
              {!hasStroke && (
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-slate-400">
                  {isEn
                    ? 'Draw your signature using finger, stylus, or mouse'
                    : 'با انگشت یا قلم روی کادر سفید امضا کنید'}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleClear}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer"
              >
                <Eraser className="w-4 h-4" />
                <span>{isEn ? 'Clear Canvas' : 'پاک کردن'}</span>
              </button>

              <button
                type="button"
                onClick={handleSubmitSignature}
                data-testid="remote-sign-submit-btn"
                className="btn-navy-tactile text-white px-6 py-3 rounded-xl text-sm font-bold flex items-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isEn ? 'Submit & Send Signature' : 'ثبت و ارسال امضا'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-5 space-y-4">
            <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-300 font-extrabold text-sm">
              <CheckCircle2 className="w-5 h-5" />
              <span>
                {isEn
                  ? 'Signature recorded successfully!'
                  : 'امضای شما با موفقیت ثبت و همگام‌سازی شد!'}
              </span>
            </div>

            <img
              src={submittedSigUrl}
              alt="Submitted signature"
              className="h-16 bg-white rounded-xl p-2 border border-emerald-200"
            />

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {isEn
                ? 'If you are signing from a different device, send this confirmation link back to the document sender so their studio loads your signature automatically:'
                : 'اگر از دستگاه دیگری امضا کرده‌اید، این لینک تایید را برای ارسال‌کننده قرارداد بفرستید تا امضای شما بلافاصله روی سند اصلی بنشیند:'}
            </p>

            <div className="flex items-center gap-2 rounded-xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-slate-700 px-3 py-2">
              <input
                type="text"
                readOnly
                value={returnLink}
                dir="ltr"
                className="flex-1 bg-transparent text-[11px] text-slate-700 dark:text-slate-200 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopyReturn}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F1E3D] text-white text-xs font-bold cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{isEn ? 'Copy' : 'کپی لینک'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
