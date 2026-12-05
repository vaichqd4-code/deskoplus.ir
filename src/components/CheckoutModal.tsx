import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Info,
  ShieldCheck,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { formatNumberWithCommas } from '../utils/numberToPersianWords';

export const CheckoutModal: React.FC = () => {
  const {
    lang,
    plans,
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
  const [cardCopied, setCardCopied] = useState(false);

  if (!checkoutTarget) return null;

  const finalPrice = discountApplied
    ? Math.round(checkoutTarget.priceToman * 0.8)
    : checkoutTarget.priceToman;

  const proPlan = plans.find((p) => p.id === 'pro') ?? plans[0];
  const ultraPlan = plans.find((p) => p.id === 'ultra') ?? plans[1] ?? proPlan;
  const activeDuration: 30 | 90 = checkoutTarget.durationDays ?? 90;

  const switchPlanDuration = (days: 30 | 90) => {
    if (checkoutTarget.type !== 'pro' && checkoutTarget.type !== 'ultra') return;
    const basePlan = checkoutTarget.type === 'ultra' ? ultraPlan : proPlan;
    const adjustedPrice =
      days === 30 ? Math.round(basePlan.priceToman * 0.45 / 1000) * 1000 : basePlan.priceToman;
    setCheckoutTarget({
      ...checkoutTarget,
      durationDays: days,
      priceToman: adjustedPrice,
      title: isEn
        ? `${checkoutTarget.type === 'ultra' ? 'Ultra' : 'Pro'} ${days === 30 ? '1-Month' : '3-Month'} Pass`
        : `اشتراک ${days === 30 ? 'یک‌ماهه (۳۰ روزه)' : 'سه‌ماهه (۹۰ روزه)'} ${checkoutTarget.type === 'ultra' ? 'اولترا' : 'پرو'}`,
    });
  };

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

  const handleCopyCard = async () => {
    try {
      await navigator.clipboard.writeText(
        (settings.paymentCardNumber || '').replace(/\s+/g, '')
      );
      setCardCopied(true);
      showToast(isEn ? 'Card number copied!' : 'شماره کارت با موفقیت کپی شد.');
      setTimeout(() => setCardCopied(false), 2000);
    } catch {
      showToast(isEn ? 'Select and copy the card number.' : 'لطفاً شماره کارت را کپی کنید.');
    }
  };

  const handleDemoUnlock = () => {
    unlockPurchase(checkoutTarget);
    showToast(
      isEn
        ? 'Payment verified — full watermark-free export unlocked!'
        : 'پرداخت با موفقیت تایید شد و دسترسی فایل باز شد!'
    );
    setGatewayClicked(false);
    setCheckoutTarget(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Order Summary & Checkout' : 'خلاصه سفارش و پرداخت'}
    >
      <div className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-[#1E3A6E] shadow-2xl">
        <div className="bg-[#0F1E3D] text-white px-5 py-4 flex items-center justify-between sticky top-0 z-10">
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
          {/* Smart Pro/Ultra Upgrade Upsell when unlocking a single document, resume, or tool */}
          {(checkoutTarget.type === 'single_doc' ||
            checkoutTarget.type === 'single_resume' ||
            checkoutTarget.type === 'single_tool') &&
            proPlan && (
              <div className="rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 border border-blue-200 dark:border-blue-800 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0F1E3D] dark:text-blue-200">
                    <Sparkles className="w-4 h-4 text-blue-600 dark:text-sky-300" />
                    <span>
                      {checkoutTarget.type === 'single_resume'
                        ? isEn
                          ? 'Best Value: Ultra Unlimited Resumes (Zero Branding)'
                          : 'پیشنهاد ویژه: اشتراک اولترا (رزومه نامحدود بدون برندینگ)'
                        : isEn
                          ? 'Smart Upgrade: Pro 3-Month Pass'
                          : 'پیشنهاد هوشمند: اشتراک ۳ ماهه پرو'}
                    </span>
                  </span>
                  <span className="text-[11px] font-bold text-blue-700 dark:text-sky-300 tabular-nums">
                    {formatNumberWithCommas(
                      checkoutTarget.type === 'single_resume'
                        ? ultraPlan.priceToman
                        : proPlan.priceToman,
                      !isEn
                    )}{' '}
                    {isEn ? 'T' : 'تومان'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  {checkoutTarget.type === 'single_resume'
                    ? isEn
                      ? 'Ultra unlocks unlimited branding-free resumes and all 10 designer templates (5 VIP) for 90 days (AI Polisher coming soon).'
                      : 'با پلن اولترا رزومه نامحدود و کاملاً بدون نام دسکو پلاس + هر ۱۰ قالب گرافیکی (۵ طرح VIP) را تا ۳ ماه دارید (دستیار AI به‌زودی فعال می‌شود).'
                    : isEn
                      ? 'Unlock ALL 29 contracts and unlimited invoices/receipts for 3 months instead of paying once.'
                      : 'با اشتراک پرو به جای پرداخت تکی، تمام قراردادها و خروجی فاکتور و رسید را تا ۳ ماه نامحدود و بدون واترمارک دریافت کنید.'}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    checkoutTarget.type === 'single_resume'
                      ? setCheckoutTarget({
                          type: 'ultra',
                          id: 'ultra',
                          durationDays: 90,
                          title: isEn
                            ? 'Ultra 3-Month Unlimited Pass'
                            : 'اشتراک ۳ ماهه اولترا (۹۰ روزه)',
                          priceToman: ultraPlan.priceToman,
                        })
                      : setCheckoutTarget({
                          type: 'pro',
                          id: 'pro',
                          durationDays: 90,
                          title: isEn
                            ? 'Pro 3-Month Unlimited Pass'
                            : 'اشتراک ۳ ماهه پرو (۹۰ روزه)',
                          priceToman: proPlan.priceToman,
                        })
                  }
                  className="px-3 py-1.5 rounded-lg bg-[#0F1E3D] text-white text-[11px] font-bold cursor-pointer"
                >
                  {checkoutTarget.type === 'single_resume'
                    ? isEn
                      ? 'Switch to Ultra Unlimited'
                      : 'تبدیل سفارش به اشتراک اولترا'
                    : isEn
                      ? 'Switch to Pro Unlimited'
                      : 'تبدیل سفارش به اشتراک پرو'}
                </button>
              </div>
            )}

          {(checkoutTarget.type === 'pro' || checkoutTarget.type === 'ultra') && (
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-slate-100/80 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200 px-2">
                {isEn ? 'Billing Duration:' : 'مدت اعتبار اشتراک:'}
              </span>
              <div className="flex gap-1.5">
                {([30, 90] as const).map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => switchPlanDuration(days)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                      activeDuration === days
                        ? 'bg-[#0F1E3D] text-white'
                        : 'bg-white dark:bg-[#131B2E] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {days === 30
                      ? isEn
                        ? '30 Days'
                        : '۳۰ روزه'
                      : isEn
                        ? '90 Days (Best)'
                        : '۹۰ روزه (به‌صرفه)'}
                  </button>
                ))}
              </div>
            </div>
          )}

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

          {/* Direct Card-to-Card Payment Info (Admin Editable) */}
          <div className="rounded-2xl bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0F1E3D] dark:text-blue-200">
                {isEn ? 'Direct Card-to-Card Transfer' : 'پرداخت کارت‌به‌کارت مستقیم'}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {settings.paymentCardHolder || 'دسکو پلاس'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-xl bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700 px-3 py-2">
              <span
                dir="ltr"
                className="text-sm font-extrabold tracking-wider text-slate-900 dark:text-white tabular-nums"
              >
                {settings.paymentCardNumber || '6037-9975-0000-1234'}
              </span>
              <button
                type="button"
                onClick={handleCopyCard}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0F1E3D]/10 dark:bg-blue-500/20 text-[#0F1E3D] dark:text-blue-200 text-[11px] font-bold cursor-pointer"
              >
                {cardCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{cardCopied ? (isEn ? 'Copied' : 'کپی شد') : isEn ? 'Copy' : 'کپی'}</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              {isEn
                ? 'After card transfer, send your receipt to Telegram support or use instant verification below.'
                : 'پس از واریز، تصویر فیش را به پشتیبانی تلگرام ارسال کنید یا برای تست سریع از دکمه تایید پایین استفاده نمایید.'}
            </p>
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
            onClick={() => setGatewayClicked(true)}
            className="btn-navy-tactile w-full text-white font-bold text-sm py-3.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShieldCheck className="w-5 h-5" />
            <span>{isEn ? 'Proceed to Online Bank Gateway' : 'اتصال به درگاه پرداخت بانکی'}</span>
          </button>

          {gatewayClicked && (
            <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-3.5 flex items-start gap-2.5 text-xs text-slate-800 dark:text-slate-100">
              <Info className="w-4 h-4 text-[#0F1E3D] dark:text-blue-300 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                {isEn
                  ? 'Live bank gateway integration is finalizing certification. Use the Card-to-Card details above or the demo unlock below.'
                  : 'درگاه شاپرک در حال تایید نهایی است؛ می‌توانید از شماره کارت بالا استفاده کنید یا حالت تست پرداخت را تایید نمایید.'}
              </p>
            </div>
          )}

          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-3.5 space-y-3 bg-slate-50/70 dark:bg-[#0D1322]">
            <label className="flex items-center justify-between gap-2 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer">
              <span>
                {isEn ? 'Instant Demo Unlock Mode' : 'تایید آزمایشی پرداخت (دمو)'}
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
                    : 'تایید پرداخت و باز کردن فوری فایل'}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
