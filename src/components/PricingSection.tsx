import React from 'react';
import { ArrowLeft, ArrowRight, Check, FileText, Sparkles } from 'lucide-react';
import { handleSheenMouseMove, useSanadino } from '../context/SanadinoContext';
import { localizePlan } from '../data/translations';
import { formatNumberWithCommas } from '../utils/numberToPersianWords';
import { CrownBadge } from './CrownBadge';

export const PricingSection: React.FC = () => {
  const { lang, plans, navigateTo, user } = useSanadino();
  const isEn = lang === 'en';

  return (
    <section
      id="pricing"
      className="scroll-mt-24 py-12 sm:py-16 border-t border-slate-200/70 dark:border-slate-800/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-7">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold text-[#0F1E3D] dark:text-blue-300 mb-1">
            {isEn ? '3-Month Passes & Single-Document Unlock' : 'پلن‌های اشتراک سه‌ماهه و خرید تکی اسناد'}
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {isEn
              ? 'Choose the Plan That Fits Your Legal & Office Workflow'
              : 'انتخاب پلن متناسب با نیاز حقوقی و اداری شما'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
            {isEn
              ? 'All office utilities are free. Open Pro or Ultra for complete comparison, FAQ, and unlimited watermark-free exports.'
              : 'تمامی ابزارک‌های محاسباتی رایگان هستند. با کلیک روی هر اشتراک جزئیات کامل، مقایسه و سوالات متداول را ببینید یا سند تکی تنظیم کنید.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {plans.map((rawPlan) => {
            const plan = localizePlan(rawPlan, lang);
            const isActiveUserPlan = user?.plan === plan.id;
            const isPro = plan.id === 'pro';
            const isUltra = plan.id === 'ultra';

            const cardInner = (
              <div
                onMouseMove={handleSheenMouseMove}
                className={`sheen-card h-full rounded-[1.45rem] p-6 flex flex-col justify-between gap-6 text-slate-900 dark:text-white ${
                  isPro
                    ? 'pricing-card-pro'
                    : isUltra
                      ? 'bg-white/95 dark:bg-[#0D1322]/95'
                      : 'liquid-glass-card'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p
                        className={`text-xs font-bold mb-1 ${
                          isUltra
                            ? 'bg-gradient-to-r from-amber-500 via-fuchsia-600 to-cyan-600 bg-clip-text text-transparent'
                            : 'text-sky-700 dark:text-sky-300'
                        }`}
                      >
                        {plan.durationLabel} · {plan.badgeText}
                      </p>
                      <h3 className="text-xl font-extrabold flex items-center gap-2.5">
                        <CrownBadge plan={isUltra ? 'ultra' : 'pro'} size="lg" variant="icon" />
                        <span>{plan.name}</span>
                      </h3>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {plan.subtitle}
                  </p>

                  <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800">
                    <div className="flex items-baseline gap-2 tabular-nums">
                      <span className="text-2xl sm:text-3xl font-extrabold text-[#0F1E3D] dark:text-white">
                        {formatNumberWithCommas(plan.priceToman, !isEn)}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {isEn ? 'Toman / 3 Months' : 'تومان / ۳ ماه'}
                      </span>
                    </div>
                    {plan.originalPriceToman > plan.priceToman && (
                      <p className="text-xs line-through text-slate-400 tabular-nums mt-0.5">
                        {formatNumberWithCommas(plan.originalPriceToman, !isEn)}{' '}
                        {isEn ? 'Toman' : 'تومان'}
                      </p>
                    )}
                  </div>

                  <ul className="space-y-2.5 text-xs sm:text-[13px] text-slate-700 dark:text-slate-200">
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isUltra
                              ? 'text-fuchsia-600 dark:text-amber-300'
                              : 'text-sky-600 dark:text-sky-300'
                          }`}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => navigateTo({ name: 'plan', planId: plan.id })}
                  data-testid={`plan-btn-${plan.id}`}
                  className={`w-full py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    isPro || isUltra
                      ? 'btn-navy-tactile text-white'
                      : 'border border-[#0F1E3D]/30 dark:border-blue-400/40 bg-[#F8FAFC] dark:bg-[#0E1525] text-[#0F1E3D] dark:text-white'
                  }`}
                >
                  <span>
                    {isActiveUserPlan
                      ? isEn
                        ? 'Active Plan · View Details'
                        : 'اشتراک فعال · مشاهده جزئیات'
                      : isEn
                        ? `View ${plan.name} Details`
                        : `مشاهده جزئیات و خرید ${plan.name}`}
                  </span>
                  {isEn ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                </button>
              </div>
            );

            if (isUltra) {
              return (
                <div key={plan.id} className="lg:col-span-4 pricing-card-ultra-wrap">
                  {cardInner}
                </div>
              );
            }

            if (isPro) {
              return (
                <div key={plan.id} className="lg:col-span-4 pricing-card-pro-wrap">
                  {cardInner}
                </div>
              );
            }

            return (
              <div key={plan.id} className="lg:col-span-4">
                {cardInner}
              </div>
            );
          })}

          {/* Single-Document Purchase Card with Smart Pro Upsell Note */}
          <div
            onMouseMove={handleSheenMouseMove}
            className="sheen-card lg:col-span-4 rounded-3xl p-6 liquid-glass-card border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-[#0F1E3D] dark:text-blue-300 mb-1">
                  {isEn ? 'Pay Per Document' : 'بدون نیاز به اشتراک ماهانه'}
                </p>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-300">
                    <FileText className="w-5 h-5" />
                  </span>
                  <span>{isEn ? 'Single Document Unlock' : 'خرید تکی هر سند'}</span>
                </h3>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {isEn
                  ? 'Need just one lease or sale agreement? Draft and preview for free—unlock only when exporting clean files.'
                  : 'اگر فقط به یک قرارداد خاص نیاز دارید، تمام سند را رایگان تنظیم و پیش‌نمایش کنید و تنها هنگام دانلود بدون واترمارک هزینه تکی بپردازید.'}
              </p>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="text-xl sm:text-2xl font-extrabold text-[#0F1E3D] dark:text-white tabular-nums">
                  {isEn ? '29,000 – 49,000 Toman' : '۲۹,۰۰۰ تا ۴۹,۰۰۰ تومان'}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isEn
                    ? 'Pro 3-Month saves 70%+ if you create 4+ documents'
                    : 'اگر بیش از ۴ سند نیاز دارید، پلن پرو ۳ ماهه ۷۰٪ به‌صرفه‌تر است'}
                </p>
              </div>

              <ul className="space-y-2.5 text-xs sm:text-[13px] text-slate-700 dark:text-slate-200">
                <li className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-300 shrink-0 mt-0.5" />
                  <span>
                    {isEn
                      ? 'Full live document preview before payment'
                      : 'مشاهده کامل پیش‌نمایش قرارداد قبل از پرداخت'}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-300 shrink-0 mt-0.5" />
                  <span>
                    {isEn
                      ? 'Includes high-res PNG, PDF & standard Word (.docx)'
                      : 'دریافت همزمان تصویر گالری، PDF استاندارد و فایل Word'}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-300 shrink-0 mt-0.5" />
                  <span>
                    {isEn
                      ? '20% Discount Promo Code: DESKO20'
                      : 'کد تخفیف فعال در پیش‌نمایش: DESKO20'}
                  </span>
                </li>
              </ul>
            </div>

            <a
              href="#studio"
              onClick={(e) => {
                e.preventDefault();
                navigateTo({ name: 'home' }, 'studio');
              }}
              className="w-full py-3 px-4 rounded-xl text-sm font-bold text-center border border-[#0F1E3D]/30 dark:border-blue-400/40 bg-[#F8FAFC] dark:bg-[#0E1525] text-[#0F1E3D] dark:text-white hover:border-[#0F1E3D] transition-colors"
            >
              {isEn ? 'Draft a Contract for Free' : 'انتخاب قرارداد و تنظیم رایگان'}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
