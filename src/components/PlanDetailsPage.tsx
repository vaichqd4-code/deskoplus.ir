import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { localizePlan } from '../data/translations';
import { formatNumberWithCommas } from '../utils/numberToPersianWords';
import { CrownBadge } from './CrownBadge';

export const PlanDetailsPage: React.FC<{ planId: 'pro' | 'ultra' }> = ({ planId }) => {
  const { lang, plans, navigateTo, setCheckoutTarget, user } = useSanadino();
  const isEn = lang === 'en';
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const rawPlan = plans.find((p) => p.id === planId) ?? plans[0];
  const plan = localizePlan(rawPlan, lang);
  const otherPlanRaw = plans.find((p) => p.id !== planId);
  const otherPlan = otherPlanRaw ? localizePlan(otherPlanRaw, lang) : null;

  const isActive = user?.plan === plan.id;

  const comparisonRows = isEn
    ? [
        { label: 'Duration & Validity', single: '1 Document', pro: '3 Months', ultra: '3 Months' },
        { label: 'Watermark-Free PDF / PNG / Layered .docx', single: '1 Export', pro: 'Unlimited', ultra: 'Unlimited' },
        { label: '27+ Specialized Contract & Notice Templates', single: 'Single Paid', pro: 'Unlimited', ultra: 'Unlimited + VIP' },
        { label: '30+ Ready Stamps & Custom Gallery Image Layer', single: '8 Free Stamps', pro: '19 Pro Stamps', ultra: '30+ All Stamps + Gallery Seal' },
        { label: 'Remote Party 2 Online Signing Link', single: 'Included', pro: 'Unlimited', ultra: 'Unlimited' },
        { label: 'Direct Phone & Telegram Support', single: 'Standard', pro: 'Fast Track', ultra: 'VIP Priority Desk' },
      ]
    : [
        { label: 'مدت اعتبار و دسترسی', single: 'فقط ۱ سند', pro: '۳ ماه کامل', ultra: '۳ ماه کامل' },
        { label: 'خروجی بدون واترمارک Word لایه‌باز / PDF / PNG', single: '۱ بار', pro: 'نامحدود', ultra: 'نامحدود' },
        { label: '۲۷+ قالب تخصصی حقوقی، ملکی و شرکتی', single: 'خرید تکی', pro: 'نامحدود', ultra: 'نامحدود + ویژه' },
        { label: '۳۰+ مهر آماده، مهر متنی دلخواه و لایه تصویر گالری', single: '۸ مهر رایگان', pro: '۱۹ مهر پرو', ultra: 'همه ۳۰+ مهر + مهر تصویر گالری' },
        { label: 'ارسال لینک امضای آنلاین به طرف دوم', single: 'دارد', pro: 'نامحدود', ultra: 'نامحدود' },
        { label: 'پشتیبانی تلفنی و تلگرام', single: 'عادی', pro: 'سریع', ultra: 'اولویت VIP' },
      ];

  const faqs = isEn
    ? [
        {
          q: 'Is the 3-month subscription automatically renewed?',
          a: 'No. DeskoPlus 3-month passes are one-time payments with zero surprise auto-debits. You only renew if you choose to.',
        },
        {
          q: 'Can I save my documents longer than 7 days?',
          a: 'Yes. Every saved document stays automatically in your archive for 7 days, and you can toggle "Keep Permanently" on important contracts.',
        },
        {
          q: 'What promo code works right now?',
          a: 'Use DESKO20 in the checkout step to unlock an instant 20% discount on any plan or single document.',
        },
      ]
    : [
        {
          q: 'آیا اشتراک ۳ ماهه پس از پایان به‌صورت خودکار تمدید و کسر وجه می‌شود؟',
          a: 'خیر. تمامی اشتراک‌های دسکو پلاس پرداخت یک‌باره ۳ ماهه هستند و بدون اجازه شما هیچ مبلغی برداشت نمی‌شود.',
        },
        {
          q: 'اسناد تنظیم‌شده تا چه زمانی در بایگانی باقی می‌مانند؟',
          a: 'به‌طور پیش‌فرض هر سند ۷ روز در بایگانی شما نگهداری می‌شود و با زدن دکمه «نگه‌داری دائمی» می‌توانید اسناد مهم را برای همیشه حفظ کنید.',
        },
        {
          q: 'چگونه تخفیف ۲۰ درصدی را اعمال کنم؟',
          a: 'در صفحه پرداخت که با کلیک روی «ادامه و پرداخت» باز می‌شود، کد DESKO20 را وارد کنید تا ۲۰٪ تخفیف روی مبلغ نهایی اعمال شود.',
        },
      ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigateTo({ name: 'home' }, 'pricing')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A29] text-xs sm:text-sm font-bold text-[#0F1E3D] dark:text-slate-100 hover:border-[#0F1E3D] cursor-pointer"
        >
          {isEn ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
          <span>{isEn ? 'Back to All Plans' : 'بازگشت به پلن‌ها'}</span>
        </button>

        {otherPlan && (
          <button
            type="button"
            onClick={() => navigateTo({ name: 'plan', planId: otherPlan.id })}
            className="text-xs font-bold text-[#0F1E3D] dark:text-blue-300 hover:underline cursor-pointer"
          >
            {isEn ? `Compare with ${otherPlan.name}` : `مقایسه با ${otherPlan.name}`}
          </button>
        )}
      </div>

      {/* Hero Summary Card */}
      <div
        className={
          plan.id === 'ultra' ? 'pricing-card-ultra-wrap' : 'pricing-card-pro-wrap'
        }
      >
        <div
          className={`rounded-[1.45rem] p-6 sm:p-8 space-y-6 ${
            plan.id === 'ultra'
              ? 'bg-white/95 dark:bg-[#0D1322]/95'
              : 'pricing-card-pro'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="inline-flex items-center gap-2 text-xs font-bold text-blue-700 dark:text-sky-300">
                <CrownBadge plan={plan.id} size="md" variant="icon" />
                <span>
                  {plan.durationLabel} · {plan.badgeText}
                </span>
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                {plan.name}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {plan.subtitle}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700 p-5 min-w-[240px] space-y-3">
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="text-3xl font-extrabold text-[#0F1E3D] dark:text-white">
                  {formatNumberWithCommas(plan.priceToman, !isEn)}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {isEn ? 'Toman' : 'تومان'}
                </span>
              </div>
              {plan.originalPriceToman > plan.priceToman && (
                <p className="text-xs line-through text-slate-400 tabular-nums">
                  {formatNumberWithCommas(plan.originalPriceToman, !isEn)}{' '}
                  {isEn ? 'Toman' : 'تومان'}
                </p>
              )}

              <button
                type="button"
                onClick={() =>
                  setCheckoutTarget({
                    type: plan.id,
                    id: plan.id,
                    title: `${plan.name} (${plan.durationLabel})`,
                    priceToman: plan.priceToman,
                  })
                }
                className="btn-navy-tactile w-full py-3.5 px-5 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {isActive
                    ? isEn
                      ? 'Active · Renew or Extend'
                      : 'اشتراک فعال · تمدید'
                    : isEn
                      ? 'Continue to Checkout'
                      : 'ادامه و پرداخت'}
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-200/70 dark:border-slate-800">
            {plan.features.map((feat, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pro vs Ultra vs Single Comparison Table */}
      <div className="rounded-3xl bg-white dark:bg-[#131A29] border border-slate-200 dark:border-slate-800 p-5 sm:p-7 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#0F1E3D] dark:text-blue-300" />
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {isEn ? 'Plan Comparison Overview' : 'مقایسه سریع خرید تکی، پرو و اولترا'}
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-start border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                <th className="py-3 px-2 text-start font-bold">{isEn ? 'Feature' : 'ویژگی'}</th>
                <th className="py-3 px-2 text-center font-bold">{isEn ? 'Single Doc' : 'خرید تکی'}</th>
                <th className="py-3 px-2 text-center font-bold text-blue-700 dark:text-sky-300">
                  {isEn ? 'Pro' : 'پرو'}
                </th>
                <th className="py-3 px-2 text-center font-bold text-violet-700 dark:text-violet-300">
                  {isEn ? 'Ultra' : 'اولترا'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {comparisonRows.map((row, idx) => (
                <tr key={idx}>
                  <td className="py-3 px-2 font-medium text-slate-800 dark:text-slate-200">
                    {row.label}
                  </td>
                  <td className="py-3 px-2 text-center text-slate-500 dark:text-slate-400">
                    {row.single}
                  </td>
                  <td className="py-3 px-2 text-center font-bold text-[#0F1E3D] dark:text-blue-200">
                    {row.pro}
                  </td>
                  <td className="py-3 px-2 text-center font-bold text-violet-700 dark:text-violet-300">
                    {row.ultra}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Plan FAQ Accordion */}
      <div className="rounded-3xl bg-white dark:bg-[#131A29] border border-slate-200 dark:border-slate-800 p-5 sm:p-7 space-y-3">
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
          {isEn ? 'Subscription FAQ' : 'سوالات متداول اشتراک‌ها'}
        </h2>
        <div className="space-y-2.5">
          {faqs.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D1322] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start text-xs sm:text-sm font-bold text-[#0F1E3D] dark:text-white cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
