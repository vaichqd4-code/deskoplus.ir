import React, { useEffect, useRef, useState } from 'react';
import { Download, Loader2, Printer, X } from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { PaperOrientation, PaperSize } from '../types/sanadino';
import { downloadElementAsPdf } from '../utils/exporters';
import { getEffectivePaperDimensionsMm } from '../utils/paperSizes';
import { DocumentSheet } from './DocumentSheet';
import { ScaledPaperFrame } from './ScaledPaperFrame';

export const PrintPortalRoot: React.FC = () => {
  const { printPortalState } = useSanadino();

  if (!printPortalState) {
    return <div id="print-portal-root" aria-hidden="true" />;
  }

  const copyIndices = Array.from({ length: Math.max(1, Math.min(10, printPortalState.copies)) });

  return (
    <div id="print-portal-root" aria-hidden="true">
      {copyIndices.map((_, idx) => (
        <div key={idx} className="print-copy-page">
          <DocumentSheet
            template={printPortalState.template}
            documentTitle={printPortalState.documentTitle}
            trackingCode={printPortalState.trackingCode}
            dateLabel={printPortalState.dateLabel}
            tags={printPortalState.tags}
            siteTitle={printPortalState.siteTitle}
            logoUrl={printPortalState.logoUrl}
            partyOneName={printPortalState.partyOneName}
            partyOneId={printPortalState.partyOneId}
            partyTwoName={printPortalState.partyTwoName}
            partyTwoId={printPortalState.partyTwoId}
            clauses={printPortalState.clauses}
            party1Sig={printPortalState.party1Sig}
            party2Sig={printPortalState.party2Sig}
            party1SigLabel={printPortalState.party1SigLabel}
            party2SigLabel={printPortalState.party2SigLabel}
            mobileVerifiedParty1={printPortalState.mobileVerifiedParty1}
            mobileVerifiedParty2={printPortalState.mobileVerifiedParty2}
            signaturesEnabled={printPortalState.signaturesEnabled}
            letterheadStyle={printPortalState.letterheadStyle}
            smartHeaderPreset={printPortalState.smartHeaderPreset}
            smartFramePreset={printPortalState.smartFramePreset}
            watermarkConfig={printPortalState.watermarkConfig}
            lineLayers={printPortalState.lineLayers}
            extraSignatureBoxes={printPortalState.extraSignatureBoxes}
            qrVerificationEnabled={printPortalState.qrVerificationEnabled}
            paperSize={printPortalState.paperSize}
            orientation={printPortalState.orientation}
            customPaper={printPortalState.customPaper}
            editable={false}
            unlocked={printPortalState.unlocked}
            grayscale={printPortalState.grayscale}
            showStampBadge={printPortalState.showStampBadge}
            stampPos={printPortalState.stampPos}
            tagsPos={printPortalState.tagsPos}
            customStampText={printPortalState.customStampText}
            customStampPos={printPortalState.customStampPos}
            stampLayers={printPortalState.stampLayers}
            imageStamps={printPortalState.imageStamps}
            showPartiesBox={printPortalState.showPartiesBox}
            showExtraWitnessBlock={printPortalState.showExtraWitnessBlock}
            extraWitnessLabel={printPortalState.extraWitnessLabel}
          />
        </div>
      ))}
    </div>
  );
};

