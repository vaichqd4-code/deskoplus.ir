import React from 'react';
import { Check, Crown, FileText, Sparkles } from 'lucide-react';
import { handleSheenMouseMove, useSanadino } from '../context/SanadinoContext';
import { localizePlan } from '../data/translations';
import { formatNumberWithCommas } from '../utils/numberToPersianWords';

export const PricingSection: React.FC = () => {
  const { lang, plans, setCheckoutTarget, user } = useSanadino();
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
              ? 'Every financial calculator and receipt/invoice utility is 100% free. Upgrade to Pro/Ultra for unlimited watermark-free exports or unlock single documents on demand.'
              : 'تمامی ابزارک‌های محاسباتی رایگان هستند. برای خروجی بدون واترمارک اسناد می‌توانید اشتراک پرو/اولترا تهیه کنید یا فقط هزینه همان یک سند را بپردازید.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {plans.map((rawPlan) => {
            const plan = localizePlan(rawPlan, lang);
            const isActiveUserPlan = user?.plan === plan.id;
            return (
              <div
                key={plan.id}
                onMouseMove={handleSheenMouseMove}
                className={`sheen-card lg:col-span-4 rounded-3xl p-6 flex flex-col justify-between gap-6 text-slate-900 dark:text-white ${
                  plan.recommended
                    ? 'bg-white dark:bg-[#131A29] border-2 border-[#0F1E3D] dark:border-blue-400 shadow-lg'
                    : 'liquid-glass-card'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#0F1E3D] dark:text-blue-300 mb-1">
                        {plan.durationLabel} · {plan.badgeText}
                      </p>
                      <h3 className="text-xl font-extrabold flex items-center gap-2">
                        {plan.id === 'ultra' && (
                          <Crown className="w-5 h-5 text-[#0F1E3D] dark:text-blue-300" />
                        )}
                        <span>{plan.name}</span>
                      </h3>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {plan.subtitle}
                  </p>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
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
                        <Check className="w-4 h-4 shrink-0 mt-0.5 text-[#0F1E3D] dark:text-blue-300" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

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
                  className={`w-full py-3 px-4 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                    plan.recommended
                      ? 'btn-navy-tactile text-white'
                      : 'border border-[#0F1E3D]/30 dark:border-blue-400/40 bg-[#F8FAFC] dark:bg-[#0E1525] text-[#0F1E3D] dark:text-white hover:border-[#0F1E3D]'
                  }`}
                >
                  {isActiveUserPlan
                    ? isEn
                      ? 'Your Current Plan is Active'
                      : 'اشتراک فعلی شما فعال است'
                    : isEn
                      ? `Activate ${plan.name}`
                      : `انتخاب و فعال‌سازی ${plan.name}`}
                </button>
              </div>
            );
          })}

          {/* Single-Document Purchase Card */}
          <div
            onMouseMove={handleSheenMouseMove}
            className="sheen-card lg:col-span-4 rounded-3xl p-6 liquid-glass-card flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-[#0F1E3D] dark:text-blue-300 mb-1">
                  {isEn ? 'Pay Per Document' : 'بدون نیاز به اشتراک ماهانه'}
                </p>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#0F1E3D] dark:text-blue-300" />
                  <span>{isEn ? 'Single Document Unlock' : 'خرید تکی هر سند'}</span>
                </h3>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {isEn
                  ? 'Need just a single lease or sale agreement? Draft, customize, and preview your document for free—pay once only when downloading the final clean export.'
                  : 'اگر فقط به یک قرارداد خاص (مثلاً یک اجاره‌نامه یا مبایعه‌نامه خودرو) نیاز دارید، تمام سند را به صورت رایگان تنظیم و پیش‌نمایش کنید و تنها هنگام دانلود فایل نهایی مبلغ تکی را بپردازید.'}
              </p>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="text-xl sm:text-2xl font-extrabold text-[#0F1E3D] dark:text-white tabular-nums">
                  {isEn ? '29,000 – 49,000 Toman' : '۲۹,۰۰۰ تا ۴۹,۰۰۰ تومان'}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isEn
                    ? 'Depends on specialized template · Basic admin docs free'
                    : 'بسته به نوع قرارداد تخصصی · اسناد اداری پایه رایگان'}
                </p>
              </div>

              <ul className="space-y-2.5 text-xs sm:text-[13px] text-slate-700 dark:text-slate-200">
                <li className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-[#0F1E3D] dark:text-blue-400 shrink-0 mt-0.5" />
                  <span>
                    {isEn
                      ? 'Full live document preview before payment'
                      : 'مشاهده کامل پیش‌نمایش قرارداد قبل از پرداخت'}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#0F1E3D] dark:text-blue-400 shrink-0 mt-0.5" />
                  <span>
                    {isEn
                      ? 'Includes high-res PNG, A4/A3 PDF & standard Word (.docx)'
                      : 'دریافت همزمان تصویر گالری، PDF استاندارد و فایل Word'}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#0F1E3D] dark:text-blue-400 shrink-0 mt-0.5" />
                  <span>
                    {isEn
                      ? 'Active 20% discount promo code: DESKO20'
                      : 'کد تخفیف فعال در پیش‌نمایش: DESKO20'}
                  </span>
                </li>
              </ul>
            </div>

            <a
              href="#studio"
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
