import React, { useRef, useState } from 'react';
import {
  Copy,
  Download,
  ImageDown,
  LayoutGrid,
  Plus,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { DESKOPLUS_LOGO_URL } from '../../data/defaultData';
import { useSanadino } from '../../context/SanadinoContext';
import { calculateInvoiceTotals, InvoiceLineItem } from '../../utils/calculators';
import { downloadElementAsPdf, downloadElementAsPng } from '../../utils/exporters';
import {
  formatLocaleDigits,
  formatNumberWithCommas,
  normalizeDigits,
  numberToEnglishWords,
  numberToPersianWords,
} from '../../utils/numberToPersianWords';

type SlipLayoutMode = 'vertical_pos' | 'horizontal_a4';

export const QuickReceiptTool: React.FC = () => {
  const { showToast, settings, lang } = useSanadino();
  const isEn = lang === 'en';
  const cardRef = useRef<HTMLDivElement | null>(null);

  const [layoutMode, setLayoutMode] = useState<SlipLayoutMode>('vertical_pos');
  const [payer, setPayer] = useState(isEn ? 'Reza Mohammadi' : 'رضا محمدی');
  const [receiver, setReceiver] = useState(isEn ? 'Ava Store' : 'فروشگاه آوا');
  const [amount, setAmount] = useState('25000000');
  const [reason, setReason] = useState(
    isEn ? 'Settlement for goods & technical services' : 'تسویه بابت خرید کالا و خدمات فنی'
  );
  const [date, setDate] = useState(isEn ? '2026/04/14' : '۱۴۰۵/۰۱/۲۵');
  const [method, setMethod] = useState(isEn ? 'Wire / IBAN' : 'کارت به کارت / شبا');

  const brandName =
    isEn && settings.siteTitle === 'دسکو پلاس' ? 'DeskoPlus' : settings.siteTitle;
  const logoSrc = settings.logoDataUrl || DESKOPLUS_LOGO_URL;

  const numericAmount = Number(normalizeDigits(amount).replace(/[^\d]/g, '')) || 0;
  const words = isEn
    ? numberToEnglishWords(numericAmount, 'toman')
    : numberToPersianWords(numericAmount, 'toman');

  const currencyLabel = isEn ? 'Toman' : 'تومان';
  const isPos = layoutMode === 'vertical_pos';

  const handleCopyText = async () => {
    const text = isEn
      ? [
          `Official Payment Receipt — ${brandName}`,
          `Amount: ${formatNumberWithCommas(numericAmount, false)} ${currencyLabel} (${words})`,
          `Payer: ${payer}`,
          `Recipient: ${receiver}`,
          `Purpose: ${reason}`,
          `Method: ${method} | Date: ${date}`,
        ].join('\n')
      : [
          `رسید رسمی پرداخت — ${brandName}`,
          `مبلغ: ${formatNumberWithCommas(numericAmount, true)} تومان (${words})`,
          `پرداخت‌کننده: ${payer}`,
          `دریافت‌کننده: ${receiver}`,
          `بابت: ${reason}`,
          `روش پرداخت: ${method} | تاریخ: ${date}`,
        ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      showToast(isEn ? 'Receipt text copied!' : 'متن رسید با موفقیت کپی شد.');
    } catch {
      showToast(isEn ? 'Auto-copy blocked by browser.' : 'کپی خودکار پشتیبانی نشد.');
    }
  };

  const handleSavePng = async () => {
    if (!cardRef.current) return;
    await downloadElementAsPng(cardRef.current, 'deskoplus-receipt.png');
    showToast(isEn ? 'Receipt PNG saved!' : 'تصویر رسید در گالری ذخیره شد.');
  };

  const handleSavePdf = async () => {
    if (!cardRef.current) return;
    await downloadElementAsPdf(
      cardRef.current,
      'deskoplus-receipt.pdf',
      isPos ? 'A5' : 'A4',
      'portrait'
    );
    showToast(isEn ? 'Receipt PDF downloaded!' : 'فایل PDF رسید دانلود شد.');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 space-y-3">
        {/* Vertical POS vs Horizontal Wide Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
            {isEn ? 'Receipt Layout Mode:' : 'قالب نمایش رسید:'}
          </span>
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setLayoutMode('vertical_pos')}
              data-testid="receipt-layout-pos"
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                isPos ? 'bg-[#0F1E3D] text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>{isEn ? 'Vertical POS (Compact)' : 'عمودی POS (فشرده)'}</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('horizontal_a4')}
              data-testid="receipt-layout-a4"
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                !isPos ? 'bg-[#0F1E3D] text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{isEn ? 'Horizontal / A4 Wide' : 'افقی / سایز A4'}</span>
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
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs text-slate-900 dark:text-white"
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
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {isEn ? 'Amount (Toman)' : 'مبلغ (تومان)'}
            </label>
            <input
              type="text"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs text-slate-900 dark:text-white tabular-nums"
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
                className="w-1/2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-1/2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs text-slate-900 dark:text-white tabular-nums"
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {isEn ? 'Payment Purpose' : 'بابت (شرح پرداخت یا کالا)'}
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          <button
            type="button"
            onClick={handleCopyText}
            className="py-2.5 px-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0F1E3D] flex items-center justify-center gap-1 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{isEn ? 'Copy Text' : 'کپی متن'}</span>
          </button>
          <button
            type="button"
            onClick={handleSavePng}
            className="btn-navy-tactile text-white py-2.5 px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
          >
            <ImageDown className="w-3.5 h-3.5" />
            <span>{isEn ? 'Save PNG' : 'تصویر'}</span>
          </button>
          <button
            type="button"
            onClick={handleSavePdf}
            className="py-2.5 px-2.5 rounded-xl text-xs font-semibold border border-[#0F1E3D]/30 dark:border-blue-400/40 text-[#0F1E3D] dark:text-blue-200 hover:bg-[#0F1E3D]/5 flex items-center justify-center gap-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PDF</span>
          </button>
        </div>
      </div>

      {/* Crisp Receipt Preview (Vertical POS Thermal Slip OR Horizontal Wide Card) */}
      <div className="lg:col-span-5 flex justify-center">
        <div
          ref={cardRef}
          style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
          className={
            isPos
              ? 'w-full max-w-[320px] rounded-2xl border border-slate-300 p-4 space-y-3 shadow-sm'
              : 'w-full rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs'
          }
        >
          <div className="flex items-center justify-between border-b border-dashed border-slate-300 pb-2.5">
            <div className="flex items-center gap-2">
              <img
                src={logoSrc}
                alt={brandName}
                referrerPolicy="no-referrer"
                className="w-7 h-7 object-contain rounded-md border border-slate-200 p-0.5"
              />
              <div>
                <span className="text-xs font-extrabold text-[#0F1E3D] block">
                  {isEn ? 'Payment Receipt' : 'رسید پرداخت رسمی'}
                </span>
                <span className="text-[10px] text-slate-400">{brandName}</span>
              </div>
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

          <div className="pt-2 border-t border-dashed border-slate-300 flex items-center justify-between text-[10px] text-slate-400">
            <span>{method}</span>
            <span>{brandName} · deskoplus.ir</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const QuickInvoiceTool: React.FC = () => {
  const { showToast, settings, lang } = useSanadino();
  const isEn = lang === 'en';
  const invoiceRef = useRef<HTMLDivElement | null>(null);

  const [layoutMode, setLayoutMode] = useState<SlipLayoutMode>('vertical_pos');
  const [sellerName, setSellerName] = useState(
    isEn ? 'Ava Tech Supplies' : 'فروشگاه تجهیزات آوا'
  );
  const [buyerName, setBuyerName] = useState(
    isEn ? 'Pars Engineering Co.' : 'شرکت مهندسی پارس'
  );
  const [vatPercent, setVatPercent] = useState(10);
  const [items, setItems] = useState<InvoiceLineItem[]>([
    {
      id: '1',
      title: isEn ? 'Web Platform Development' : 'طراحی و پیاده‌سازی وب‌سایت',
      quantity: 1,
      unitPriceToman: 18000000,
      discountToman: 1000000,
    },
    {
      id: '2',
      title: isEn ? 'Monthly Support Retainer' : 'پشتیبانی و نگهداری ماهانه',
      quantity: 2,
      unitPriceToman: 3500000,
      discountToman: 0,
    },
  ]);

  const brandName =
    isEn && settings.siteTitle === 'دسکو پلاس' ? 'DeskoPlus' : settings.siteTitle;
  const logoSrc = settings.logoDataUrl || DESKOPLUS_LOGO_URL;
  const totals = calculateInvoiceTotals(items, vatPercent, 0);
  const isPos = layoutMode === 'vertical_pos';

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        title: isEn ? 'New item or service' : 'کالا یا خدمت جدید',
        quantity: 1,
        unitPriceToman: 1000000,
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

  const handleSavePng = async () => {
    if (!invoiceRef.current) return;
    await downloadElementAsPng(invoiceRef.current, 'deskoplus-invoice.png');
    showToast(isEn ? 'Invoice PNG saved!' : 'تصویر فاکتور رسمی دانلود شد.');
  };

  const handleSavePdf = async () => {
    if (!invoiceRef.current) return;
    await downloadElementAsPdf(
      invoiceRef.current,
      'deskoplus-invoice.pdf',
      isPos ? 'A5' : 'A4',
      'portrait'
    );
    showToast(isEn ? 'Invoice PDF downloaded!' : 'فایل PDF فاکتور دانلود شد.');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 space-y-3">
        {/* Vertical POS vs A4 Wide Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
            {isEn ? 'Invoice Layout:' : 'قالب فاکتور:'}
          </span>
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setLayoutMode('vertical_pos')}
              data-testid="invoice-layout-pos"
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                isPos ? 'bg-[#0F1E3D] text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>{isEn ? 'Vertical POS (Compact)' : 'عمودی POS (فشرده)'}</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('horizontal_a4')}
              data-testid="invoice-layout-a4"
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                !isPos ? 'bg-[#0F1E3D] text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{isEn ? 'A4 Wide Official' : 'افقی / استاندارد A4'}</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
            <input
              type="text"
              aria-label={isEn ? 'Seller Name' : 'نام فروشنده'}
              value={sellerName}
              onChange={(e) => setSellerName(e.target.value)}
              placeholder={isEn ? 'Seller Name' : 'نام فروشنده'}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              aria-label={isEn ? 'Buyer Name' : 'نام خریدار'}
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              placeholder={isEn ? 'Buyer Name' : 'نام خریدار'}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs text-slate-900 dark:text-white"
            />
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs">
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
            onClick={addItem}
            className="px-3 py-2 rounded-xl text-xs font-semibold border border-[#0F1E3D]/30 dark:border-blue-400/40 bg-white dark:bg-[#0E1525] text-[#0F1E3D] dark:text-blue-200 hover:border-[#0F1E3D] flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isEn ? 'Row' : 'ردیف'}</span>
          </button>
        </div>

        {/* Editable Line Items */}
        <div className="space-y-2 max-h-44 overflow-y-auto pe-1">
          {items.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-12 gap-1.5 items-center bg-slate-50/80 dark:bg-[#0D1322] p-2 rounded-xl border border-slate-200/70 dark:border-slate-800"
            >
              <input
                type="text"
                aria-label={isEn ? 'Item Description' : 'شرح کالا'}
                value={item.title}
                onChange={(e) => updateItem(item.id, { title: e.target.value })}
                className="col-span-5 bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-900 dark:text-white"
              />
              <input
                type="number"
                aria-label={isEn ? 'Qty' : 'تعداد'}
                min={1}
                value={item.quantity}
                onChange={(e) => updateItem(item.id, { quantity: Number(e.target.value) || 1 })}
                className="col-span-2 bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700 rounded-lg px-1.5 py-1 text-[11px] text-center tabular-nums text-slate-900 dark:text-white"
              />
              <input
                type="number"
                aria-label={isEn ? 'Unit Price' : 'قیمت واحد'}
                min={0}
                value={item.unitPriceToman}
                onChange={(e) =>
                  updateItem(item.id, { unitPriceToman: Number(e.target.value) || 0 })
                }
                className="col-span-4 bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-[11px] tabular-nums text-slate-900 dark:text-white"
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

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={handleSavePng}
            className="btn-navy-tactile text-white py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ImageDown className="w-3.5 h-3.5" />
            <span>{isEn ? 'Save Invoice PNG' : 'ذخیره تصویر فاکتور'}</span>
          </button>
          <button
            type="button"
            onClick={handleSavePdf}
            className="py-2.5 px-3 rounded-xl text-xs font-semibold border border-[#0F1E3D]/30 dark:border-blue-400/40 text-[#0F1E3D] dark:text-blue-200 hover:bg-[#0F1E3D]/5 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isEn ? 'Download PDF' : 'خروجی PDF'}</span>
          </button>
        </div>
      </div>

      {/* Crisp Exportable Invoice Summary (POS Thermal vs Official Wide) */}
      <div className="lg:col-span-5 flex justify-center">
        <div
          ref={invoiceRef}
          style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
          className={
            isPos
              ? 'w-full max-w-[330px] rounded-2xl border border-slate-300 p-4 text-xs space-y-2.5 shadow-sm'
              : 'w-full rounded-2xl border border-slate-200 p-5 text-xs space-y-3 shadow-xs'
          }
        >
          <div className="flex items-center justify-between border-b border-dashed border-slate-300 pb-2.5">
            <div className="flex items-center gap-2 font-bold text-[#0F1E3D]">
              <img
                src={logoSrc}
                alt={brandName}
                referrerPolicy="no-referrer"
                className="w-6 h-6 object-contain rounded-md border border-slate-200 p-0.5"
              />
              <span>
                {isEn ? sellerName : `فاکتور: ${sellerName}`}
              </span>
            </div>
            <span className="text-[11px] text-slate-600">
              {isEn ? `To: ${buyerName}` : `خریدار: ${buyerName}`}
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
                    it.quantity * it.unitPriceToman - it.discountToman,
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

          <div className="text-[10px] text-slate-400 text-center pt-1">
            {brandName} · deskoplus.ir
          </div>
        </div>
      </div>
    </div>
  );
};