export const PrintSettingsModal: React.FC = () => {
  const {
    lang,
    isPrintModalOpen,
    setPrintModalOpen,
    printPortalState,
    setPrintPortalState,
    showToast,
  } = useSanadino();
  const isEn = lang === 'en';
  const previewSheetRef = useRef<HTMLDivElement | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isPdfSaving, setIsPdfSaving] = useState(false);
  const [printerFallbackOpen, setPrinterFallbackOpen] = useState(false);

  useEffect(() => {
    const onAfterPrint = () => {
      setIsPrinting(false);
      if (document.documentElement.dataset.activePrintPortal === 'contract') {
        delete document.documentElement.dataset.activePrintPortal;
      }
    };
    window.addEventListener('afterprint', onAfterPrint);
    return () => window.removeEventListener('afterprint', onAfterPrint);
  }, []);

  useEffect(() => {
    if (!isPrintModalOpen) {
      setPrinterFallbackOpen(false);
      setIsPrinting(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPrintModalOpen(false);
      }
    };
    const onHashChange = () => setPrintModalOpen(false);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [isPrintModalOpen, setPrintModalOpen]);

  if (!isPrintModalOpen || !printPortalState) return null;

  const updateState = <K extends keyof typeof printPortalState>(
    key: K,
    val: (typeof printPortalState)[K]
  ) => {
    setPrintPortalState((prev) => (prev ? { ...prev, [key]: val } : prev));
  };

  const handleTriggerFinalPrint = () => {
    setIsPrinting(true);
    document.documentElement.dataset.activePrintPortal = 'contract';

    const { widthMm, heightMm } = getEffectivePaperDimensionsMm(
      printPortalState.paperSize,
      printPortalState.orientation,
      printPortalState.customPaper
    );

    const styleId = 'deskoplus-dynamic-page-style';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    const orientToken = printPortalState.orientation === 'landscape' ? ' landscape' : '';
    styleEl.textContent = `@media print { @page { size: ${widthMm}mm ${heightMm}mm${orientToken}; margin: 5mm; } }`;

    const executePrint = async () => {
      try {
        if (document.fonts && typeof document.fonts.ready?.then === 'function') {
          await Promise.race([
            document.fonts.ready,
            new Promise<void>((r) => window.setTimeout(r, 450)),
          ]);
        }
        const portalEl = document.getElementById('print-portal-root');
        if (portalEl) {
          const imgs = Array.from(portalEl.querySelectorAll('img'));
          await Promise.all(
            imgs.map(
              (img) =>
                img.complete ||
                new Promise<void>((resolve) => {
                  const done = () => resolve();
                  img.addEventListener('load', done, { once: true });
                  img.addEventListener('error', done, { once: true });
                  window.setTimeout(done, 800);
                })
            )
          );
        }
      } catch {
        // ignore font/image readiness errors
      }

      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => window.setTimeout(resolve, 110)))
      );

      try {
        window.print();
        showToast(
          isEn
            ? 'System print dialog sent. If no printer is connected, choose Save as PDF.'
            : 'درخواست چاپ به سیستم ارسال شد؛ در صورت نبود پرینتر گزینه Save as PDF را انتخاب کنید.'
        );
      } catch {
        showToast(
          isEn
            ? 'Embedded preview blocked native print — use Save directly as PDF below.'
            : 'چاپ مستقیم در این پیش‌نمایش محدود شده است؛ دکمه ذخیره مستقیم PDF را بزنید.'
        );
      } finally {
        setPrinterFallbackOpen(true);
        window.setTimeout(() => {
          setIsPrinting(false);
          if (document.documentElement.dataset.activePrintPortal === 'contract') {
            delete document.documentElement.dataset.activePrintPortal;
          }
        }, 1600);
      }
    };

    void executePrint();
  };

  const handleSaveAsPdf = async () => {
    if (!previewSheetRef.current) return;
    setIsPdfSaving(true);
    try {
      await downloadElementAsPdf(
        previewSheetRef.current,
        `deskoplus-${printPortalState.trackingCode}-print.pdf`,
        printPortalState.paperSize,
        printPortalState.orientation,
        printPortalState.customPaper,
        printPortalState.grayscale,
        {
          paperSize: printPortalState.paperSize,
          orientation: printPortalState.orientation,
          customPaper: printPortalState.customPaper,
        }
      );
      showToast(isEn ? 'Print-ready PDF downloaded.' : 'فایل PDF آماده چاپ دانلود شد.');
    } catch {
      showToast(isEn ? 'Failed to export PDF.' : 'خطا در ذخیره فایل PDF.');
    } finally {
      setIsPdfSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Print & Printer Setup' : 'تنظیمات چاپ و پرینتر'}
      onClick={(e) => {
        if (e.target === e.currentTarget) setPrintModalOpen(false);
      }}
    >
      <div className="w-full max-w-5xl max-h-[92vh] rounded-3xl bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-[#1E3A6E] shadow-2xl flex flex-col overflow-hidden">
        <div className="bg-[#0F1E3D] text-white px-5 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <Printer className="w-5 h-5 text-sky-300" />
            <div>
              <h3 className="text-sm sm:text-base font-extrabold">
                {isEn ? 'Printer Preview & System Print' : 'پنجره تنظیمات چاپ و اتصال پرینتر'}
              </h3>
              <p className="text-[11px] text-blue-200">
                {isEn
                  ? 'Printer status: Ready · Unscaled full-resolution sheet portal'
                  : 'وضعیت پرینتر: آماده چاپ سیستمی یا خروجی Save as PDF'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPrintModalOpen(false)}
            aria-label={isEn ? 'Close print settings' : 'بستن پنجره چاپ'}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Controls Column */}
          <div className="lg:col-span-4 min-w-0 p-5 border-b lg:border-b-0 lg:border-e border-slate-200 dark:border-slate-800 space-y-5 bg-slate-50/70 dark:bg-[#0D1322]">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                {isEn ? 'Destination' : 'پرینتر / مقصد چاپ'}
              </label>
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 px-3 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                <Printer className="w-4 h-4 shrink-0" />
                <span>
                  {isEn
                    ? 'System Default Printer / Save as PDF'
                    : 'پرینتر پیش‌فرض سیستم (یا ذخیره PDF)'}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                {isEn ? 'Paper Size' : 'سایز کاغذ چاپ'}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['A4', 'A3', 'A5', 'Letter', 'Custom'] as PaperSize[]).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => updateState('paperSize', sz)}
                    className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                      printPortalState.paperSize === sz
                        ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                        : 'bg-white dark:bg-[#131B2E] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                {isEn ? 'Orientation' : 'جهت برگه'}
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {(['portrait', 'landscape'] as PaperOrientation[]).map((or) => (
                  <button
                    key={or}
                    type="button"
                    onClick={() => updateState('orientation', or)}
                    className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                      printPortalState.orientation === or
                        ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                        : 'bg-white dark:bg-[#131B2E] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {or === 'portrait'
                      ? isEn
                        ? 'Portrait'
                        : 'عمودی'
                      : isEn
                        ? 'Landscape'
                        : 'افقی'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                  {isEn ? 'Color Mode' : 'حالت رنگ'}
                </label>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => updateState('grayscale', false)}
                    className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                      !printPortalState.grayscale
                        ? 'bg-[#0F1E3D] text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {isEn ? 'Color' : 'رنگی'}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateState('grayscale', true)}
                    className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                      printPortalState.grayscale
                        ? 'bg-[#0F1E3D] text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {isEn ? 'B&W' : 'سیاه‌وسفید'}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="print-copies-input"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-200"
                >
                  {isEn ? 'Copies' : 'تعداد نسخه'}
                </label>
                <input
                  id="print-copies-input"
                  type="number"
                  min={1}
                  max={10}
                  value={printPortalState.copies}
                  onChange={(e) =>
                    updateState(
                      'copies',
                      Math.max(1, Math.min(10, Number(e.target.value) || 1))
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-3 py-2 text-xs font-bold text-slate-900 dark:text-white tabular-nums"
                />
              </div>
            </div>

            <div className="pt-3 space-y-2.5">
              <button
                type="button"
                disabled={isPrinting}
                onClick={handleTriggerFinalPrint}
                data-testid="confirm-system-print-btn"
                className="btn-navy-tactile w-full min-h-[46px] py-3.5 px-4 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
              >
                {isPrinting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Printer className="w-4 h-4" />
                )}
                <span>
                  {isPrinting
                    ? isEn
                      ? 'Preparing print...'
                      : 'در حال آماده‌سازی چاپ...'
                    : isEn
                      ? 'Start Final Print'
                      : 'شروع چاپ نهایی'}
                </span>
              </button>

              <button
                type="button"
                disabled={isPdfSaving}
                onClick={handleSaveAsPdf}
                data-testid="print-modal-save-pdf-btn"
                className="w-full min-h-[42px] py-2.5 px-4 rounded-xl border border-[#0F1E3D]/30 dark:border-blue-400/40 bg-white dark:bg-[#131B2E] text-xs font-bold text-[#0F1E3D] dark:text-blue-200 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-65"
              >
                {isPdfSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>
                  {isPdfSaving
                    ? isEn
                      ? 'Preparing file...'
                      : 'در حال آماده‌سازی فایل...'
                    : isEn
                      ? 'Save directly as PDF'
                      : 'ذخیره مستقیم به عنوان PDF'}
                </span>
              </button>

              {printerFallbackOpen && (
                <div
                  data-testid="print-modal-fallback-banner"
                  className="rounded-xl border border-sky-300 dark:border-sky-800 bg-sky-50/95 dark:bg-sky-950/40 p-3 text-[11px] leading-relaxed text-slate-700 dark:text-slate-200 space-y-1.5"
                >
                  <p className="font-extrabold text-[#0F1E3D] dark:text-sky-300">
                    {isEn
                      ? 'Print dialog sent — no printer configured?'
                      : 'اگر پنجره چاپ باز نشد یا پرینتر متصل نیست:'}
                  </p>
                  <p>
                    {isEn
                      ? 'Use Save directly as PDF above, or press Ctrl+P (Desktop) / Share -> Print -> Save as PDF (Mobile).'
                      : 'دکمه «ذخیره مستقیم به عنوان PDF» بالا را بزنید یا از Ctrl+P (دسکتاپ) / منوی Share ← Print ← Save as PDF (موبایل) استفاده نمایید.'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Live Preview Column */}
          <div className="lg:col-span-8 min-w-0 p-4 sm:p-6 bg-slate-200/70 dark:bg-[#090D16] flex items-start justify-center overflow-y-auto">
            <div className="w-full max-w-2xl min-w-0">
              <ScaledPaperFrame
                paperSize={printPortalState.paperSize}
                orientation={printPortalState.orientation}
                customPaper={printPortalState.customPaper}
                maxScale={0.95}
              >
                <DocumentSheet
                  sheetRef={previewSheetRef}
                  template={printPortalState.template}
                  documentTitle={printPortalState.documentTitle}
                  trackingCode={printPortalState.trackingCode}
                  dateLabel={printPortalState.dateLabel}
                  tags={printPortalState.tags}
                  siteTitle={printPortalState.siteTitle}
                  logoUrl={printPortalState.logoUrl}
                  partyOneName={printPortalState.partyOneName}
                  partyOneId={printPortalState.partyOneId}
                  partyTwoName={printPortalState.partyTwoName}
                  partyTwoId={printPortalState.partyTwoId}
                  clauses={printPortalState.clauses}
                  party1Sig={printPortalState.party1Sig}
                  party2Sig={printPortalState.party2Sig}
                  party1SigLabel={printPortalState.party1SigLabel}
                  party2SigLabel={printPortalState.party2SigLabel}
                  mobileVerifiedParty1={printPortalState.mobileVerifiedParty1}
                  mobileVerifiedParty2={printPortalState.mobileVerifiedParty2}
                  signaturesEnabled={printPortalState.signaturesEnabled}
                  letterheadStyle={printPortalState.letterheadStyle}
                  smartHeaderPreset={printPortalState.smartHeaderPreset}
                  smartFramePreset={printPortalState.smartFramePreset}
                  watermarkConfig={printPortalState.watermarkConfig}
                  lineLayers={printPortalState.lineLayers}
                  extraSignatureBoxes={printPortalState.extraSignatureBoxes}
                  qrVerificationEnabled={printPortalState.qrVerificationEnabled}
                  paperSize={printPortalState.paperSize}
                  orientation={printPortalState.orientation}
                  customPaper={printPortalState.customPaper}
                  editable={false}
                  unlocked={printPortalState.unlocked}
                  grayscale={printPortalState.grayscale}
                  showStampBadge={printPortalState.showStampBadge}
                  stampPos={printPortalState.stampPos}
                  tagsPos={printPortalState.tagsPos}
                  customStampText={printPortalState.customStampText}
                  customStampPos={printPortalState.customStampPos}
                  stampLayers={printPortalState.stampLayers}
                  imageStamps={printPortalState.imageStamps}
                  showPartiesBox={printPortalState.showPartiesBox}
                  showExtraWitnessBlock={printPortalState.showExtraWitnessBlock}
                  extraWitnessLabel={printPortalState.extraWitnessLabel}
                />
              </ScaledPaperFrame>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
