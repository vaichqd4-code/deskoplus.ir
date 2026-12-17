import React from 'react';
import { useSanadino } from '../context/SanadinoContext';
import { HOME_FAQ } from '../data/homeFaq';

const GUIDE_LINKS = [
  { href: '/?article=how-to-write-rental-contract', fa: 'راهنمای نوشتن اجاره‌نامه', en: 'How to draft a lease' },
  { href: '/?article=freelance-contract-checklist', fa: 'چک‌لیست قرارداد فریلنسری', en: 'Freelance contract checklist' },
  { href: '/?tool=invoice', fa: 'ساخت فاکتور فروش آنلاین', en: 'Build an online sales invoice' },
  { href: '/resume-builder', fa: 'رزومه‌ساز فارسی و انگلیسی', en: 'Persian and English resume builder' },
] as const;

export const HomeFaq: React.FC = () => {
  const { lang } = useSanadino();
  const isEn = lang === 'en';

  return (
    <section
      id="questions"
      aria-labelledby="home-faq-title"
      className="scroll-mt-24 border-t border-slate-200/70 py-12 dark:border-slate-800/70 sm:py-16"
    >
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6">
        <div className="max-w-3xl space-y-2">
          <h2 id="home-faq-title" className="text-xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            {isEn ? 'Frequently asked questions' : 'سؤال‌های متداول درباره دسکو پلاس'}
          </h2>
          <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
            {isEn
              ? 'From choosing a contract template to reviewing the file you share or print.'
              : 'از انتخاب قالب قرارداد تا بررسی فایلی که می‌خواهید بفرستید یا چاپ کنید.'}
          </p>
        </div>

        <div className="grid gap-3">
          {HOME_FAQ.map((item) => (
            <details
              key={item.question}
              className="group rounded-2xl border border-slate-200 bg-white px-4 py-3.5 dark:border-slate-700 dark:bg-[#131A29]"
            >
              <summary className="cursor-pointer text-sm font-bold leading-7 text-slate-900 dark:text-white sm:text-base">
                {isEn ? item.questionEn : item.question}
              </summary>
              <p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-200">
                {isEn ? item.answerEn : item.answer}
              </p>
            </details>
          ))}
        </div>

        <nav aria-labelledby="home-next-title">
          <h3 id="home-next-title" className="mb-2 text-sm font-bold text-slate-900 dark:text-white">
            {isEn ? 'Start with a guide or tool' : 'راهنما و ابزار برای شروع'}
          </h3>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm leading-7">
            {GUIDE_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="font-semibold text-blue-800 underline decoration-blue-300 underline-offset-4 hover:text-blue-600 dark:text-blue-200"
                >
                  {isEn ? link.en : link.fa}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
};
