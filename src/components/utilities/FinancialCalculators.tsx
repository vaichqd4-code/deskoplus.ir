import React, { useState } from 'react';
import { BadgePercent, Check, Copy } from 'lucide-react';
import { useSanadino } from '../../context/SanadinoContext';
import {
  calculateLoanAndPenalty,
  calculateRealEstateCommission,
  calculateSalaryAndBenefits,
  convertDepositAndRent,
} from '../../utils/calculators';
import {
  formatLocaleDigits,
  formatNumberWithCommas,
  normalizeDigits,
  numberToEnglishWords,
  numberToPersianWords,
  persianWordsToNumber,
} from '../../utils/numberToPersianWords';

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
  const [dealType, setDealType] = useState<'sale' | 'rent'>('rent');
  const [salePrice, setSalePrice] = useState('5000000000');
  const [deposit, setDeposit] = useState('400000000');
  const [monthlyRent, setMonthlyRent] = useState('15000000');
  const [targetDeposit, setTargetDeposit] = useState('600000000');

  const commission = calculateRealEstateCommission({
    dealType,
    salePriceToman: Number(normalizeDigits(salePrice)) || 0,
    depositToman: Number(normalizeDigits(deposit)) || 0,
    monthlyRentToman: Number(normalizeDigits(monthlyRent)) || 0,
  });

  const converted = convertDepositAndRent({
    baseDepositToman: Number(normalizeDigits(deposit)) || 0,
    baseRentToman: Number(normalizeDigits(monthlyRent)) || 0,
    targetDepositToman: Number(normalizeDigits(targetDeposit)) || 0,
    ratio: 30,
  });

  const unit = lang === 'en' ? 'Toman' : 'تومان';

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
                {lang === 'en' ? 'Equivalent Monthly Rent: ' : 'اجاره جدید معادل: '}
                {formatNumberWithCommas(converted.monthlyRentToman, lang === 'fa')} {unit}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="lg:col-span-5 rounded-2xl bg-slate-50/80 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs tabular-nums">
        <div className="flex justify-between">
          <span className="text-slate-500 dark:text-slate-400">
            {lang === 'en' ? 'Base Commission (Per Party):' : 'کمیسیون پایه هر طرف:'}
          </span>
          <span className="font-bold text-slate-800 dark:text-slate-100">
            {formatNumberWithCommas(commission.baseCommissionPerParty, lang === 'fa')} {unit}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500 dark:text-slate-400">
            {lang === 'en' ? 'VAT (10%):' : 'مالیات ارزش افزوده (۱۰٪):'}
          </span>
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            {formatNumberWithCommas(commission.vatPerParty, lang === 'fa')} {unit}
          </span>
        </div>
        <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 font-extrabold text-sm text-[#0F1E3D] dark:text-blue-200">
          <span>{lang === 'en' ? 'Payable Per Party:' : 'قابل پرداخت هر طرف:'}</span>
          <span>
            {formatNumberWithCommas(commission.totalPerParty, lang === 'fa')} {unit}
          </span>
        </div>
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
