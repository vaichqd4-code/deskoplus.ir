import React, { useState } from 'react';
import { BadgePercent, Car, Check, Copy, Gem, Scale } from 'lucide-react';
import { useSanadino } from '../../context/SanadinoContext';
import {
  calculateCarTransfer1405,
  calculateDiyeh1405,
  calculateLoanAndPenalty,
  calculateMahriyeh,
  calculateRealEstateCommission,
  calculateRentalIncomeTax,
  calculateSalaryAndBenefits,
  CAR_TRANSFER_1405_DEFAULTS,
  CENTRAL_BANK_CPI_INDEX,
  convertDepositAndRent,
  DIYEH_1405_OFFICIAL_RATES,
} from '../../utils/calculators';
import {
  formatLocaleDigits,
  formatNumberWithCommas,
  normalizeDigits,
  numberToEnglishWords,
  numberToPersianWords,
  persianWordsToNumber,
} from '../../utils/numberToPersianWords';

const CPI_YEARS = Object.keys(CENTRAL_BANK_CPI_INDEX)
  .map(Number)
  .sort((a, b) => a - b);

export const MahriyehCalculatorTool: React.FC = () => {
  const { lang, showToast } = useSanadino();
  const isEn = lang === 'en';

  const [marriageYear, setMarriageYear] = useState<number>(1385);
  const [targetYear, setTargetYear] = useState<number>(1405);
  const [cashAmount, setCashAmount] = useState<string>('20000000');
  const [coinCount, setCoinCount] = useState<string>('110');
  const [coinPrice, setCoinPrice] = useState<string>('72000000');
  const [copied, setCopied] = useState(false);

  const numericCash = Number(normalizeDigits(cashAmount).replace(/[^\d]/g, '')) || 0;
  const numericCoins = Number(normalizeDigits(coinCount).replace(/[^\d.]/g, '')) || 0;
  const numericCoinPrice = Number(normalizeDigits(coinPrice).replace(/[^\d]/g, '')) || 0;

  const result = calculateMahriyeh({
    marriageYear,
    targetYear,
    cashAmountToman: numericCash,
    coinCount: numericCoins,
    coinUnitPriceToman: numericCoinPrice,
  });

  const combinedWords = isEn
    ? numberToEnglishWords(result.combinedTotalToman, 'toman')
    : numberToPersianWords(result.combinedTotalToman, 'toman');

  const unit = isEn ? 'Toman' : 'تومان';

  const handleCopySummary = async () => {
    const summary = isEn
      ? `Mahriyeh Calculation (${marriageYear} -> ${targetYear}): Indexed Cash = ${formatNumberWithCommas(
          result.indexedCashToman,
          false
        )} Toman | Gold Coins (${numericCoins}) = ${formatNumberWithCommas(
          result.goldCoinsTotalToman,
          false
        )} Toman | Combined Total = ${formatNumberWithCommas(
          result.combinedTotalToman,
          false
        )} Toman (${combinedWords})`
      : `محاسبه مهریه (${formatLocaleDigits(marriageYear, 'fa')} تا ${formatLocaleDigits(
          targetYear,
          'fa'
        )}): وجه نقد به‌روزشده = ${formatNumberWithCommas(
          result.indexedCashToman,
          true
        )} تومان | ارزش ${formatLocaleDigits(numericCoins, 'fa')} سکه = ${formatNumberWithCommas(
          result.goldCoinsTotalToman,
          true
        )} تومان | جمع کل = ${formatNumberWithCommas(
          result.combinedTotalToman,
          true
        )} تومان (${combinedWords})`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      showToast(isEn ? 'Mahriyeh calculation copied!' : 'نتیجه محاسبه مهریه کپی شد.');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast(isEn ? 'Copy unavailable.' : 'کپی خودکار انجام نشد.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="mahriyeh-marriage-year"
              className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              {isEn ? 'Marriage Year (Solar)' : 'سال وقوع عقد (۱۳۶۰ تا ۱۴۰۵)'}
            </label>
            <select
              id="mahriyeh-marriage-year"
              value={marriageYear}
              onChange={(e) => setMarriageYear(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs font-bold tabular-nums text-slate-900 dark:text-white"
            >
              {CPI_YEARS.map((yr) => (
                <option key={yr} value={yr}>
                  {formatLocaleDigits(yr, lang)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="mahriyeh-target-year"
              className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              {isEn ? 'Valuation Year' : 'سال محاسبه نرخ روز'}
            </label>
            <select
              id="mahriyeh-target-year"
              value={targetYear}
              onChange={(e) => setTargetYear(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs font-bold tabular-nums text-slate-900 dark:text-white"
            >
              {CPI_YEARS.map((yr) => (
                <option key={yr} value={yr}>
                  {formatLocaleDigits(yr, lang)}
                </option>
              ))}
            </select>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <label
              htmlFor="mahriyeh-cash-input"
              className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              {isEn ? 'Cash Mahriyeh (Toman)' : 'مهریه وجه نقد زمان عقد (تومان)'}
            </label>
            <input
              id="mahriyeh-cash-input"
              type="text"
              value={cashAmount}
              onChange={(e) => setCashAmount(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs font-bold tabular-nums text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label
              htmlFor="mahriyeh-coin-count"
              className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              {isEn ? 'Gold Coins Count (Bahar Azadi)' : 'تعداد سکه تمام بهار آزادی'}
            </label>
            <input
              id="mahriyeh-coin-count"
              type="text"
              value={coinCount}
              onChange={(e) => setCoinCount(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs font-bold tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="mahriyeh-coin-price"
              className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              {isEn ? 'Daily Coin Market Price (Toman)' : 'نرخ روز هر سکه بهار آزادی (تومان)'}
            </label>
            <input
              id="mahriyeh-coin-price"
              type="text"
              value={coinPrice}
              onChange={(e) => setCoinPrice(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs font-bold tabular-nums text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          {isEn
            ? 'Formula: (Contract Cash × Target Year Central Bank CPI / Marriage Year CPI) + (Coins × Daily Gold Coin Market Price).'
            : 'فرمول رسمی دادگستری: مبلغ نقد زمان عقد × (شاخص سال محاسبه ÷ شاخص سال عقد بانک مرکزی) + ارزش روز سکه‌های طلا.'}
        </p>
      </div>

      <div className="lg:col-span-5 rounded-2xl bg-slate-50/90 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 text-xs tabular-nums">
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>
            {isEn
              ? `CPI Index (${marriageYear} -> ${targetYear}):`
              : `شاخص بانک مرکزی (${formatLocaleDigits(marriageYear, 'fa')} به ${formatLocaleDigits(targetYear, 'fa')}):`}
          </span>
          <span className="font-bold text-slate-700 dark:text-slate-200">
            ×{formatLocaleDigits(result.indexMultiplier.toFixed(2), lang)}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-slate-500 dark:text-slate-400">
            {isEn ? 'Indexed Cash Mahriyeh:' : 'ارزش به‌روز وجه نقد:'}
          </span>
          <span className="font-bold text-slate-800 dark:text-slate-100">
            {formatNumberWithCommas(result.indexedCashToman, !isEn)} {unit}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-slate-500 dark:text-slate-400">
            {isEn
              ? `Gold Coins (${numericCoins}):`
              : `ارزش ${formatLocaleDigits(numericCoins, 'fa')} سکه:`}
          </span>
          <span className="font-bold text-amber-700 dark:text-amber-300">
            {formatNumberWithCommas(result.goldCoinsTotalToman, !isEn)} {unit}
          </span>
        </div>

        <div className="pt-2.5 border-t border-slate-200 dark:border-slate-700 space-y-1">
          <div className="flex justify-between font-extrabold text-sm text-[#0F1E3D] dark:text-blue-200">
            <span className="flex items-center gap-1.5">
              <Gem className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <span>{isEn ? 'Combined Total:' : 'جمع کل مهریه به نرخ روز:'}</span>
            </span>
            <span data-testid="mahriyeh-combined-total">
              {formatNumberWithCommas(result.combinedTotalToman, !isEn)} {unit}
            </span>
          </div>
          <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>{isEn ? 'Equivalent in Rial:' : 'معادل به ریال:'}</span>
            <span>
              {formatNumberWithCommas(result.combinedTotalRial, !isEn)}{' '}
              {isEn ? 'Rial' : 'ریال'}
            </span>
          </div>
          <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 pt-1">
            {isEn ? `In words: ${combinedWords}` : `به حروف: ${combinedWords}`}
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopySummary}
          className="w-full py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] text-xs font-bold text-[#0F1E3D] dark:text-blue-200 flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{isEn ? 'Copy Calculation Summary' : 'کپی خلاصه محاسبه'}</span>
        </button>
      </div>
    </div>
  );
};

export const NumberWordsTool: React.FC = () => {
  const { showToast, lang } = useSanadino();
  const [mode, setMode] = useState<'numToWords' | 'wordsToNum'>('numToWords');
  const [numInput, setNumInput] = useState('12500000');
  const [wordsInput, setWordsInput] = useState('دوازده میلیون و پانصد هزار تومان');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const cleanNum = Number(normalizeDigits(numInput).replace(/[^\d]/g, '')) || 0;
  const tomanWords =
    lang === 'en'
      ? numberToEnglishWords(cleanNum, 'toman')
      : numberToPersianWords(cleanNum, 'toman');
  const rialWords =
    lang === 'en'
      ? numberToEnglishWords(cleanNum * 10, 'rial')
      : numberToPersianWords(cleanNum * 10, 'rial');
  const parsedNumber = persianWordsToNumber(wordsInput);

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      showToast(lang === 'en' ? 'Copied to clipboard!' : 'متن در حافظه کپی شد.');
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      showToast(lang === 'en' ? 'Clipboard access unavailable.' : 'امکان کپی خودکار وجود ندارد.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-[#0D1322] max-w-md">
        <button
          type="button"
          onClick={() => setMode('numToWords')}
          className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            mode === 'numToWords'
              ? 'bg-[#0F1E3D] text-white'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          {lang === 'en' ? 'Number to Words' : 'عدد به حروف فارسی'}
        </button>
        <button
          type="button"
          onClick={() => setMode('wordsToNum')}
          className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            mode === 'wordsToNum'
              ? 'bg-[#0F1E3D] text-white'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          {lang === 'en' ? 'Persian Words to Number' : 'حروف فارسی به عدد'}
        </button>
      </div>

      {mode === 'numToWords' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-4">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {lang === 'en' ? 'Enter numeric amount (Toman)' : 'مبلغ عددی را وارد کنید (تومان)'}
            </label>
            <input
              type="text"
              value={numInput}
              onChange={(e) => setNumInput(e.target.value)}
              placeholder={lang === 'en' ? 'e.g. 12500000' : 'مثلاً: 12500000'}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3.5 py-2.5 text-sm font-bold tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-slate-50/80 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-between gap-2">
              <div className="text-xs">
                <span className="text-slate-500 dark:text-slate-400 block mb-0.5">
                  {lang === 'en' ? 'Toman Equivalent:' : 'معادل تومان:'}
                </span>
                <span className="font-bold text-[#0F1E3D] dark:text-blue-200">{tomanWords}</span>
              </div>
              <button
                type="button"
                onClick={() => copyText(tomanWords, 'toman')}
                aria-label={lang === 'en' ? 'Copy Toman words' : 'کپی معادل تومان'}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#0F1E3D] cursor-pointer shrink-0"
              >
                {copiedKey === 'toman' ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>

            <div className="rounded-xl bg-slate-50/80 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-between gap-2">
              <div className="text-xs">
                <span className="text-slate-500 dark:text-slate-400 block mb-0.5">
                  {lang === 'en'
                    ? 'Rial Equivalent (for bank checks):'
                    : 'معادل ریال (مخصوص چک صیادی):'}
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-100">{rialWords}</span>
              </div>
              <button
                type="button"
                onClick={() => copyText(rialWords, 'rial')}
                aria-label={lang === 'en' ? 'Copy Rial words' : 'کپی معادل ریال'}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#0F1E3D] cursor-pointer shrink-0"
              >
                {copiedKey === 'rial' ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {lang === 'en' ? 'Enter Persian amount in words' : 'مبلغ به حروف فارسی'}
            </label>
            <input
              type="text"
              value={wordsInput}
              onChange={(e) => setWordsInput(e.target.value)}
              placeholder="مثلاً: سیصد و چهل میلیون تومان"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="rounded-xl bg-slate-50/80 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-3.5 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block">
                {lang === 'en' ? 'Numeric Output:' : 'خروجی عددی:'}
              </span>
              <span className="text-lg font-extrabold text-[#0F1E3D] dark:text-blue-200 tabular-nums">
                {parsedNumber !== null
                  ? `${formatNumberWithCommas(parsedNumber, lang === 'fa')} ${
                      lang === 'en' ? 'Toman' : 'تومان'
                    }`
                  : lang === 'en'
                    ? 'Enter valid Persian amount words'
                    : 'عبارت را دقیق‌تر وارد کنید'}
              </span>
            </div>
            {parsedNumber !== null && (
              <button
                type="button"
                onClick={() => copyText(String(parsedNumber), 'parsed')}
                aria-label={lang === 'en' ? 'Copy number' : 'کپی عدد'}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                <Copy className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const RealEstateTool: React.FC = () => {
  const { lang } = useSanadino();
  const isEn = lang === 'en';
  const [dealType, setDealType] = useState<'sale' | 'rent'>('rent');
  const [salePrice, setSalePrice] = useState('5000000000');
  const [deposit, setDeposit] = useState('400000000');
  const [monthlyRent, setMonthlyRent] = useState('15000000');
  const [targetDeposit, setTargetDeposit] = useState('600000000');
  const [showRentalTax, setShowRentalTax] = useState(true);
  const [monthsRented, setMonthsRented] = useState('12');
  const [isIndividualLandlord, setIsIndividualLandlord] = useState(true);

  const numericMonthlyRent = Number(normalizeDigits(monthlyRent)) || 0;

  const commission = calculateRealEstateCommission({
    dealType,
    salePriceToman: Number(normalizeDigits(salePrice)) || 0,
    depositToman: Number(normalizeDigits(deposit)) || 0,
    monthlyRentToman: numericMonthlyRent,
  });

  const converted = convertDepositAndRent({
    baseDepositToman: Number(normalizeDigits(deposit)) || 0,
    baseRentToman: numericMonthlyRent,
    targetDepositToman: Number(normalizeDigits(targetDeposit)) || 0,
    ratio: 30,
  });

  const rentalTax = calculateRentalIncomeTax({
    monthlyRentToman: numericMonthlyRent,
    monthsRented: Number(normalizeDigits(monthsRented)) || 12,
    isIndividualLandlord,
  });

  const unit = isEn ? 'Toman' : 'تومان';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-[#0D1322] max-w-xs">
          <button
            type="button"
            onClick={() => setDealType('rent')}
            className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              dealType === 'rent' ? 'bg-[#0F1E3D] text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {lang === 'en' ? 'Lease / Rent' : 'رهن و اجاره'}
          </button>
          <button
            type="button"
            onClick={() => setDealType('sale')}
            className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              dealType === 'sale' ? 'bg-[#0F1E3D] text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {lang === 'en' ? 'Buy & Sell' : 'خرید و فروش'}
          </button>
        </div>

        {dealType === 'sale' ? (
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {lang === 'en' ? 'Total Property Price (Toman)' : 'مبلغ کل معامله (تومان)'}
            </label>
            <input
              type="number"
              value={salePrice}
              onChange={(e) => setSalePrice(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2.5 text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {lang === 'en' ? 'Current Deposit (Toman)' : 'ودیعه فعلی (تومان)'}
                </label>
                <input
                  type="number"
                  value={deposit}
                  onChange={(e) => setDeposit(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs tabular-nums text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {lang === 'en' ? 'Monthly Rent (Toman)' : 'اجاره ماهانه (تومان)'}
                </label>
                <input
                  type="number"
                  value={monthlyRent}
                  onChange={(e) => setMonthlyRent(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs tabular-nums text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {lang === 'en'
                  ? 'Target Deposit Conversion (30M = 1M rent)'
                  : 'تبدیل به رهن دلخواه (تومان) — نرخ ۳۰ میلیون = ۱ میلیون اجاره'}
              </label>
              <input
                type="number"
                value={targetDeposit}
                onChange={(e) => setTargetDeposit(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs tabular-nums text-slate-900 dark:text-white"
              />
              <p className="text-xs font-bold text-[#0F1E3D] dark:text-blue-300 mt-1 tabular-nums">
                {isEn ? 'Equivalent Monthly Rent: ' : 'اجاره جدید معادل: '}
                {formatNumberWithCommas(converted.monthlyRentToman, !isEn)} {unit}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showRentalTax}
                  onChange={(e) => setShowRentalTax(e.target.checked)}
                  className="accent-[#0F1E3D]"
                />
                <span>
                  {isEn
                    ? 'Estimate Landlord Annual Rental Tax (Art. 53 · 25% Exempt)'
                    : 'تخمین مالیات بر درآمد اجاره مالک (ماده ۵۳ · ۲۵٪ معافیت قانونی)'}
                </span>
              </label>

              {showRentalTax && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {isEn ? 'Months Rented (1–12)' : 'تعداد ماه اجاره در سال (۱ تا ۱۲)'}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={monthsRented}
                      onChange={(e) => setMonthsRented(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs tabular-nums text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {isEn ? 'Landlord Type' : 'نوع مالک'}
                    </label>
                    <select
                      value={isIndividualLandlord ? 'individual' : 'corporate'}
                      onChange={(e) => setIsIndividualLandlord(e.target.value === 'individual')}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs font-semibold text-slate-900 dark:text-white"
                    >
                      <option value="individual">
                        {isEn ? 'Individual (Progressive 15–25%)' : 'شخص حقیقی (نرخ پلکانی ۱۵ تا ۲۵٪)'}
                      </option>
                      <option value="corporate">
                        {isEn ? 'Corporate (Flat 25%)' : 'شخص حقوقی (نرخ ثابت ۲۵٪)'}
                      </option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="lg:col-span-5 space-y-3 text-xs tabular-nums">
        <div className="rounded-2xl bg-slate-50/80 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-4 space-y-2">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">
              {isEn ? 'Base Commission (Per Party):' : 'کمیسیون پایه هر طرف:'}
            </span>
            <span className="font-bold text-slate-800 dark:text-slate-100">
              {formatNumberWithCommas(commission.baseCommissionPerParty, !isEn)} {unit}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">
              {isEn ? 'VAT (10%):' : 'مالیات ارزش افزوده (۱۰٪):'}
            </span>
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {formatNumberWithCommas(commission.vatPerParty, !isEn)} {unit}
            </span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 font-extrabold text-sm text-[#0F1E3D] dark:text-blue-200">
            <span>{isEn ? 'Payable Per Party:' : 'قابل پرداخت هر طرف:'}</span>
            <span>
              {formatNumberWithCommas(commission.totalPerParty, !isEn)} {unit}
            </span>
          </div>
        </div>

        {dealType === 'rent' && showRentalTax && (
          <div
            data-testid="rental-tax-estimate-box"
            className="rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/40 p-4 space-y-1.5"
          >
            <p className="font-extrabold text-xs text-amber-900 dark:text-amber-200 mb-1">
              {isEn ? 'Estimated Annual Rental Tax (1405)' : 'برآورد مالیات سالانه اجاره مالک (۱۴۰۵)'}
            </p>
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600 dark:text-slate-400">
                {isEn ? 'Annual Gross Rent:' : 'جمع اجاره دریافتی سالانه:'}
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {formatNumberWithCommas(rentalTax.annualGrossRentToman, !isEn)} {unit}
              </span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600 dark:text-slate-400">
                {isEn ? '25% Statutory Exemption:' : 'معافیت قانونی استهلاک (۲۵٪):'}
              </span>
              <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                −{formatNumberWithCommas(rentalTax.statutoryExempt25Percent, !isEn)} {unit}
              </span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600 dark:text-slate-400">
                {isEn ? '75% Taxable Income:' : 'درآمد مشمول مالیات (۷۵٪):'}
              </span>
              <span className="font-bold text-slate-800 dark:text-slate-100">
                {formatNumberWithCommas(rentalTax.annualTaxableIncomeToman, !isEn)} {unit}
              </span>
            </div>
            <div className="flex justify-between pt-1.5 border-t border-amber-200/70 dark:border-amber-800/40 font-extrabold text-xs text-amber-900 dark:text-amber-200">
              <span>{isEn ? 'Estimated Annual Tax:' : 'مالیات سالانه برآوردی:'}</span>
              <span>
                {formatNumberWithCommas(rentalTax.estimatedAnnualTaxToman, !isEn)} {unit}
              </span>
            </div>
            <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>{isEn ? 'Monthly Tax Equivalent:' : 'معادل ماهانه مالیات:'}</span>
              <span>
                {formatNumberWithCommas(rentalTax.estimatedMonthlyTaxToman, !isEn)} {unit}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const LoanCalculatorTool: React.FC = () => {
  const { lang } = useSanadino();
  const [principal, setPrincipal] = useState('200000000');
  const [rate, setRate] = useState('23');
  const [months, setMonths] = useState('24');
  const [delayDays, setDelayDays] = useState('0');

  const res = calculateLoanAndPenalty({
    principalToman: Number(normalizeDigits(principal)) || 0,
    annualInterestPercent: Number(normalizeDigits(rate)) || 0,
    months: Number(normalizeDigits(months)) || 1,
    delayDays: Number(normalizeDigits(delayDays)) || 0,
    dailyPenaltyRatePercent: 0.08,
  });

  const unit = lang === 'en' ? 'Toman' : 'تومان';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
            {lang === 'en' ? 'Loan Principal (Toman)' : 'مبلغ وام (تومان)'}
          </label>
          <input
            type="number"
            value={principal}
            onChange={(e) => setPrincipal(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs tabular-nums text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
            {lang === 'en' ? 'Annual Interest Rate (%)' : 'نرخ سود سالانه (٪)'}
          </label>
          <input
            type="number"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs tabular-nums text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
            {lang === 'en' ? 'Installments (Months)' : 'تعداد اقساط (ماه)'}
          </label>
          <input
            type="number"
            min={1}
            value={months}
            onChange={(e) => setMonths(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs tabular-nums text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
            {lang === 'en' ? 'Late Payment Days' : 'تعداد روز تاخیر پرداخت'}
          </label>
          <input
            type="number"
            min={0}
            value={delayDays}
            onChange={(e) => setDelayDays(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs tabular-nums text-slate-900 dark:text-white"
          />
        </div>
      </div>

      <div className="lg:col-span-5 rounded-2xl bg-slate-50/80 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs tabular-nums">
        <div className="flex justify-between font-extrabold text-sm text-[#0F1E3D] dark:text-blue-200">
          <span>{lang === 'en' ? 'Monthly Installment:' : 'مبلغ هر قسط ماهانه:'}</span>
          <span>
            {formatNumberWithCommas(res.monthlyInstallment, lang === 'fa')} {unit}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500 dark:text-slate-400">
            {lang === 'en' ? 'Total Interest:' : 'کل سود تسهیلات:'}
          </span>
          <span className="font-bold text-slate-800 dark:text-slate-100">
            {formatNumberWithCommas(res.totalInterest, lang === 'fa')} {unit}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500 dark:text-slate-400">
            {lang === 'en' ? 'Total Repayment:' : 'مجموع بازپرداخت:'}
          </span>
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            {formatNumberWithCommas(res.totalRepayment, lang === 'fa')} {unit}
          </span>
        </div>
        {Number(delayDays) > 0 && (
          <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-amber-700 dark:text-amber-300 font-bold">
            <span>
              {lang === 'en'
                ? `Late Penalty (${delayDays} days):`
                : `جریمه دیرکرد (${formatLocaleDigits(delayDays, 'fa')} روز):`}
            </span>
            <span>
              {formatNumberWithCommas(res.latePenaltyAmount, lang === 'fa')} {unit}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export const SalaryCalculatorTool: React.FC = () => {
  const { lang } = useSanadino();
  const [baseSalary, setBaseSalary] = useState('12000000');
  const [housing, setHousing] = useState('900000');
  const [grocery, setGrocery] = useState('1400000');
  const [childrenCount, setChildrenCount] = useState('1');
  const [yearsOfService, setYearsOfService] = useState('2');
  const [includeInsurance, setIncludeInsurance] = useState(true);

  const res = calculateSalaryAndBenefits({
    baseMonthlySalaryToman: Number(normalizeDigits(baseSalary)) || 0,
    housingAllowanceToman: Number(normalizeDigits(housing)) || 0,
    groceryAllowanceToman: Number(normalizeDigits(grocery)) || 0,
    childrenCount: Number(normalizeDigits(childrenCount)) || 0,
    childAllowancePerChildToman: 716618,
    monthsWorkedInYear: 12,
    yearsOfService: Number(normalizeDigits(yearsOfService)) || 0,
    includeInsuranceDeduction: includeInsurance,
  });

  const unit = lang === 'en' ? 'Toman' : 'تومان';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
            {lang === 'en' ? 'Base Salary (Toman)' : 'حقوق پایه (تومان)'}
          </label>
          <input
            type="number"
            value={baseSalary}
            onChange={(e) => setBaseSalary(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs tabular-nums text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
            {lang === 'en' ? 'Housing Allowance' : 'حق مسکن'}
          </label>
          <input
            type="number"
            value={housing}
            onChange={(e) => setHousing(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs tabular-nums text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
            {lang === 'en' ? 'Grocery Allowance' : 'بن کارگری'}
          </label>
          <input
            type="number"
            value={grocery}
            onChange={(e) => setGrocery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs tabular-nums text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
            {lang === 'en' ? 'Children' : 'تعداد فرزند'}
          </label>
          <input
            type="number"
            min={0}
            value={childrenCount}
            onChange={(e) => setChildrenCount(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs tabular-nums text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
            {lang === 'en' ? 'Tenure (Years)' : 'سابقه کار (سال)'}
          </label>
          <input
            type="number"
            min={0}
            value={yearsOfService}
            onChange={(e) => setYearsOfService(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-2 text-xs tabular-nums text-slate-900 dark:text-white"
          />
        </div>
        <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 pt-5 cursor-pointer">
          <input
            type="checkbox"
            checked={includeInsurance}
            onChange={(e) => setIncludeInsurance(e.target.checked)}
            className="accent-[#0F1E3D]"
          />
          <span>{lang === 'en' ? 'Deduct 7% Insurance' : 'کسر ۷٪ بیمه'}</span>
        </label>
      </div>

      <div className="lg:col-span-5 rounded-2xl bg-slate-50/80 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs tabular-nums">
        <div className="flex justify-between font-extrabold text-sm text-[#0F1E3D] dark:text-blue-200">
          <span>{lang === 'en' ? 'Net Monthly Salary:' : 'حقوق خالص دریافتی ماهانه:'}</span>
          <span>
            {formatNumberWithCommas(res.netMonthlySalary, lang === 'fa')} {unit}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500 dark:text-slate-400">
            {lang === 'en' ? 'Annual Bonus (Eid):' : 'عیدی سالانه (۱۲ ماه):'}
          </span>
          <span className="font-bold text-slate-800 dark:text-slate-100">
            {formatNumberWithCommas(res.annualEidBonus, lang === 'fa')} {unit}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500 dark:text-slate-400">
            {lang === 'en'
              ? `Severance (${yearsOfService} yrs):`
              : `سنوات کل (${formatLocaleDigits(yearsOfService, 'fa')} سال):`}
          </span>
          <span className="font-bold text-slate-800 dark:text-slate-100">
            {formatNumberWithCommas(res.annualSeverance, lang === 'fa')} {unit}
          </span>
        </div>
        <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200">
          <span className="flex items-center gap-1">
            <BadgePercent className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? 'Total Year-End Benefit:' : 'جمع عیدی + سنوات:'}</span>
          </span>
          <span>
            {formatNumberWithCommas(res.totalYearEndBenefit, lang === 'fa')} {unit}
          </span>
        </div>
      </div>
    </div>
  );
};

export const CarTransferCalculatorTool: React.FC = () => {
  const { lang, showToast } = useSanadino();
  const isEn = lang === 'en';

  const [vehiclePrice, setVehiclePrice] = useState('950000000');
  const [taxRateMode, setTaxRateMode] = useState<'domestic' | 'imported' | 'custom'>('domestic');
  const [customTaxRate, setCustomTaxRate] = useState('0.5');
  const [plateFee, setPlateFee] = useState(
    String(CAR_TRANSFER_1405_DEFAULTS.plateReplacementAndGreenCardToman)
  );
  const [includePoa, setIncludePoa] = useState(true);
  const [poaFee, setPoaFee] = useState(String(CAR_TRANSFER_1405_DEFAULTS.notaryPoaToman));
  const [includeOptionalDeed, setIncludeOptionalDeed] = useState(false);
  const [deedFee, setDeedFee] = useState('1500000');
  const [splitDeedHalf, setSplitDeedHalf] = useState(false);
  const [finesAndTolls, setFinesAndTolls] = useState('0');
  const [copied, setCopied] = useState(false);

  const effectiveTaxRate =
    taxRateMode === 'domestic'
      ? 0.5
      : taxRateMode === 'imported'
        ? 1
        : Number(normalizeDigits(customTaxRate).replace(/[^\d.]/g, '')) || 0;

  const result = calculateCarTransfer1405({
    vehiclePriceToman: Number(normalizeDigits(vehiclePrice).replace(/[^\d]/g, '')) || 0,
    taxRatePercent: effectiveTaxRate,
    plateReplacementToman: Number(normalizeDigits(plateFee).replace(/[^\d]/g, '')) || 0,
    includeNotaryPoa: includePoa,
    notaryPoaToman: Number(normalizeDigits(poaFee).replace(/[^\d]/g, '')) || 0,
    includeOptionalDeed,
    notaryDeedFeeToman: Number(normalizeDigits(deedFee).replace(/[^\d]/g, '')) || 0,
    finesAndTollsToman: Number(normalizeDigits(finesAndTolls).replace(/[^\d]/g, '')) || 0,
    splitNotaryDeedHalf: splitDeedHalf,
  });

  const unit = isEn ? 'Toman' : 'تومان';

  const handleCopy = async () => {
    const summary = isEn
      ? `1405 Vehicle Transfer Estimate: Transfer Tax (${effectiveTaxRate}%) = ${formatNumberWithCommas(
          result.transferTaxToman,
          false
        )} Toman | Seller Share = ${formatNumberWithCommas(
          result.sellerShareToman,
          false
        )} Toman | Buyer Share (Plate & Green Card) = ${formatNumberWithCommas(
          result.buyerShareToman,
          false
        )} Toman | Grand Total = ${formatNumberWithCommas(result.grandTotalToman, false)} Toman`
      : `برآورد هزینه انتقال خودرو ۱۴۰۵: مالیات نقل‌وانتقال (${formatLocaleDigits(
          effectiveTaxRate,
          'fa'
        )}٪) = ${formatNumberWithCommas(
          result.transferTaxToman,
          true
        )} تومان | سهم فروشنده = ${formatNumberWithCommas(
          result.sellerShareToman,
          true
        )} تومان | سهم خریدار (پلاک و برگ سبز) = ${formatNumberWithCommas(
          result.buyerShareToman,
          true
        )} تومان | جمع کل = ${formatNumberWithCommas(result.grandTotalToman, true)} تومان`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      showToast(isEn ? 'Vehicle transfer summary copied!' : 'خلاصه هزینه انتقال خودرو کپی شد.');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast(isEn ? 'Copy unavailable.' : 'کپی خودکار انجام نشد.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="car-transfer-price"
              className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              {isEn ? 'Vehicle Value (Toman)' : 'ارزش معاملاتی / توافقی خودرو (تومان)'}
            </label>
            <input
              id="car-transfer-price"
              type="text"
              value={vehiclePrice}
              onChange={(e) => setVehiclePrice(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs font-bold tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="car-plate-fee"
              className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              {isEn
                ? 'Plate Replacement & Green Card (1405 Base)'
                : 'هزینه تعویض پلاک و برگ سبز (پایه ۱۴۰۵)'}
            </label>
            <input
              id="car-plate-fee"
              type="text"
              value={plateFee}
              onChange={(e) => setPlateFee(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs font-bold tabular-nums text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            {isEn ? 'Statutory Transfer Tax Rate' : 'نرخ مالیات نقل و انتقال خودرو'}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTaxRateMode('domestic')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                taxRateMode === 'domestic'
                  ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-slate-700 dark:text-slate-200'
              }`}
            >
              {isEn ? '0.5% Domestic' : '۰.۵٪ خودروی تولید داخل'}
            </button>
            <button
              type="button"
              onClick={() => setTaxRateMode('imported')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                taxRateMode === 'imported'
                  ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-slate-700 dark:text-slate-200'
              }`}
            >
              {isEn ? '1% Imported' : '۱٪ خودروی وارداتی'}
            </button>
            <button
              type="button"
              onClick={() => setTaxRateMode('custom')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                taxRateMode === 'custom'
                  ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-slate-700 dark:text-slate-200'
              }`}
            >
              {isEn ? 'Custom %' : 'نرخ دلخواه'}
            </button>

            {taxRateMode === 'custom' && (
              <input
                type="text"
                value={customTaxRate}
                onChange={(e) => setCustomTaxRate(e.target.value)}
                aria-label={isEn ? 'Custom tax percentage' : 'درصد دلخواه مالیات'}
                className="w-24 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-2.5 py-1.5 text-xs font-bold tabular-nums text-slate-900 dark:text-white"
              />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0D1322]/60 p-3 space-y-2">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={includePoa}
                onChange={(e) => setIncludePoa(e.target.checked)}
                className="accent-[#0F1E3D]"
              />
              <span>
                {isEn
                  ? 'Notary POA (Plate Replacement)'
                  : 'وکالت‌نامه تعویض پلاک محضر (پایه ۸۲۵ هزار تومان)'}
              </span>
            </label>
            {includePoa && (
              <input
                type="text"
                value={poaFee}
                onChange={(e) => setPoaFee(e.target.value)}
                aria-label={isEn ? 'Notary POA fee' : 'مبلغ حق‌التحریر وکالت تعویض پلاک'}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-2.5 py-1.5 text-xs font-bold tabular-nums text-slate-900 dark:text-white"
              />
            )}
          </div>

          <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0D1322]/60 p-3 space-y-2">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={includeOptionalDeed}
                onChange={(e) => setIncludeOptionalDeed(e.target.checked)}
                className="accent-[#0F1E3D]"
              />
              <span>{isEn ? 'Optional Notary Deed' : 'سند قطعی اختیاری دفترخانه'}</span>
            </label>
            {includeOptionalDeed && (
              <div className="space-y-1.5">
                <input
                  type="text"
                  value={deedFee}
                  onChange={(e) => setDeedFee(e.target.value)}
                  aria-label={isEn ? 'Optional notary deed fee' : 'هزینه سند اختیاری دفترخانه'}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] px-2.5 py-1.5 text-xs font-bold tabular-nums text-slate-900 dark:text-white"
                />
                <label className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={splitDeedHalf}
                    onChange={(e) => setSplitDeedHalf(e.target.checked)}
                    className="accent-[#0F1E3D]"
                  />
                  <span>{isEn ? 'Split deed 50/50 (Buyer/Seller)' : 'تقسیم بالمناصفه هزینه سند (۵۰/۵۰)'}</span>
                </label>
              </div>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="car-fines-tolls"
            className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
          >
            {isEn
              ? 'Prior Traffic Fines & Highway Tolls (Seller, Toman)'
              : 'خلافی معوق و عوارض آزادراهی (تسویه فروشنده - تومان)'}
          </label>
          <input
            id="car-fines-tolls"
            type="text"
            value={finesAndTolls}
            onChange={(e) => setFinesAndTolls(e.target.value)}
            className="w-full sm:w-1/2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs font-bold tabular-nums text-slate-900 dark:text-white"
          />
        </div>
      </div>

      <div className="lg:col-span-5 rounded-2xl bg-slate-50/90 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 text-xs tabular-nums">
        <div className="flex justify-between">
          <span className="text-slate-500 dark:text-slate-400">
            {isEn
              ? `Transfer Tax (${effectiveTaxRate}%):`
              : `مالیات نقل‌وانتقال (${formatLocaleDigits(effectiveTaxRate, 'fa')}٪):`}
          </span>
          <span className="font-bold text-slate-800 dark:text-slate-100">
            {formatNumberWithCommas(result.transferTaxToman, !isEn)} {unit}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-slate-500 dark:text-slate-400">
            {isEn ? 'Plate & Green Card:' : 'تعویض پلاک و برگ سبز:'}
          </span>
          <span className="font-bold text-slate-800 dark:text-slate-100">
            {formatNumberWithCommas(result.plateAndGreenCardToman, !isEn)} {unit}
          </span>
        </div>

        {result.notaryPoaToman > 0 && (
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">
              {isEn ? 'Notary POA:' : 'وکالت تعویض پلاک:'}
            </span>
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {formatNumberWithCommas(result.notaryPoaToman, !isEn)} {unit}
            </span>
          </div>
        )}

        {result.notaryDeedFeeToman > 0 && (
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">
              {isEn ? 'Optional Notary Deed:' : 'سند اختیاری محضر:'}
            </span>
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {formatNumberWithCommas(result.notaryDeedFeeToman, !isEn)} {unit}
            </span>
          </div>
        )}

        {result.finesAndTollsToman > 0 && (
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">
              {isEn ? 'Fines & Tolls:' : 'خلافی و عوارض:'}
            </span>
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {formatNumberWithCommas(result.finesAndTollsToman, !isEn)} {unit}
            </span>
          </div>
        )}

        <div className="pt-2.5 border-t border-slate-200 dark:border-slate-700 space-y-1.5">
          <div className="flex justify-between font-bold text-rose-700 dark:text-rose-300">
            <span>{isEn ? 'Seller Legal Share:' : 'سهم قانونی و عرفی فروشنده:'}</span>
            <span data-testid="car-seller-share">
              {formatNumberWithCommas(result.sellerShareToman, !isEn)} {unit}
            </span>
          </div>
          <div className="flex justify-between font-bold text-emerald-700 dark:text-emerald-300">
            <span>{isEn ? 'Buyer Legal Share:' : 'سهم قانونی و عرفی خریدار:'}</span>
            <span data-testid="car-buyer-share">
              {formatNumberWithCommas(result.buyerShareToman, !isEn)} {unit}
            </span>
          </div>
          <div className="flex justify-between pt-1.5 border-t border-slate-200/80 dark:border-slate-800 font-extrabold text-sm text-[#0F1E3D] dark:text-blue-200">
            <span className="flex items-center gap-1.5">
              <Car className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>{isEn ? 'Grand Total Costs:' : 'جمع کل هزینه‌های انتقال:'}</span>
            </span>
            <span data-testid="car-grand-total">
              {formatNumberWithCommas(result.grandTotalToman, !isEn)} {unit}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="w-full py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] text-xs font-bold text-[#0F1E3D] dark:text-blue-200 flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{isEn ? 'Copy Transfer Summary' : 'کپی خلاصه انتقال خودرو'}</span>
        </button>
      </div>
    </div>
  );
};

export const DiyehCalculatorTool: React.FC = () => {
  const { lang, showToast } = useSanadino();
  const isEn = lang === 'en';

  const [monthType, setMonthType] = useState<'regular' | 'haram'>('regular');
  const [customBase, setCustomBase] = useState(String(DIYEH_1405_OFFICIAL_RATES.regularToman));
  const [percentage, setPercentage] = useState('10');
  const [copied, setCopied] = useState(false);

  const handleMonthSwitch = (nextType: 'regular' | 'haram') => {
    setMonthType(nextType);
    setCustomBase(
      String(
        nextType === 'haram'
          ? DIYEH_1405_OFFICIAL_RATES.haramToman
          : DIYEH_1405_OFFICIAL_RATES.regularToman
      )
    );
  };

  const parsedPct = Number(normalizeDigits(percentage).replace(/[^\d.]/g, '')) || 0;
  const parsedBase = Number(normalizeDigits(customBase).replace(/[^\d]/g, '')) || 0;

  const result = calculateDiyeh1405({
    monthType,
    customBaseFullDiyehToman: parsedBase,
    percentage: parsedPct,
  });

  const amountWords = isEn
    ? numberToEnglishWords(result.diyehAmountToman, 'toman')
    : numberToPersianWords(result.diyehAmountToman, 'toman');

  const unit = isEn ? 'Toman' : 'تومان';
  const QUICK_PERCENTAGES = [100, 50, 10, 5, 2];

  const handleCopy = async () => {
    const summary = isEn
      ? `1405 Diyeh Calculation (${monthType === 'haram' ? 'Haram Month' : 'Regular Month'}, ${result.appliedPercentage}%): ${formatNumberWithCommas(
          result.diyehAmountToman,
          false
        )} Toman (${amountWords})`
      : `محاسبه دیه سال ۱۴۰۵ (${monthType === 'haram' ? 'ماه حرام' : 'ماه عادی'} · ${formatLocaleDigits(
          result.appliedPercentage,
          'fa'
        )}٪): ${formatNumberWithCommas(result.diyehAmountToman, true)} تومان (${amountWords})`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      showToast(isEn ? 'Diyeh calculation copied!' : 'نتیجه محاسبه دیه کپی شد.');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast(isEn ? 'Copy unavailable.' : 'کپی خودکار انجام نشد.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 space-y-3.5">
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100/90 dark:bg-[#0D1322]">
          <button
            type="button"
            onClick={() => handleMonthSwitch('regular')}
            className={`py-2 px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              monthType === 'regular'
                ? 'bg-[#0F1E3D] text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {isEn ? 'Regular Month (2.1B Toman)' : 'ماه عادی (۲.۱ میلیارد تومان)'}
          </button>
          <button
            type="button"
            onClick={() => handleMonthSwitch('haram')}
            className={`py-2 px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              monthType === 'haram'
                ? 'bg-[#0F1E3D] text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {isEn ? 'Haram Month (2.8B Toman)' : 'ماه حرام (۲.۸ میلیارد تومان)'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="diyeh-base-rate"
              className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              {isEn ? '1405 Full Diyeh Base (Editable, Toman)' : 'نرخ دیه کامل ۱۴۰۵ (قابل ویرایش - تومان)'}
            </label>
            <input
              id="diyeh-base-rate"
              type="text"
              value={customBase}
              onChange={(e) => setCustomBase(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs font-bold tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="diyeh-percentage"
              className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              {isEn ? 'Injury / Arsh Percentage (%)' : 'درصد دیه یا اَرش پزشکی قانونی (٪)'}
            </label>
            <input
              id="diyeh-percentage"
              type="text"
              value={percentage}
              onChange={(e) => setPercentage(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D1322] px-3 py-2 text-xs font-bold tabular-nums text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            {isEn ? 'Quick Legal Fractions' : 'کسرهای پرکاربرد دیه (کلیک سریع)'}
          </span>
          <div className="flex flex-wrap gap-2">
            {QUICK_PERCENTAGES.map((pct) => {
              const isSelected = Number(parsedPct) === pct;
              return (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setPercentage(String(pct))}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border tabular-nums cursor-pointer ${
                    isSelected
                      ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {isEn ? `${pct}%` : `${formatLocaleDigits(pct, 'fa')}٪`}
                  {pct === 100 && (isEn ? ' (Full)' : ' (کامل)')}
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          {isEn
            ? 'Haram months (Muharram, Rajab, Dhu al-Qi’dah, Dhu al-Hijjah) add one-third strictly for Diyeh Nafs (loss of life).'
            : 'توجه: تغلیظ یک‌سوم در چهار ماه حرام (محرم، رجب، ذی‌القعده و ذی‌الحجه) طبق ماده ۵۵۵ قانون مجازات صرفاً شامل دیه نفس (فوت) است.'}
        </p>
      </div>

      <div className="lg:col-span-5 rounded-2xl bg-slate-50/90 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 text-xs tabular-nums">
        <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>{isEn ? 'Full Base Rate:' : 'مبنای دیه کامل انتخابی:'}</span>
          <span className="font-bold text-slate-700 dark:text-slate-200">
            {formatNumberWithCommas(result.baseFullDiyehToman, !isEn)} {unit}
          </span>
        </div>

        <div className="flex justify-between font-extrabold text-sm text-[#0F1E3D] dark:text-blue-200 pt-1">
          <span className="flex items-center gap-1.5">
            <Scale className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>
              {isEn
                ? `Payable Diyeh (${result.appliedPercentage}%):`
                : `مبلغ دیه (${formatLocaleDigits(result.appliedPercentage, 'fa')}٪):`}
            </span>
          </span>
          <span data-testid="diyeh-amount-toman">
            {formatNumberWithCommas(result.diyehAmountToman, !isEn)} {unit}
          </span>
        </div>

        <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>{isEn ? 'Equivalent in Rial:' : 'معادل به ریال:'}</span>
          <span>
            {formatNumberWithCommas(result.diyehAmountRial, !isEn)} {isEn ? 'Rial' : 'ریال'}
          </span>
        </div>

        {result.appliedPercentage < 100 && (
          <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>{isEn ? 'Remaining of Full Diyeh:' : 'باقیمانده تا دیه کامل:'}</span>
            <span>
              {formatNumberWithCommas(result.remainingFullBalanceToman, !isEn)} {unit}
            </span>
          </div>
        )}

        <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 pt-1.5 border-t border-slate-200 dark:border-slate-700">
          {isEn ? `In words: ${amountWords}` : `به حروف: ${amountWords}`}
        </p>

        <button
          type="button"
          onClick={handleCopy}
          className="w-full py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] text-xs font-bold text-[#0F1E3D] dark:text-blue-200 flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{isEn ? 'Copy Diyeh Summary' : 'کپی خلاصه محاسبه دیه'}</span>
        </button>
      </div>
    </div>
  );
};
