import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Briefcase,
  CheckCircle2,
  Copy,
  CreditCard,
  Crown,
  Download,
  FileText,
  ImageDown,
  LayoutGrid,
  Loader2,
  Lock,
  Plus,
  Printer,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { useSanadino } from '../../context/SanadinoContext';
import { calculateInvoiceTotals, InvoiceLineItem } from '../../utils/calculators';
import {
  downloadElementAsJpg,
  downloadElementAsPdf,
  downloadElementAsPng,
  downloadInvoiceAsDocx,
  downloadReceiptAsDocx,
} from '../../utils/exporters';
import {
  formatLocaleDigits,
  formatNumberWithCommas,
  normalizeDigits,
  numberToEnglishWords,
  numberToPersianWords,
} from '../../utils/numberToPersianWords';

type ReceiptLayoutMode = 'vertical_pos' | 'blu_card' | 'horizontal_a4';
type InvoiceLayoutMode = 'vertical_pos' | 'horizontal_a4';

interface ReceiptItemRow {
  id: string;
  title: string;
  amountToman: number;
}

const FREELANCER_SERVICE_PRESETS: Array<{ titleFa: string; titleEn: string; price: number }> = [
  { titleFa: 'طراحی و پیاده‌سازی سایت اختصاصی', titleEn: 'Custom Website Design & Dev', price: 24000000 },
  { titleFa: 'خرید و راه‌اندازی هاست ابری (یک‌ساله)', titleEn: 'Annual Cloud Hosting Setup', price: 3200000 },
  { titleFa: 'ثبت دامنه (.ir / .com) و تنظیم DNS', titleEn: 'Domain Registration & DNS', price: 950000 },
  { titleFa: 'خدمات سئو تکنیکال و پشتیبانی ماهانه', titleEn: 'Technical SEO & Support', price: 6500000 },
];

