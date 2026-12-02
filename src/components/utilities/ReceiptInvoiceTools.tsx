import React, { useRef, useState } from 'react';
import {
  Copy,
  Download,
  ImageDown,
  Plus,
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

export const QuickReceiptTool: React.FC = () => {
  const { showToast, settings, lang } = useSanadino();
  const cardRef = useRef<HTMLDivElement | null>(null);

  const [payer, setPayer] = useState(lang === 'en' ? 'Reza Mohammadi' : 'رضا محمدی');
  const [receiver, setReceiver] = useState(lang === 'en' ? 'Ava Store' : 'فروشگاه آوا');
  const [amount, setAmount] = useState('25000000');
  const [reason, setReason] = useState(
    lang === 'en' ? 'Settlement for goods & technical services' : 'تسویه بابت خرید کالا و خدمات فنی'
  );
  const [date, setDate] = useState(lang === 'en' ? '2026/04/14' : '۱۴۰۵/۰۱/۲۵');
  const [method, setMethod] = useState(lang === 'en' ? 'Wire / IBAN' : 'کارت به کارت / شبا');

  const brandName =
    lang === 'en' && settings.siteTitle === 'دسکو پلاس' ? 'DeskoPlus' : settings.siteTitle;
  const logoSrc = settings.logoDataUrl || DESKOPLUS_LOGO_URL;

  const numericAmount = Number(normalizeDigits(amount).replace(/[^\d]/g, '')) || 0;
  const words =
    lang === 'en'
      ? numberToEnglishWords(numericAmount, 'toman')
      : numberToPersianWords(numericAmount, 'toman');

  const currencyLabel = lang === 'en' ? 'Toman' : 'تومان';

  const handleCopyText = async () => {
    const text =
      lang === 'en'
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
      showToast(lang === 'en' ? 'Receipt text copied!' : 'متن رسید با موفقیت کپی شد.');
    } catch {
      showToast(lang === 'en' ? 'Auto-copy blocked by browser.' : 'کپی خودکار پشتیبانی نشد.');
    }
  };

  const handleSavePng = async () => {
    if (!cardRef.current) return;
    await downloadElementAsPng(cardRef.current, 'deskoplus-receipt.png');
    showToast(lang === 'en' ? 'Receipt PNG saved!' : 'تصویر رسید در گالری ذخیره شد.');
  };

  const handleSavePdf = async () => {
    if (!cardRef.current) return;
    await downloadElementAsPdf(cardRef.current, 'deskoplus-receipt.pdf', 'A4', 'portrait');
    showToast(lang === 'en' ? 'Receipt PDF downloaded!' : 'فایل PDF رسید دانلود شد.');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {lang === 'en' ? 'Payer Name' : 'پرداخت‌کننده'}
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
              {lang === 'en' ? 'Recipient Name' : 'دریافت‌کننده'}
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
              {lang === 'en' ? 'Amount (Toman)' : 'مبلغ (تومان)'}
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
              {lang === 'en' ? 'Method & Date' : 'روش و تاریخ'}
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
              {lang === 'en' ? 'Payment Purpose' : 'بابت (شرح پرداخت یا کالا)'}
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
            <span>{lang === 'en' ? 'Copy Text' : 'کپی متن'}</span>
          </button>
          <button
            type="button"
            onClick={handleSavePng}
            className="btn-navy-tactile text-white py-2.5 px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
          >
            <ImageDown className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? 'Save PNG' : 'تصویر'}</span>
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

      {/* Crisp DeskoPlus Branded Receipt Preview */}
      <div className="lg:col-span-5">
        <div
          ref={cardRef}
          style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
          className="rounded-2xl border border-slate-200 p-4 space-y-2.5 shadow-xs"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <div className="flex items-center gap-2">
              <img
                src={logoSrc}
                alt={brandName}
                referrerPolicy="no-referrer"
                className="w-6 h-6 object-contain rounded-md border border-slate-200 p-0.5"
              />
              <span className="text-xs font-extrabold text-[#0F1E3D]">
                {lang === 'en' ? 'Verified Payment Receipt' : 'رسید پرداخت تاییدشده'}
              </span>
            </div>
            <span className="text-[11px] text-slate-500 tabular-nums">{date}</span>
          </div>

          <div className="text-center py-2">
            <div className="text-xl font-extrabold text-[#0F1E3D] tabular-nums">
              {formatNumberWithCommas(numericAmount, lang === 'fa')} {currencyLabel}
            </div>
            <div className="text-[11px] text-slate-600 mt-0.5">{words}</div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-slate-100">
            <div>
              <span className="text-slate-500">{lang === 'en' ? 'From: ' : 'از طرف: '}</span>
              <span className="font-bold">{payer}</span>
            </div>
            <div>
              <span className="text-slate-500">{lang === 'en' ? 'To: ' : 'به نام: '}</span>
              <span className="font-bold">{receiver}</span>
            </div>
            <div className="col-span-2">
              <span className="text-slate-500">{lang === 'en' ? 'Note: ' : 'بابت: '}</span>
              <span>{reason}</span>
            </div>
          </div>

          <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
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
  const invoiceRef = useRef<HTMLDivElement | null>(null);

  const [sellerName, setSellerName] = useState(
    lang === 'en' ? 'Ava Tech Supplies' : 'فروشگاه تجهیزات آوا'
  );
  const [buyerName, setBuyerName] = useState(
    lang === 'en' ? 'Pars Engineering Co.' : 'شرکت مهندسی پارس'
  );
  const [vatPercent, setVatPercent] = useState(10);
  const [items, setItems] = useState<InvoiceLineItem[]>([
    {
      id: '1',
      title: lang === 'en' ? 'Web Platform Development' : 'طراحی و پیاده‌سازی وب‌سایت',
      quantity: 1,
      unitPriceToman: 18000000,
      discountToman: 1000000,
    },
    {
      id: '2',
      title: lang === 'en' ? 'Monthly Support Retainer' : 'پشتیبانی و نگهداری ماهانه',
      quantity: 2,
      unitPriceToman: 3500000,
      discountToman: 0,
    },
  ]);

  const brandName =
    lang === 'en' && settings.siteTitle === 'دسکو پلاس' ? 'DeskoPlus' : settings.siteTitle;
  const logoSrc = settings.logoDataUrl || DESKOPLUS_LOGO_URL;
  const totals = calculateInvoiceTotals(items, vatPercent, 0);

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        title: lang === 'en' ? 'New item or service' : 'کالا یا خدمت جدید',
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
    showToast(lang === 'en' ? 'Invoice PNG saved!' : 'تصویر فاکتور رسمی دانلود شد.');
  };

  const handleSavePdf = async () => {
    if (!invoiceRef.current) return;
    await downloadElementAsPdf(invoiceRef.current, 'deskoplus-invoice.pdf', 'A4', 'portrait');
    showToast(lang === 'en' ? 'A4 Invoice PDF downloaded!' : 'فایل PDF فاکتور A4 دانلود شد.');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
            <input
              type="text"
              aria-label={lang === 'en' ? 'Seller Name' : 'نام فروشنده'}
              value={sellerName}
              onChange={(e) => setSellerName(e.target.value)}
              placeholder={lang === 'en' ? 'Seller Name' : 'نام فروشنده'}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              aria-label={lang === 'en' ? 'Buyer Name' : 'نام خریدار'}
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              placeholder={lang === 'en' ? 'Buyer Name' : 'نام خریدار'}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs text-slate-900 dark:text-white"
            />
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs">
              <span className="text-slate-500 shrink-0">
                {lang === 'en' ? 'VAT %:' : 'ارزش افزوده٪:'}
              </span>
              <input
                type="number"
                aria-label={lang === 'en' ? 'VAT Percent' : 'درصد ارزش افزوده'}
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
            <span>{lang === 'en' ? 'Row' : 'ردیف'}</span>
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
                aria-label={lang === 'en' ? 'Item Description' : 'شرح کالا'}
                value={item.title}
                onChange={(e) => updateItem(item.id, { title: e.target.value })}
                className="col-span-5 bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-900 dark:text-white"
              />
              <input
                type="number"
                aria-label={lang === 'en' ? 'Qty' : 'تعداد'}
                min={1}
                value={item.quantity}
                onChange={(e) => updateItem(item.id, { quantity: Number(e.target.value) || 1 })}
                className="col-span-2 bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700 rounded-lg px-1.5 py-1 text-[11px] text-center tabular-nums text-slate-900 dark:text-white"
              />
              <input
                type="number"
                aria-label={lang === 'en' ? 'Unit Price' : 'قیمت واحد'}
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
                aria-label={lang === 'en' ? 'Remove row' : 'حذف ردیف'}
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
            <span>{lang === 'en' ? 'Save Invoice PNG' : 'ذخیره تصویر فاکتور'}</span>
          </button>
          <button
            type="button"
            onClick={handleSavePdf}
            className="py-2.5 px-3 rounded-xl text-xs font-semibold border border-[#0F1E3D]/30 dark:border-blue-400/40 text-[#0F1E3D] dark:text-blue-200 hover:bg-[#0F1E3D]/5 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? 'Download PDF (A4)' : 'خروجی PDF (A4)'}</span>
          </button>
        </div>
      </div>

      {/* Crisp Exportable Invoice Summary */}
      <div className="lg:col-span-5">
        <div
          ref={invoiceRef}
          style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
          className="rounded-2xl border border-slate-200 p-4 text-xs space-y-2.5 shadow-xs"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <div className="flex items-center gap-2 font-bold text-[#0F1E3D]">
              <img
                src={logoSrc}
                alt={brandName}
                referrerPolicy="no-referrer"
                className="w-6 h-6 object-contain rounded-md border border-slate-200 p-0.5"
              />
              <span>
                {lang === 'en' ? `Invoice: ${sellerName}` : `فاکتور فروش: ${sellerName}`}
              </span>
            </div>
            <span className="text-[11px] text-slate-600">
              {lang === 'en' ? `To: ${buyerName}` : `خریدار: ${buyerName}`}
            </span>
          </div>

          <div className="space-y-1 text-[11px]">
            {items.map((it, i) => (
              <div key={it.id} className="flex justify-between gap-2 tabular-nums">
                <span className="truncate">
                  {formatLocaleDigits(i + 1, lang)}. {it.title} (×
                  {formatLocaleDigits(it.quantity, lang)})
                </span>
                <span className="font-semibold shrink-0">
                  {formatNumberWithCommas(
                    it.quantity * it.unitPriceToman - it.discountToman,
                    lang === 'fa'
                  )}{' '}
                  {lang === 'en' ? 'T' : 'ت'}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs font-extrabold text-[#0F1E3D] tabular-nums">
            <span>
              {lang === 'en'
                ? `Grand Total (+${vatPercent}% VAT):`
                : `جمع نهایی (+ ${formatLocaleDigits(vatPercent, 'fa')}٪ مالیات):`}
            </span>
            <span>
              {formatNumberWithCommas(totals.grandTotal, lang === 'fa')}{' '}
              {lang === 'en' ? 'Toman' : 'تومان'}
            </span>
          </div>

          <div className="text-[10px] text-slate-400 text-end">
            {brandName} · deskoplus.ir
          </div>
        </div>
      </div>
    </div>
  );
};
