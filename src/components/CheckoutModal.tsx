import React, { useState } from 'react';
import { CheckCircle2, CreditCard, Info, ShieldCheck, Tag, X } from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { formatNumberWithCommas } from '../utils/numberToPersianWords';

export const CheckoutModal: React.FC = () => {
  const {
    lang,
    checkoutTarget,
    setCheckoutTarget,
    settings,
    setSettings,
    unlockPurchase,
    showToast,
  } = useSanadino();

  const isEn = lang === 'en';
  const [couponInput, setCouponInput] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);
  const [couponMessage, setCouponMessage] = useState('');
  const [gatewayClicked, setGatewayClicked] = useState(false);

  if (!checkoutTarget) return null;

  const finalPrice = discountApplied
    ? Math.round(checkoutTarget.priceToman * 0.8)
    : checkoutTarget.priceToman;

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (code === 'DESKO20' || code === 'DESKOPLUS' || code === 'SANAD20' || code === 'SANADINO') {
      setDiscountApplied(true);
      setCouponMessage(
        isEn ? '20% promo discount applied!' : 'کد تخفیف ۲۰٪ با موفقیت اعمال شد.'
      );
    } else {
      setDiscountApplied(false);
      setCouponMessage(
        isEn
          ? 'Invalid promo code. Try DESKO20.'
          : 'کد تخفیف معتبر نیست. (کد فعال: DESKO20)'
      );
    }
  };

  const handleConnectGateway = () => {
    setGatewayClicked(true);
  };

  const handleDemoUnlock = () => {
    unlockPurchase(checkoutTarget);
    showToast(
      isEn
        ? 'Demo payment verified — full watermark-free export unlocked!'
        : 'پرداخت آزمایشی با موفقیت تایید شد و دسترسی فایل باز شد!'
    );
    setGatewayClicked(false);
    setCheckoutTarget(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Order Summary & Checkout' : 'خلاصه سفارش و پرداخت'}
    >
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-[#1E3A6E] shadow-2xl overflow-hidden">
        <div className="bg-[#0F1E3D] text-white px-5 py-4 flex items-center justify-between">
          <h3 className="text-base font-extrabold flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-blue-300" />
            <span>{isEn ? 'Complete Purchase & Unlock' : 'تکمیل خرید و دریافت فایل نهایی'}</span>
          </h3>
          <button
            type="button"
            onClick={() => {
              setGatewayClicked(false);
              setCheckoutTarget(null);
            }}
            aria-label={isEn ? 'Close checkout' : 'بستن پنجره پرداخت'}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          <div className="rounded-2xl bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isEn ? 'Selected Item:' : 'عنوان انتخاب‌شده:'}
            </p>
            <p className="text-sm font-extrabold text-slate-900 dark:text-white">
              {checkoutTarget.title}
            </p>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between tabular-nums">
              <span className="text-xs text-slate-600 dark:text-slate-300">
                {isEn ? 'Total Payable:' : 'مبلغ قابل پرداخت:'}
              </span>
              <span className="text-lg font-extrabold text-[#0F1E3D] dark:text-blue-200">
                {formatNumberWithCommas(finalPrice, !isEn)} {isEn ? 'Toman' : 'تومان'}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
              {isEn ? 'Discount Code (Demo: DESKO20)' : 'کد تخفیف (کد آزمایشی: DESKO20)'}
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="DESKO20"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] ps-3 pe-8 py-2 text-xs text-slate-900 dark:text-white uppercase"
                />
                <Tag className="w-3.5 h-3.5 text-slate-400 absolute end-3 top-2.5" />
              </div>
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="px-4 py-2 rounded-xl text-xs font-bold border border-[#0F1E3D] text-[#0F1E3D] dark:border-blue-400 dark:text-blue-200 hover:bg-[#0F1E3D]/5 cursor-pointer"
              >
                {isEn ? 'Apply' : 'اعمال'}
              </button>
            </div>
            {couponMessage && (
              <p
                className={`text-[11px] font-semibold ${
                  discountApplied
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {couponMessage}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleConnectGateway}
            className="btn-navy-tactile w-full text-white font-bold text-sm py-3.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShieldCheck className="w-5 h-5" />
            <span>{isEn ? 'Proceed to Secure Gateway' : 'اتصال به درگاه پرداخت بانکی'}</span>
          </button>

          {gatewayClicked && (
            <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-3.5 flex items-start gap-2.5 text-xs text-slate-800 dark:text-slate-100">
              <Info className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                {isEn
                  ? 'Live bank gateway integration is finalizing certification. Use the demo verification toggle below to test unlocking.'
                  : 'درگاه پرداخت آنلاین در حال اتصال و تایید نهایی است و به زودی فعال می‌شود.'}
              </p>
            </div>
          )}

          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-3.5 space-y-3 bg-slate-50/70 dark:bg-[#0D1322]">
            <label className="flex items-center justify-between gap-2 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer">
              <span>
                {isEn ? 'Enable Demo Unlock Mode (Admin Test)' : 'حالت تست پرداخت موفق (پیش‌نمایش ادمین)'}
              </span>
              <input
                type="checkbox"
                checked={settings.gatewayDemoMode}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, gatewayDemoMode: e.target.checked }))
                }
                className="accent-[#0F1E3D] w-4 h-4"
              />
            </label>

            {settings.gatewayDemoMode && (
              <button
                type="button"
                onClick={handleDemoUnlock}
                className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {isEn
                    ? 'Confirm Demo Payment & Unlock Immediately'
                    : 'تایید آزمایشی پرداخت و باز کردن فوری فایل'}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