export const QuickReceiptTool: React.FC = () => {
  const {
    showToast,
    settings,
    lang,
    user,
    hasActiveTier,
    canExportUtilityTool,
    recordFreeToolExport,
    setCheckoutTarget,
  } = useSanadino();
  const isEn = lang === 'en';
  const cardRef = useRef<HTMLDivElement | null>(null);

  const [layoutMode, setLayoutMode] = useState<ReceiptLayoutMode>('vertical_pos');
  const [payer, setPayer] = useState(isEn ? 'Reza Mohammadi' : 'رضا محمدی');
  const [receiver, setReceiver] = useState(isEn ? 'Ava Studio' : 'استودیو طراحی آوا');
  const [amount, setAmount] = useState('25000000');
  const [reason, setReason] = useState(
    isEn ? 'Settlement for goods & technical services' : 'تسویه بابت خرید کالا و خدمات فنی'
  );
  const [date, setDate] = useState(isEn ? '2026/04/14' : '۱۴۰۵/۰۱/۲۵');
  const [method, setMethod] = useState(isEn ? 'Card / IBAN' : 'کارت به کارت / شبا');
  const [refCode, setRefCode] = useState('TR-849204');
  const [receiptItems, setReceiptItems] = useState<ReceiptItemRow[]>([]);
  const [showGateModal, setShowGateModal] = useState<null | 'png' | 'jpg' | 'pdf' | 'docx'>(null);
  const [forceWatermark, setForceWatermark] = useState(false);
  const [isExporting, setIsExporting] = useState<null | 'png' | 'jpg' | 'pdf' | 'docx'>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isPrintActive, setIsPrintActive] = useState(false);
  const [printFallbackOpen, setPrintFallbackOpen] = useState(false);

  useEffect(() => {
    const onAfterPrint = () => {
      setIsPrinting(false);
      setIsPrintActive(false);
      if (document.documentElement.dataset.activePrintPortal === 'utility') {
        delete document.documentElement.dataset.activePrintPortal;
      }
    };
    window.addEventListener('afterprint', onAfterPrint);
    return () => window.removeEventListener('afterprint', onAfterPrint);
  }, []);

  const brandName =
    isEn && settings.siteTitle === 'دسکو پلاس' ? 'DeskoPlus' : settings.siteTitle;

  const itemizedSum = receiptItems.reduce((acc, it) => acc + Math.max(0, Number(it.amountToman) || 0), 0);
  const manualAmount = Number(normalizeDigits(amount).replace(/[^\d]/g, '')) || 0;
  const numericAmount = receiptItems.length > 0 ? itemizedSum : manualAmount;

  const words = isEn
    ? numberToEnglishWords(numericAmount, 'toman')
    : numberToPersianWords(numericAmount, 'toman');

  const currencyLabel = isEn ? 'Toman' : 'تومان';
  const isPos = layoutMode === 'vertical_pos';
  const isBlu = layoutMode === 'blu_card';

  const isProOrUnlocked = hasActiveTier('pro') || Boolean(user?.unlockedToolExports?.includes('receipt'));
  const freeExportsRemaining = Math.max(0, 2 - (user?.freeToolExportsUsed ?? 0));

  const addReceiptRow = () => {
    setReceiptItems((prev) => [
      ...prev,
      {
        id: `ritem-${Date.now()}-${prev.length}`,
        title:
          prev.length === 0
            ? isEn
              ? 'Initial Advance Deposit'
              : 'پیش‌پرداخت مرحله اول پروژه'
            : isEn
            ? 'Additional Line Item'
            : 'ردیف کالا / خدمت جدید',
        amountToman: prev.length === 0 ? manualAmount || 10000000 : 2500000,
      },
    ]);
  };

  const updateReceiptRow = (id: string, patch: Partial<ReceiptItemRow>) => {
    setReceiptItems((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const removeReceiptRow = (id: string) => {
    setReceiptItems((prev) => prev.filter((r) => r.id !== id));
  };

  const runExport = async (kind: 'png' | 'jpg' | 'pdf' | 'docx', withWatermark: boolean) => {
    if (kind !== 'docx' && !cardRef.current) return;
    setIsExporting(kind);
    setForceWatermark(withWatermark);
    await new Promise((r) => setTimeout(r, 50));
    try {
      const logicalWidthPx = cardRef.current?.offsetWidth || (isPos || isBlu ? 330 : 640);
      if (kind === 'png') {
        await downloadElementAsPng(cardRef.current!, 'deskoplus-receipt.png', false, {
          logicalWidthPx,
        });
        showToast(isEn ? 'Receipt PNG saved!' : 'تصویر PNG رسید در گالری ذخیره شد.');
      } else if (kind === 'jpg') {
        await downloadElementAsJpg(cardRef.current!, 'deskoplus-receipt.jpg', false, {
          logicalWidthPx,
        });
        showToast(isEn ? 'Receipt JPG saved!' : 'تصویر JPG رسید در گالری ذخیره شد.');
      } else if (kind === 'pdf') {
        await downloadElementAsPdf(
          cardRef.current!,
          'deskoplus-receipt.pdf',
          isPos || isBlu ? 'A5' : 'A4',
          'portrait',
          undefined,
          false,
          { logicalWidthPx }
        );
        showToast(isEn ? 'Receipt PDF downloaded!' : 'فایل PDF رسید دانلود شد.');
      } else {
        await downloadReceiptAsDocx({
          payer,
          receiver,
          amountToman: numericAmount,
          amountWords: words,
          reason,
          date,
          method,
          refCode,
          items: receiptItems.length > 0 ? receiptItems : undefined,
          lang,
          filename: 'deskoplus-receipt.docx',
        });
        showToast(isEn ? 'Receipt Word (.docx) downloaded!' : 'فایل Word (.docx) رسید دانلود شد.');
      }
      if (!withWatermark && !isProOrUnlocked) {
        recordFreeToolExport();
      }
    } catch {
      showToast(isEn ? 'Export failed; please retry.' : 'خطا در خروجی فایل؛ لطفاً مجدد تلاش کنید.');
    } finally {
      setForceWatermark(false);
      setIsExporting(null);
    }
  };

  const handleRequestExport = (kind: 'png' | 'jpg' | 'pdf' | 'docx') => {
    if (canExportUtilityTool('receipt')) {
      void runExport(kind, false);
    } else {
      setShowGateModal(kind);
    }
  };

  const handlePrintReceipt = () => {
    setIsPrinting(true);
    setIsPrintActive(true);
    document.documentElement.dataset.activePrintPortal = 'utility';
    const styleId = 'deskoplus-dynamic-page-style';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `@media print { @page { size: ${isPos || isBlu ? 'A5' : 'A4'} portrait; margin: 5mm; } }`;

    window.setTimeout(() => {
      try {
        window.print();
        showToast(
          isEn
            ? 'System print dialog triggered. Select your printer or Save as PDF.'
            : 'فرمان چاپ سیستمی ارسال شد؛ پرینتر یا گزینه Save as PDF را انتخاب کنید.'
        );
      } catch {
        showToast(
          isEn
            ? 'Direct printing was blocked in this preview — save Print-Ready PDF below.'
            : 'پنجره چاپ مستقیم در این پیش‌نمایش محدود است؛ PDF آماده چاپ را ذخیره کنید.'
        );
      } finally {
        setPrintFallbackOpen(true);
        window.setTimeout(() => {
          setIsPrinting(false);
          setIsPrintActive(false);
          if (document.documentElement.dataset.activePrintPortal === 'utility') {
            delete document.documentElement.dataset.activePrintPortal;
          }
        }, 1800);
      }
    }, 90);
  };

  const handleCopyText = async () => {
    const itemLines =
      receiptItems.length > 0
        ? [
            '',
            isEn ? 'Items:' : 'جزئیات ردیف‌ها:',
            ...receiptItems.map(
              (r, idx) =>
                `${idx + 1}. ${r.title}: ${formatNumberWithCommas(r.amountToman, !isEn)} ${currencyLabel}`
            ),
          ]
        : [];
    const text = isEn
      ? [
          `Official Payment Receipt — ${brandName}`,
          `Amount: ${formatNumberWithCommas(numericAmount, false)} ${currencyLabel} (${words})`,
          `Payer: ${payer}`,
          `Recipient: ${receiver}`,
          `Purpose: ${reason}`,
          `Method: ${method} | Ref: ${refCode} | Date: ${date}`,
          ...itemLines,
        ].join('\n')
      : [
          `رسید رسمی پرداخت — ${brandName}`,
          `مبلغ کل: ${formatNumberWithCommas(numericAmount, true)} تومان (${words})`,
          `پرداخت‌کننده: ${payer}`,
          `دریافت‌کننده: ${receiver}`,
          `بابت: ${reason}`,
          `روش پرداخت: ${method} | پیگیری: ${refCode} | تاریخ: ${date}`,
          ...itemLines,
        ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      showToast(isEn ? 'Receipt text copied!' : 'متن رسید با موفقیت کپی شد.');
    } catch {
      showToast(isEn ? 'Auto-copy blocked by browser.' : 'کپی خودکار پشتیبانی نشد.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 min-w-0 space-y-3">
        {/* Status strip */}
        {!isProOrUnlocked && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 px-3 py-2 text-[11px]">
            <span className="text-slate-600 dark:text-slate-300 font-semibold">
              {freeExportsRemaining > 0
                ? isEn
                  ? `Free clean exports remaining: ${freeExportsRemaining} of 2`
                  : `خروجی تمیز رایگان باقی‌مانده: ${formatLocaleDigits(freeExportsRemaining, 'fa')} از ۲`
                : isEn
                ? 'Free clean quota used — watermarked free export or unlock cleanly'
                : 'سهمیه رایگان بدون واترمارک تکمیل شد — خروجی واترمارک‌دار یا باز کردن نامحدود'}
            </span>
            <button
              type="button"
              onClick={() =>
                setCheckoutTarget({
                  type: 'single_tool',
                  id: 'receipt',
                  title: isEn ? 'Unlock Unlimited Clean Receipts' : 'خروجی نامحدود رسیدساز بدون واترمارک',
                  priceToman: 39000,
                })
              }
              className="font-extrabold text-[#0F1E3D] dark:text-amber-300 hover:underline cursor-pointer"
            >
              {isEn ? 'Unlock 39,000 Toman' : 'خرید تک‌ابزار (۳۹٬۰۰۰ تومان)'}
            </button>
          </div>
        )}

        {/* Vertical POS vs Blu-style Slip vs Horizontal Wide Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
            {isEn ? 'Receipt Layout Mode:' : 'قالب نمایش رسید:'}
          </span>
          <div className="inline-flex flex-wrap p-1 rounded-xl bg-slate-100 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-700 gap-1">
            <button
              type="button"
              onClick={() => setLayoutMode('vertical_pos')}
              data-testid="receipt-layout-pos"
              className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer ${
                isPos ? 'bg-[#0F1E3D] text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>{isEn ? 'POS Slip' : 'عمودی POS'}</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('blu_card')}
              data-testid="receipt-layout-blu"
              className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer ${
                isBlu ? 'bg-[#0F1E3D] text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>{isEn ? 'Blu Transfer Card' : 'کارت‌به‌کارت مینیمال'}</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('horizontal_a4')}
              data-testid="receipt-layout-a4"
              className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer ${
                layoutMode === 'horizontal_a4'
                  ? 'bg-[#0F1E3D] text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{isEn ? 'A4 Wide' : 'افقی A4'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {isEn ? 'Payer Name' : 'پرداخت‌کننده'}
            </label>
            <input
              type="text"
              value={payer}
              onChange={(e) => setPayer(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {isEn ? 'Recipient Name' : 'دریافت‌کننده'}
            </label>
            <input
              type="text"
              value={receiver}
              onChange={(e) => setReceiver(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {receiptItems.length > 0
                ? isEn
                  ? 'Total (Auto-summed from rows)'
                  : 'جمع کل (محاسبه خودکار از ردیف‌ها)'
                : isEn
                ? 'Amount (Toman)'
                : 'مبلغ (تومان)'}
            </label>
            <input
              type="text"
              disabled={receiptItems.length > 0}
              value={receiptItems.length > 0 ? String(numericAmount) : amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs text-slate-900 dark:text-white tabular-nums disabled:opacity-70"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {isEn ? 'Method & Date' : 'روش و تاریخ'}
            </label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-1/2 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-1/2 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs text-slate-900 dark:text-white tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {isEn ? 'Payment Purpose' : 'بابت (شرح پرداخت یا کالا)'}
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {isEn ? 'Tracking / Reference No.' : 'کد پیگیری / شماره مرجع'}
            </label>
            <input
              type="text"
              value={refCode}
              onChange={(e) => setRefCode(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs text-slate-900 dark:text-white tabular-nums"
            />
          </div>
        </div>

        {/* Dynamic Itemized Rows for Receipt Maker */}
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0D1322]/70 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
              {isEn
                ? 'Itemized Breakdown Rows (Optional)'
                : 'ردیف‌های جزئیات / اقلام رسید (اختیاری)'}
            </span>
            <button
              type="button"
              data-testid="receipt-add-row"
              onClick={addReceiptRow}
              className="min-h-[36px] px-2.5 py-1 rounded-xl border border-[#0F1E3D]/30 dark:border-blue-400/40 bg-white dark:bg-[#131B2E] text-[11px] font-bold text-[#0F1E3D] dark:text-blue-200 hover:border-[#0F1E3D] flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isEn ? 'Add Row / Item' : 'افزودن ردیف / اقلام'}</span>
            </button>
          </div>

          {receiptItems.length > 0 && (
            <div className="space-y-1.5 max-h-40 overflow-y-auto pe-1">
              {receiptItems.map((row) => (
                <div key={row.id} className="grid grid-cols-12 gap-1.5 items-center">
                  <input
                    type="text"
                    value={row.title}
                    onChange={(e) => updateReceiptRow(row.id, { title: e.target.value })}
                    placeholder={isEn ? 'Description' : 'شرح ردیف'}
                    className="col-span-7 bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-slate-900 dark:text-white"
                  />
                  <input
                    type="number"
                    min={0}
                    value={row.amountToman}
                    onChange={(e) =>
                      updateReceiptRow(row.id, { amountToman: Number(e.target.value) || 0 })
                    }
                    className="col-span-4 bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1.5 text-[11px] tabular-nums text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => removeReceiptRow(row.id)}
                    aria-label={isEn ? 'Remove row' : 'حذف ردیف'}
                    className="col-span-1 flex justify-center text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
          <button
            type="button"
            disabled={isExporting !== null}
            onClick={() => handleRequestExport('png')}
            data-testid="receipt-export-png-btn"
            className="min-h-[44px] btn-navy-tactile text-white py-2.5 px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-60"
          >
            {isExporting === 'png' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <ImageDown className="w-3.5 h-3.5" />
            )}
            <span>
              {isExporting === 'png'
                ? isEn
                  ? 'Preparing...'
                  : 'در حال آماده‌سازی...'
                : 'PNG'}
            </span>
          </button>
          <button
            type="button"
            disabled={isExporting !== null}
            onClick={() => handleRequestExport('jpg')}
            data-testid="receipt-export-jpg-btn"
            className="min-h-[44px] py-2.5 px-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] text-slate-800 dark:text-slate-100 hover:border-[#0F1E3D] flex items-center justify-center gap-1 cursor-pointer disabled:opacity-60"
          >
            {isExporting === 'jpg' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-600" />
            ) : (
              <ImageDown className="w-3.5 h-3.5 text-amber-600" />
            )}
            <span>
              {isExporting === 'jpg'
                ? isEn
                  ? 'Preparing...'
                  : 'در حال آماده‌سازی...'
                : 'JPG'}
            </span>
          </button>
          <button
            type="button"
            disabled={isExporting !== null}
            onClick={() => handleRequestExport('pdf')}
            data-testid="receipt-export-pdf-btn"
            className="min-h-[44px] py-2.5 px-2.5 rounded-xl text-xs font-semibold border border-[#0F1E3D]/30 dark:border-blue-400/40 text-[#0F1E3D] dark:text-blue-200 hover:bg-[#0F1E3D]/5 flex items-center justify-center gap-1 cursor-pointer disabled:opacity-60"
          >
            {isExporting === 'pdf' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>
              {isExporting === 'pdf'
                ? isEn
                  ? 'Preparing...'
                  : 'در حال آماده‌سازی...'
                : 'PDF'}
            </span>
          </button>
          <button
            type="button"
            disabled={isExporting !== null}
            onClick={() => handleRequestExport('docx')}
            data-testid="receipt-export-docx-btn"
            className="min-h-[44px] py-2.5 px-2.5 rounded-xl text-xs font-semibold border border-blue-200 dark:border-blue-800/70 bg-blue-50/70 dark:bg-blue-950/30 text-[#0F1E3D] dark:text-blue-200 flex items-center justify-center gap-1 cursor-pointer disabled:opacity-60"
          >
            {isExporting === 'docx' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileText className="w-3.5 h-3.5" />
            )}
            <span>
              {isExporting === 'docx'
                ? isEn
                  ? 'Preparing...'
                  : 'در حال آماده‌سازی...'
                : 'Word (.docx)'}
            </span>
          </button>
          <button
            type="button"
            disabled={isPrinting}
            onClick={handlePrintReceipt}
            data-testid="receipt-print-btn"
            className="min-h-[44px] py-2.5 px-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] flex items-center justify-center gap-1 cursor-pointer disabled:opacity-65"
          >
            {isPrinting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Printer className="w-3.5 h-3.5" />
            )}
            <span>
              {isPrinting
                ? isEn
                  ? 'Printing...'
                  : 'در حال آماده‌سازی چاپ...'
                : isEn
                  ? 'Print'
                  : 'چاپ مستقیم'}
            </span>
          </button>
          <button
            type="button"
            onClick={handleCopyText}
            className="min-h-[44px] py-2.5 px-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] flex items-center justify-center gap-1 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{isEn ? 'Copy Text' : 'کپی متن'}</span>
          </button>
        </div>

        {printFallbackOpen && (
          <div className="rounded-2xl border border-sky-300 dark:border-sky-800 bg-sky-50/90 dark:bg-sky-950/35 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-700 dark:text-slate-200 font-semibold">
              {isEn
                ? 'No printer or blocked iframe print? Save Print-Ready PDF directly or use Ctrl+P.'
                : 'در صورت نبود پرینتر یا محدودیت پیش‌نمایش، فایل PDF آماده چاپ را مستقیم ذخیره کنید.'}
            </span>
            <button
              type="button"
              onClick={() => handleRequestExport('pdf')}
              className="min-h-[36px] px-3 py-1 rounded-xl bg-[#0F1E3D] text-white font-bold cursor-pointer"
            >
              {isEn ? 'Save Print-Ready PDF' : 'ذخیره PDF آماده چاپ'}
            </button>
          </div>
        )}

        {/* Conversion Gate Prompt */}
        {showGateModal && (
          <div className="rounded-2xl border border-amber-300/70 bg-amber-50/90 dark:bg-amber-950/30 p-3.5 space-y-2.5">
            <div className="flex items-start gap-2">
              <Lock className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-800 dark:text-slate-100 leading-relaxed">
                {isEn
                  ? 'You used both free clean exports. Download a free watermarked slip or unlock unlimited clean exports for 39,000 Toman.'
                  : '۲ خروجی رایگان بدون واترمارک شما استفاده شده است. می‌توانید فایل را با واترمارک رایگان دریافت کنید یا تنها با ۳۹٬۰۰۰ تومان خروجی نامحدود تمیز بگیرید.'}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const kind = showGateModal;
                  setShowGateModal(null);
                  void runExport(kind, true);
                }}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {isEn ? 'Free Watermarked Export' : 'دریافت با واترمارک رایگان'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowGateModal(null);
                  setCheckoutTarget({
                    type: 'single_tool',
                    id: 'receipt',
                    title: isEn
                      ? 'Unlimited Clean Receipts (Remove Watermark)'
                      : 'حذف همیشگی واترمارک رسیدساز (تک‌ابزار)',
                    priceToman: 39000,
                  });
                }}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#0F1E3D] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5 text-amber-300" />
                <span>{isEn ? 'Remove Watermark — 39,000 T' : 'حذف واترمارک — ۳۹٬۰۰۰ تومان'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Crisp Receipt Preview (POS / Blu-style Neobank Slip / Horizontal A4) */}
      <div className="lg:col-span-5 min-w-0 flex justify-center">
        <div
          ref={cardRef}
          style={{ backgroundColor: isBlu ? '#f8fafc' : '#ffffff', color: '#0f172a' }}
          className={
            isBlu
              ? 'relative overflow-hidden w-full max-w-[330px] rounded-3xl border border-sky-200 p-5 space-y-3.5 shadow-md'
              : isPos
              ? 'relative overflow-hidden w-full max-w-[320px] rounded-2xl border border-slate-300 p-4 space-y-3 shadow-sm'
              : 'relative overflow-hidden w-full rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs'
          }
        >
          {forceWatermark && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-20 select-none"
            >
              <span className="-rotate-25 text-lg font-black tracking-widest text-slate-600">
                DESKOPLUS FREE DRAFT
              </span>
            </div>
          )}

          {isBlu ? (
            <>
              <div className="flex flex-col items-center text-center space-y-1.5 pb-2">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <span className="text-xs font-extrabold text-slate-800">
                  {isEn ? 'Transfer Confirmed' : 'انتقال وجه موفق'}
                </span>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  {date} · {refCode}
                </span>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-3 text-center">
                <div className="text-2xl font-black text-[#0F1E3D] tabular-nums">
                  {formatNumberWithCommas(numericAmount, !isEn)}{' '}
                  <span className="text-xs font-bold">{currencyLabel}</span>
                </div>
                <div className="text-[10px] text-slate-500 mt-1">{words}</div>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-3 space-y-2 text-[11px]">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">{isEn ? 'From' : 'مبدأ (پرداخت‌کننده)'}</span>
                  <span className="font-bold text-slate-800">{payer}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">{isEn ? 'To' : 'مقصد (دریافت‌کننده)'}</span>
                  <span className="font-bold text-slate-800">{receiver}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">{isEn ? 'Channel' : 'بستر پرداخت'}</span>
                  <span className="font-semibold text-slate-700">{method}</span>
                </div>
                <div className="pt-1.5 border-t border-slate-100">
                  <span className="text-slate-400">{isEn ? 'Purpose: ' : 'بابت: '}</span>
                  <span className="font-medium text-slate-700">{reason}</span>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-dashed border-slate-300 pb-2.5">
                <div>
                  <span className="text-xs font-extrabold text-[#0F1E3D] block">
                    {isEn ? 'Payment Receipt' : 'رسید پرداخت رسمی'}
                  </span>
                  <span className="text-[10px] text-slate-400 tabular-nums">
                    {refCode}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-slate-600 tabular-nums">{date}</span>
              </div>

              <div className="text-center py-2 bg-slate-50 rounded-xl border border-slate-100 px-2">
                <div className="text-xl font-extrabold text-[#0F1E3D] tabular-nums">
                  {formatNumberWithCommas(numericAmount, !isEn)} {currencyLabel}
                </div>
                <div className="text-[11px] text-slate-600 mt-0.5">{words}</div>
              </div>

              {isPos ? (
                <div className="space-y-1.5 text-[11px] pt-1 border-t border-dashed border-slate-300">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">{isEn ? 'Payer:' : 'پرداخت‌کننده:'}</span>
                    <span className="font-bold text-end">{payer}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">{isEn ? 'Recipient:' : 'دریافت‌کننده:'}</span>
                    <span className="font-bold text-end">{receiver}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">{isEn ? 'Method:' : 'روش:'}</span>
                    <span className="font-semibold text-end">{method}</span>
                  </div>
                  <div className="pt-1 border-t border-slate-100">
                    <span className="text-slate-500">{isEn ? 'Note: ' : 'بابت: '}</span>
                    <span className="font-medium">{reason}</span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-slate-100">
                  <div>
                    <span className="text-slate-500">{isEn ? 'From: ' : 'از طرف: '}</span>
                    <span className="font-bold">{payer}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">{isEn ? 'To: ' : 'به نام: '}</span>
                    <span className="font-bold">{receiver}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-500">{isEn ? 'Note: ' : 'بابت: '}</span>
                    <span>{reason}</span>
                  </div>
                </div>
              )}
            </>
          )}

          {receiptItems.length > 0 && (
            <div className="rounded-xl bg-white/90 border border-slate-200 p-2.5 space-y-1 text-[10px]">
              {receiptItems.map((row, idx) => (
                <div key={row.id} className="flex justify-between gap-2 tabular-nums">
                  <span className="truncate text-slate-600">
                    {formatLocaleDigits(idx + 1, lang)}. {row.title}
                  </span>
                  <span className="font-bold text-slate-800 shrink-0">
                    {formatNumberWithCommas(row.amountToman, !isEn)}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-dashed border-slate-300 flex items-center justify-between text-[10px] text-slate-400">
            <span>{method}</span>
            <span>{isEn ? 'deskoplus.ir' : 'سند ثبت شده در deskoplus.ir'}</span>
          </div>
        </div>
      </div>

      {isPrintActive &&
        typeof document !== 'undefined' &&
        createPortal(
          <div id="utility-print-portal" aria-hidden="true">
            <div
              style={{
                backgroundColor: '#ffffff',
                color: '#0f172a',
                width: isPos || isBlu ? '360px' : '720px',
                margin: '0 auto',
                padding: '24px',
                border: '1px solid #cbd5e1',
                borderRadius: '16px',
              }}
              dir={isEn ? 'ltr' : 'rtl'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed #94a3b8', paddingBottom: '10px', marginBottom: '12px' }}>
                <strong style={{ color: '#0F1E3D', fontSize: '15px' }}>
                  {isEn ? 'Official Payment Receipt' : 'رسید پرداخت رسمی'}
                </strong>
                <span style={{ fontSize: '12px', color: '#475569' }}>{date} · {refCode}</span>
              </div>
              <div style={{ textAlign: 'center', padding: '12px', backgroundColor: '#f8fafc', borderRadius: '12px', marginBottom: '12px' }}>
                <div style={{ fontSize: '20px', fontWeight: 900, color: '#0F1E3D' }}>
                  {formatNumberWithCommas(numericAmount, !isEn)} {currencyLabel}
                </div>
                <div style={{ fontSize: '11px', color: '#475569', marginTop: '4px' }}>{words}</div>
              </div>
              <div style={{ fontSize: '12px', lineHeight: 1.9 }}>
                <div><strong>{isEn ? 'Payer: ' : 'پرداخت‌کننده: '}</strong>{payer}</div>
                <div><strong>{isEn ? 'Recipient: ' : 'دریافت‌کننده: '}</strong>{receiver}</div>
                <div><strong>{isEn ? 'Method: ' : 'روش پرداخت: '}</strong>{method}</div>
                <div><strong>{isEn ? 'Purpose: ' : 'بابت: '}</strong>{reason}</div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export const QuickInvoiceTool: React.FC = () => {
  const {
    showToast,
    lang,
    user,
    hasActiveTier,
    canExportUtilityTool,
    recordFreeToolExport,
    setCheckoutTarget,
  } = useSanadino();
  const isEn = lang === 'en';
  const invoiceRef = useRef<HTMLDivElement | null>(null);

  const [layoutMode, setLayoutMode] = useState<InvoiceLayoutMode>('vertical_pos');
  const [freelancerMode, setFreelancerMode] = useState(true);
  const [sellerName, setSellerName] = useState(
    isEn ? 'Aria Web Studio (Freelancer)' : 'استودیو وب آریا (فریلنسر)'
  );
  const [buyerName, setBuyerName] = useState(
    isEn ? 'Pars Engineering Co.' : 'شرکت مهندسی پارس'
  );
  const [milestoneNote, setMilestoneNote] = useState(
    isEn ? '50% Advance Deposit · 50% on Delivery' : '۵۰٪ پیش‌پرداخت شروع کار · ۵۰٪ زمان تحویل نهایی'
  );
  const [vatPercent, setVatPercent] = useState(0);
  const [items, setItems] = useState<InvoiceLineItem[]>([
    {
      id: '1',
      title: isEn ? 'Custom Website Design & Dev' : 'طراحی و پیاده‌سازی سایت اختصاصی',
      quantity: 1,
      unitPriceToman: 22000000,
      discountToman: 2000000,
    },
    {
      id: '2',
      title: isEn ? 'Cloud Hosting & .ir Domain Setup' : 'خرید هاست ابری و ثبت دامنه',
      quantity: 1,
      unitPriceToman: 3500000,
      discountToman: 0,
    },
  ]);

  const [showGateModal, setShowGateModal] = useState<null | 'png' | 'jpg' | 'pdf' | 'docx'>(null);
  const [forceWatermark, setForceWatermark] = useState(false);
  const [isExporting, setIsExporting] = useState<null | 'png' | 'jpg' | 'pdf' | 'docx'>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isPrintActive, setIsPrintActive] = useState(false);
  const [printFallbackOpen, setPrintFallbackOpen] = useState(false);

  useEffect(() => {
    const onAfterPrint = () => {
      setIsPrinting(false);
      setIsPrintActive(false);
      if (document.documentElement.dataset.activePrintPortal === 'utility') {
        delete document.documentElement.dataset.activePrintPortal;
      }
    };
    window.addEventListener('afterprint', onAfterPrint);
    return () => window.removeEventListener('afterprint', onAfterPrint);
  }, []);

  const totals = calculateInvoiceTotals(items, vatPercent, 0);
  const isPos = layoutMode === 'vertical_pos';

  const isProOrUnlocked = hasActiveTier('pro') || Boolean(user?.unlockedToolExports?.includes('invoice'));
  const freeExportsRemaining = Math.max(0, 2 - (user?.freeToolExportsUsed ?? 0));

  const addItem = (preset?: { titleFa: string; titleEn: string; price: number }) => {
    setItems((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${prev.length}`,
        title: preset ? (isEn ? preset.titleEn : preset.titleFa) : isEn ? 'New item or service' : 'کالا یا خدمت جدید',
        quantity: 1,
        unitPriceToman: preset ? preset.price : 1500000,
        discountToman: 0,
      },
    ]);
  };

  const updateItem = (id: string, patch: Partial<InvoiceLineItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const runExport = async (kind: 'png' | 'jpg' | 'pdf' | 'docx', withWatermark: boolean) => {
    if (kind !== 'docx' && !invoiceRef.current) return;
    setIsExporting(kind);
    setForceWatermark(withWatermark);
    await new Promise((r) => setTimeout(r, 50));
    try {
      const logicalWidthPx = invoiceRef.current?.offsetWidth || (isPos ? 330 : 660);
      if (kind === 'png') {
        await downloadElementAsPng(invoiceRef.current!, 'deskoplus-invoice.png', false, {
          logicalWidthPx,
        });
        showToast(isEn ? 'Invoice PNG saved!' : 'تصویر PNG فاکتور رسمی ذخیره شد.');
      } else if (kind === 'jpg') {
        await downloadElementAsJpg(invoiceRef.current!, 'deskoplus-invoice.jpg', false, {
          logicalWidthPx,
        });
        showToast(isEn ? 'Invoice JPG saved!' : 'تصویر JPG فاکتور رسمی ذخیره شد.');
      } else if (kind === 'pdf') {
        await downloadElementAsPdf(
          invoiceRef.current!,
          'deskoplus-invoice.pdf',
          isPos ? 'A5' : 'A4',
          'portrait',
          undefined,
          false,
          { logicalWidthPx }
        );
        showToast(isEn ? 'Invoice PDF downloaded!' : 'فایل PDF فاکتور دانلود شد.');
      } else {
        await downloadInvoiceAsDocx({
          sellerName,
          buyerName,
          vatPercent,
          subtotal: totals.subtotal,
          discountTotal: totals.totalItemDiscounts + totals.extraDiscount,
          vatAmount: totals.vatAmount,
          grandTotal: totals.grandTotal,
          milestoneNote: freelancerMode ? milestoneNote : undefined,
          items,
          lang,
          filename: 'deskoplus-invoice.docx',
        });
        showToast(isEn ? 'Invoice Word (.docx) downloaded!' : 'فایل Word (.docx) فاکتور دانلود شد.');
      }
      if (!withWatermark && !isProOrUnlocked) {
        recordFreeToolExport();
      }
    } catch {
      showToast(isEn ? 'Export failed; please retry.' : 'خطا در خروجی فایل؛ لطفاً مجدد تلاش کنید.');
    } finally {
      setForceWatermark(false);
      setIsExporting(null);
    }
  };

  const handleRequestExport = (kind: 'png' | 'jpg' | 'pdf' | 'docx') => {
    if (canExportUtilityTool('invoice')) {
      void runExport(kind, false);
    } else {
      setShowGateModal(kind);
    }
  };

  const handlePrintInvoice = () => {
    setIsPrinting(true);
    setIsPrintActive(true);
    document.documentElement.dataset.activePrintPortal = 'utility';
    const styleId = 'deskoplus-dynamic-page-style';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `@media print { @page { size: ${isPos ? 'A5' : 'A4'} portrait; margin: 5mm; } }`;

    window.setTimeout(() => {
      try {
        window.print();
        showToast(
          isEn
            ? 'System print dialog triggered. Select your printer or Save as PDF.'
            : 'فرمان چاپ سیستمی ارسال شد؛ پرینتر یا گزینه Save as PDF را انتخاب کنید.'
        );
      } catch {
        showToast(
          isEn
            ? 'Direct printing was blocked in this preview — save Print-Ready PDF below.'
            : 'پنجره چاپ مستقیم در این پیش‌نمایش محدود است؛ PDF آماده چاپ را ذخیره کنید.'
        );
      } finally {
        setPrintFallbackOpen(true);
        window.setTimeout(() => {
          setIsPrinting(false);
          setIsPrintActive(false);
          if (document.documentElement.dataset.activePrintPortal === 'utility') {
            delete document.documentElement.dataset.activePrintPortal;
          }
        }, 1800);
      }
    }, 90);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 min-w-0 space-y-3">
        {!isProOrUnlocked && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 px-3 py-2 text-[11px]">
            <span className="text-slate-600 dark:text-slate-300 font-semibold">
              {freeExportsRemaining > 0
                ? isEn
                  ? `Free clean exports remaining: ${freeExportsRemaining} of 2`
                  : `خروجی تمیز رایگان باقی‌مانده: ${formatLocaleDigits(freeExportsRemaining, 'fa')} از ۲`
                : isEn
                ? 'Free clean quota used — watermarked free export or unlock cleanly'
                : 'سهمیه رایگان بدون واترمارک تکمیل شد — خروجی واترمارک‌دار یا باز کردن نامحدود'}
            </span>
            <button
              type="button"
              onClick={() =>
                setCheckoutTarget({
                  type: 'single_tool',
                  id: 'invoice',
                  title: isEn ? 'Unlock Unlimited Clean Invoices' : 'خروجی نامحدود فاکتورساز بدون واترمارک',
                  priceToman: 39000,
                })
              }
              className="font-extrabold text-[#0F1E3D] dark:text-amber-300 hover:underline cursor-pointer"
            >
              {isEn ? 'Unlock 39,000 Toman' : 'خرید تک‌ابزار (۳۹٬۰۰۰ تومان)'}
            </button>
          </div>
        )}

        {/* Layout + Freelancer Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setFreelancerMode((prev) => !prev)}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              freelancerMode
                ? 'border-blue-300 bg-blue-50/80 dark:bg-blue-950/40 text-blue-800 dark:text-blue-200'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>
              {isEn ? 'Freelancer Presets & Milestones' : 'حالت فریلنسری (خدمات و پیش‌پرداخت)'}
            </span>
          </button>

          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setLayoutMode('vertical_pos')}
              data-testid="invoice-layout-pos"
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                isPos ? 'bg-[#0F1E3D] text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>{isEn ? 'Compact POS' : 'عمودی فشرده'}</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('horizontal_a4')}
              data-testid="invoice-layout-a4"
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                !isPos ? 'bg-[#0F1E3D] text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{isEn ? 'A4 Official' : 'استاندارد A4'}</span>
            </button>
          </div>
        </div>

        {/* One-click Freelancer Service Presets */}
        {freelancerMode && (
          <div className="rounded-2xl border border-blue-200/70 dark:border-blue-900/50 bg-blue-50/40 dark:bg-blue-950/20 p-2.5 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 me-1">
                {isEn ? 'Quick Add Service:' : 'افزودن سریع خدمت فریلنسری:'}
              </span>
              {FREELANCER_SERVICE_PRESETS.map((preset, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => addItem(preset)}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] cursor-pointer"
                >
                  + {isEn ? preset.titleEn : preset.titleFa.split(' (')[0]}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={milestoneNote}
              onChange={(e) => setMilestoneNote(e.target.value)}
              placeholder={isEn ? 'Payment milestone / deposit terms' : 'شرایط پیش‌پرداخت و تسویه مرحله‌ای...'}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] px-3 py-1.5 text-[11px] text-slate-800 dark:text-slate-100"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
            <input
              type="text"
              aria-label={isEn ? 'Seller / Freelancer Name' : 'نام فروشنده یا فریلنسر'}
              value={sellerName}
              onChange={(e) => setSellerName(e.target.value)}
              placeholder={isEn ? 'Seller Name' : 'نام فروشنده / مجری'}
              className="min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              aria-label={isEn ? 'Buyer / Client Name' : 'نام خریدار یا کارفرما'}
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              placeholder={isEn ? 'Buyer Name' : 'نام خریدار / کارفرما'}
              className="min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs text-slate-900 dark:text-white"
            />
            <div className="min-h-[42px] flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs">
              <span className="text-slate-500 shrink-0">
                {isEn ? 'VAT %:' : 'ارزش افزوده٪:'}
              </span>
              <input
                type="number"
                aria-label={isEn ? 'VAT Percent' : 'درصد ارزش افزوده'}
                min={0}
                max={30}
                value={vatPercent}
                onChange={(e) => setVatPercent(Number(e.target.value) || 0)}
                className="w-full bg-transparent text-slate-900 dark:text-white font-bold tabular-nums focus:outline-none"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => addItem()}
            className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold border border-[#0F1E3D]/30 dark:border-blue-400/40 bg-white dark:bg-[#0E1525] text-[#0F1E3D] dark:text-blue-200 hover:border-[#0F1E3D] flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isEn ? 'Add Row' : 'افزودن ردیف'}</span>
          </button>
        </div>

        {/* Editable Line Items */}
        <div className="space-y-2 max-h-48 overflow-y-auto pe-1">
          {items.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-12 gap-1.5 items-center bg-slate-50/80 dark:bg-[#0D1322] p-2 rounded-xl border border-slate-200/70 dark:border-slate-800"
            >
              <input
                type="text"
                aria-label={isEn ? 'Item Description' : 'شرح کالا یا خدمت'}
                value={item.title}
                onChange={(e) => updateItem(item.id, { title: e.target.value })}
                className="col-span-5 bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-slate-900 dark:text-white"
              />
              <input
                type="number"
                aria-label={isEn ? 'Qty' : 'تعداد'}
                min={1}
                value={item.quantity}
                onChange={(e) => updateItem(item.id, { quantity: Number(e.target.value) || 1 })}
                className="col-span-2 bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700 rounded-lg px-1.5 py-1.5 text-[11px] text-center tabular-nums text-slate-900 dark:text-white"
              />
              <input
                type="number"
                aria-label={isEn ? 'Unit Price' : 'مبلغ واحد'}
                min={0}
                value={item.unitPriceToman}
                onChange={(e) =>
                  updateItem(item.id, { unitPriceToman: Number(e.target.value) || 0 })
                }
                className="col-span-4 bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1.5 text-[11px] tabular-nums text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                aria-label={isEn ? 'Remove row' : 'حذف ردیف'}
                className="col-span-1 flex justify-center text-slate-400 hover:text-rose-600 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 pt-1">
          <button
            type="button"
            disabled={isExporting !== null}
            onClick={() => handleRequestExport('png')}
            data-testid="invoice-export-png-btn"
            className="min-h-[44px] btn-navy-tactile text-white py-2.5 px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-60"
          >
            {isExporting === 'png' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <ImageDown className="w-3.5 h-3.5" />
            )}
            <span>
              {isExporting === 'png'
                ? isEn
                  ? 'Preparing...'
                  : 'در حال آماده‌سازی...'
                : 'PNG'}
            </span>
          </button>
          <button
            type="button"
            disabled={isExporting !== null}
            onClick={() => handleRequestExport('jpg')}
            data-testid="invoice-export-jpg-btn"
            className="min-h-[44px] py-2.5 px-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] text-slate-800 dark:text-slate-100 hover:border-[#0F1E3D] flex items-center justify-center gap-1 cursor-pointer disabled:opacity-60"
          >
            {isExporting === 'jpg' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-600" />
            ) : (
              <ImageDown className="w-3.5 h-3.5 text-amber-600" />
            )}
            <span>
              {isExporting === 'jpg'
                ? isEn
                  ? 'Preparing...'
                  : 'در حال آماده‌سازی...'
                : 'JPG'}
            </span>
          </button>
          <button
            type="button"
            disabled={isExporting !== null}
            onClick={() => handleRequestExport('pdf')}
            data-testid="invoice-export-pdf-btn"
            className="min-h-[44px] py-2.5 px-2.5 rounded-xl text-xs font-semibold border border-[#0F1E3D]/30 dark:border-blue-400/40 text-[#0F1E3D] dark:text-blue-200 hover:bg-[#0F1E3D]/5 flex items-center justify-center gap-1 cursor-pointer disabled:opacity-60"
          >
            {isExporting === 'pdf' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>
              {isExporting === 'pdf'
                ? isEn
                  ? 'Preparing...'
                  : 'در حال آماده‌سازی...'
                : 'PDF'}
            </span>
          </button>
          <button
            type="button"
            disabled={isExporting !== null}
            onClick={() => handleRequestExport('docx')}
            data-testid="invoice-export-docx-btn"
            className="min-h-[44px] py-2.5 px-2.5 rounded-xl text-xs font-semibold border border-blue-200 dark:border-blue-800/70 bg-blue-50/70 dark:bg-blue-950/30 text-[#0F1E3D] dark:text-blue-200 flex items-center justify-center gap-1 cursor-pointer disabled:opacity-60"
          >
            {isExporting === 'docx' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileText className="w-3.5 h-3.5" />
            )}
            <span>
              {isExporting === 'docx'
                ? isEn
                  ? 'Preparing...'
                  : 'در حال آماده‌سازی...'
                : 'Word'}
            </span>
          </button>
          <button
            type="button"
            disabled={isPrinting}
            onClick={handlePrintInvoice}
            data-testid="invoice-print-btn"
            className="col-span-2 sm:col-span-1 min-h-[44px] py-2.5 px-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] flex items-center justify-center gap-1 cursor-pointer disabled:opacity-65"
          >
            {isPrinting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Printer className="w-3.5 h-3.5" />
            )}
            <span>
              {isPrinting
                ? isEn
                  ? 'Printing...'
                  : 'در حال چاپ...'
                : isEn
                  ? 'Print'
                  : 'چاپ'}
            </span>
          </button>
        </div>

        {printFallbackOpen && (
          <div className="rounded-2xl border border-sky-300 dark:border-sky-800 bg-sky-50/90 dark:bg-sky-950/35 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-700 dark:text-slate-200 font-semibold">
              {isEn
                ? 'No printer or blocked iframe print? Save Print-Ready PDF directly or use Ctrl+P.'
                : 'در صورت نبود پرینتر یا محدودیت پیش‌نمایش، فایل PDF آماده چاپ را مستقیم ذخیره کنید.'}
            </span>
            <button
              type="button"
              onClick={() => handleRequestExport('pdf')}
              className="min-h-[36px] px-3 py-1 rounded-xl bg-[#0F1E3D] text-white font-bold cursor-pointer"
            >
              {isEn ? 'Save Print-Ready PDF' : 'ذخیره PDF آماده چاپ'}
            </button>
          </div>
        )}

        {showGateModal && (
          <div className="rounded-2xl border border-amber-300/70 bg-amber-50/90 dark:bg-amber-950/30 p-3.5 space-y-2.5">
            <div className="flex items-start gap-2">
              <Lock className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-800 dark:text-slate-100 leading-relaxed">
                {isEn
                  ? 'You used both free clean exports. Download with a free watermark or unlock unlimited clean invoices for 39,000 Toman.'
                  : '۲ خروجی تمیز رایگان استفاده شد. می‌توانید فاکتور را با واترمارک رایگان ذخیره کنید یا با ۳۹٬۰۰۰ تومان برای همیشه نامحدود خروجی تمیز بگیرید.'}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const kind = showGateModal;
                  setShowGateModal(null);
                  void runExport(kind, true);
                }}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {isEn ? 'Free Watermarked Export' : 'خروجی با واترمارک رایگان'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowGateModal(null);
                  setCheckoutTarget({
                    type: 'single_tool',
                    id: 'invoice',
                    title: isEn
                      ? 'Unlimited Clean Invoices (Remove Watermark)'
                      : 'حذف همیشگی واترمارک فاکتورساز (تک‌ابزار)',
                    priceToman: 39000,
                  });
                }}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#0F1E3D] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5 text-amber-300" />
                <span>{isEn ? 'Remove Watermark — 39,000 T' : 'حذف واترمارک — ۳۹٬۰۰۰ تومان'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Crisp Exportable Invoice Summary (POS Thermal vs Official Wide) */}
      <div className="lg:col-span-5 min-w-0 flex justify-center">
        <div
          ref={invoiceRef}
          style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
          className={
            isPos
              ? 'relative overflow-hidden w-full max-w-[330px] rounded-2xl border border-slate-300 p-4 text-xs space-y-2.5 shadow-sm'
              : 'relative overflow-hidden w-full rounded-2xl border border-slate-200 p-5 text-xs space-y-3 shadow-xs'
          }
        >
          {forceWatermark && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-20 select-none"
            >
              <span className="-rotate-25 text-lg font-black tracking-widest text-slate-600">
                DESKOPLUS FREE DRAFT
              </span>
            </div>
          )}

          <div className="flex items-center justify-between border-b border-dashed border-slate-300 pb-2.5 gap-2">
            <span className="font-bold text-[#0F1E3D] truncate">
              {isEn ? sellerName : `صورت‌حساب: ${sellerName}`}
            </span>
            <span className="text-[11px] text-slate-600 shrink-0">
              {isEn ? `To: ${buyerName}` : `کارفرما: ${buyerName}`}
            </span>
          </div>

          <div className="space-y-1.5 text-[11px]">
            {items.map((it, i) => (
              <div
                key={it.id}
                className="flex justify-between gap-2 pb-1 border-b border-slate-100 tabular-nums"
              >
                <span className="truncate">
                  {formatLocaleDigits(i + 1, lang)}. {it.title} (×
                  {formatLocaleDigits(it.quantity, lang)})
                </span>
                <span className="font-semibold shrink-0">
                  {formatNumberWithCommas(
                    Math.max(0, it.quantity * it.unitPriceToman - it.discountToman),
                    !isEn
                  )}{' '}
                  {isEn ? 'T' : 'ت'}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1 text-[11px] tabular-nums text-slate-600">
            <div className="flex justify-between">
              <span>{isEn ? 'Subtotal:' : 'جمع جزء:'}</span>
              <span>{formatNumberWithCommas(totals.subtotal, !isEn)}</span>
            </div>
            {totals.totalItemDiscounts + totals.extraDiscount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>{isEn ? 'Discount:' : 'تخفیف اعمال‌شده:'}</span>
                <span>
                  -{formatNumberWithCommas(totals.totalItemDiscounts + totals.extraDiscount, !isEn)}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span>
                {isEn
                  ? `VAT (${vatPercent}%):`
                  : `ارزش افزوده (${formatLocaleDigits(vatPercent, 'fa')}٪):`}
              </span>
              <span>{formatNumberWithCommas(totals.vatAmount, !isEn)}</span>
            </div>
          </div>

          <div className="pt-2 border-t border-dashed border-slate-300 flex items-center justify-between text-xs font-extrabold text-[#0F1E3D] tabular-nums">
            <span>{isEn ? 'Grand Total:' : 'مبلغ قابل پرداخت:'}</span>
            <span>
              {formatNumberWithCommas(totals.grandTotal, !isEn)}{' '}
              {isEn ? 'Toman' : 'تومان'}
            </span>
          </div>

          {freelancerMode && milestoneNote.trim() && (
            <div className="rounded-lg bg-slate-50 border border-slate-200/80 px-2.5 py-1.5 text-[10px] text-slate-600">
              <strong className="text-slate-800">{isEn ? 'Payment Terms: ' : 'نحوه تسویه: '}</strong>
              {milestoneNote}
            </div>
          )}

          <div className="text-[10px] text-slate-400 text-center pt-1">
            {isEn
              ? 'Official document prepared on deskoplus.ir'
              : 'سند رسمی تنظیم شده در deskoplus.ir'}
          </div>
        </div>
      </div>

      {isPrintActive &&
        typeof document !== 'undefined' &&
        createPortal(
          <div id="utility-print-portal" aria-hidden="true">
            <div
              style={{
                backgroundColor: '#ffffff',
                color: '#0f172a',
                width: isPos ? '360px' : '720px',
                margin: '0 auto',
                padding: '24px',
                border: '1px solid #cbd5e1',
                borderRadius: '16px',
              }}
              dir={isEn ? 'ltr' : 'rtl'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed #94a3b8', paddingBottom: '10px', marginBottom: '12px' }}>
                <strong style={{ color: '#0F1E3D', fontSize: '15px' }}>
                  {isEn ? sellerName : `صورت‌حساب: ${sellerName}`}
                </strong>
                <span style={{ fontSize: '12px', color: '#475569' }}>
                  {isEn ? `Client: ${buyerName}` : `کارفرما: ${buyerName}`}
                </span>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', marginBottom: '12px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f1f5f9' }}>
                    <th style={{ textAlign: isEn ? 'left' : 'right', padding: '6px 8px' }}>{isEn ? 'Item' : 'شرح'}</th>
                    <th style={{ textAlign: 'center', padding: '6px 8px' }}>{isEn ? 'Qty' : 'تعداد'}</th>
                    <th style={{ textAlign: isEn ? 'right' : 'left', padding: '6px 8px' }}>{isEn ? 'Total' : 'مبلغ کل'}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((it, idx) => (
                    <tr key={it.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '6px 8px' }}>{formatLocaleDigits(idx + 1, lang)}. {it.title}</td>
                      <td style={{ textAlign: 'center', padding: '6px 8px' }}>{formatLocaleDigits(it.quantity, lang)}</td>
                      <td style={{ textAlign: isEn ? 'right' : 'left', padding: '6px 8px', fontWeight: 700 }}>
                        {formatNumberWithCommas(Math.max(0, it.quantity * it.unitPriceToman - it.discountToman), !isEn)} {isEn ? 'T' : 'ت'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ borderTop: '1px dashed #94a3b8', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '14px', color: '#0F1E3D' }}>
                <span>{isEn ? 'Grand Total Payable' : 'مبلغ قابل پرداخت'}</span>
                <span>{formatNumberWithCommas(totals.grandTotal, !isEn)} {isEn ? 'Toman' : 'تومان'}</span>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

