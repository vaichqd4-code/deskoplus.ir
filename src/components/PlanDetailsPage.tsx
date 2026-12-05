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
import { formatNumberWithCommas, toPersianDigits } from '../utils/numberToPersianWords';
import { CrownBadge } from './CrownBadge';

export const PlanDetailsPage: React.FC<{ planId: 'pro' | 'ultra' }> = ({ planId }) => {
  const { lang, plans, navigateTo, setCheckoutTarget, user } = useSanadino();
  const isEn = lang === 'en';
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [billingDuration, setBillingDuration] = useState<30 | 90>(90);

  const rawPlan = plans.find((p) => p.id === planId) ?? plans[0];
  const plan = localizePlan(rawPlan, lang);
  const otherPlanRaw = plans.find((p) => p.id !== planId);
  const otherPlan = otherPlanRaw ? localizePlan(otherPlanRaw, lang) : null;

  const isActive = user?.plan === plan.id;
  const displayPrice =
    billingDuration === 30
      ? Math.round((plan.priceToman * 0.45) / 1000) * 1000
      : plan.priceToman;
  const displayOriginalPrice =
    billingDuration === 30
      ? Math.round((plan.originalPriceToman * 0.45) / 1000) * 1000
      : plan.originalPriceToman;

  const comparisonRows = isEn
    ? [
        { label: 'Duration Options & Auto-Expiry', single: '1 Document', pro: '30 or 90 Days', ultra: '30 or 90 Days' },
        { label: 'Watermark-Free PDF / PNG / Layered .docx', single: '1 Export', pro: 'Unlimited', ultra: 'Unlimited' },
        { label: 'Pro ATS Resume Builder & Branding', single: '99,000 T / Resume', pro: '3/mo · Subtle Credit', ultra: 'Unlimited · 8 VIP · ZERO Branding' },
        { label: 'AI Legal Assistant & AI Resume Polisher', single: '—', pro: '—', ultra: 'Coming Soon' },
        { label: 'Stamps, Color Wheel, 3-Mode Watermark & QR', single: 'Basic Stamps', pro: 'Pro Stamps + Watermark', ultra: 'All Stamps + Gallery Seal + QR' },
        { label: 'Luxury Gold Frames, Notary Headers & Seals', single: 'Basic', pro: 'Pro Suite', ultra: 'Full VIP & Luxury Collection' },
        { label: 'Remote Party 2 Online Signing Link', single: 'Included', pro: 'Unlimited', ultra: 'Unlimited' },
      ]
    : [
        { label: 'بازه زمانی و تمدید خودکار بدون کسر وجه', single: 'فقط ۱ سند', pro: '۳۰ یا ۹۰ روزه', ultra: '۳۰ یا ۹۰ روزه' },
        { label: 'خروجی بدون واترمارک Word لایه‌باز / PDF / PNG', single: '۱ بار', pro: 'نامحدود', ultra: 'نامحدود' },
        { label: 'رزومه‌ساز پیشرفته و ۸ قالب رنگی VIP', single: '۹۹,۰۰۰ ت / تک‌رزومه', pro: '۳ رزومه ماهانه + ذکر نام کوچک', ultra: 'نامحدود · ۸ قالب VIP · بدون برندینگ' },
        { label: 'دستیار هوشمند حقوقی AI و بهینه‌ساز متن رزومه', single: 'ندارد', pro: 'ندارد', ultra: 'به‌زودی در اولترا' },
        { label: 'مهرها با چرخه رنگ، واترمارک ۳ حالته و QR اصالت', single: 'مهرهای پایه', pro: 'مهر پرو + واترمارک', ultra: 'همه مهرها + مهر گالری + QR' },
        { label: 'قاب‌های طلایی، سربرگ‌های محضری و مهرهای ویژه', single: 'پایه', pro: 'مجموعه پرو', ultra: 'مجموعه کامل VIP و طلایی' },
        { label: 'ارسال لینک امضای آنلاین به طرف دوم', single: 'دارد', pro: 'نامحدود', ultra: 'نامحدود' },
      ];

  const faqs = isEn
    ? [
        {
          q: 'Is the 3-month subscription automatically renewed?',
          a: 'No. DeskoPlus 30-day and 90-day passes are one-time payments with zero surprise auto-debits. You only renew if you choose to.',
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
          q: 'آیا اشتراک ۳۰ یا ۹۰ روزه پس از پایان به‌صورت خودکار تمدید و کسر وجه می‌شود؟',
          a: 'خیر. تمامی اشتراک‌های دسکو پلاس پرداخت یک‌باره هستند و پس از اتمام دوره بدون کسر وجه خودکار به حالت رایگان بازمی‌گردند.',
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
              <span className="inline-flex items-center gap-2 text-xs font-extrabold text-blue-700 dark:text-sky-300">
                <CrownBadge plan={plan.id} size="md" variant="icon" />
                <span>
                  {billingDuration === 30
                    ? isEn
                      ? '30-Day Pass'
                      : 'اشتراک ۳۰ روزه'
                    : isEn
                      ? '3-Month Pass (90 Days)'
                      : 'اشتراک سه‌ماهه (۹۰ روزه)'}{' '}
                  · {plan.badgeText}
                </span>
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                {plan.name}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {plan.subtitle}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-[#131B2E] border border-slate-200 dark:border-slate-700 p-5 min-w-[260px] space-y-3">
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-[#0D1322]">
                <button
                  type="button"
                  onClick={() => setBillingDuration(30)}
                  className={`min-h-[34px] rounded-lg text-xs font-bold cursor-pointer ${
                    billingDuration === 30
                      ? 'bg-[#0F1E3D] text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {isEn ? '30 Days' : '۳۰ روزه'}
                </button>
                <button
                  type="button"
                  onClick={() => setBillingDuration(90)}
                  className={`min-h-[34px] rounded-lg text-xs font-bold cursor-pointer ${
                    billingDuration === 90
                      ? 'bg-[#0F1E3D] text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {isEn ? '90 Days' : '۹۰ روزه'}
                </button>
              </div>

              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="text-3xl font-extrabold text-[#0F1E3D] dark:text-white">
                  {formatNumberWithCommas(displayPrice, !isEn)}
                </span>
                <span className="text-xs font-bold text-[#0F1E3D] dark:text-sky-300">
                  {isEn
                    ? `Toman / ${billingDuration}d`
                    : `تومان / ${toPersianDigits(billingDuration)} روز`}
                </span>
              </div>
              {displayOriginalPrice > displayPrice && (
                <p className="text-xs line-through text-slate-400 tabular-nums">
                  {formatNumberWithCommas(displayOriginalPrice, !isEn)}{' '}
                  {isEn ? 'Toman' : 'تومان'}
                </p>
              )}

              <button
                type="button"
                onClick={() =>
                  setCheckoutTarget({
                    type: plan.id,
                    id: plan.id,
                    title: `${plan.name} (${
                      billingDuration === 30
                        ? isEn
                          ? '30 Days'
                          : '۳۰ روزه'
                        : isEn
                          ? '90 Days'
                          : '۹۰ روزه'
                    })`,
                    priceToman: displayPrice,
                    durationDays: billingDuration,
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
