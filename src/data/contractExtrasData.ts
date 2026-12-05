import { ContractTemplate, OptionalClauseOption } from '../types/sanadino';

const RENTAL_EXTRAS: OptionalClauseOption[] = [
  {
    id: 'rent-parking-storage',
    titleFa: 'شرایط دقیق پارکینگ، انباری و مشاعات',
    titleEn: 'Parking, Storage & Common Areas',
    descriptionFa: 'تعیین موقعیت دقیق پارکینگ و انباری سندی و نحوه استفاده از مشاعات ساختمان.',
    descriptionEn: 'Specifies designated parking stall, storage room, and shared building rules.',
    clauseTextFa:
      'تبصره (پارکینگ و انباری): یک باب پارکینگ اختصاصی و انباری سندی مطابق شماره واحد در اختیار مستاجر قرار می‌گیرد و پارک خودروی اضافه در مشاعات ممنوع است.',
    clauseTextEn:
      'Addendum (Parking & Storage): One designated parking space and private storage locker belong exclusively to the Tenant; extra vehicles in common areas are prohibited.',
  },
  {
    id: 'rent-renovation-pet',
    titleFa: 'تغییرات دکوراسیون و نگهداری حیوان خانگی',
    titleEn: 'Interior Modifications & Pet Policy',
    descriptionFa: 'الزام به اخذ اجازه کتبی برای تغییرات ساختاری و ضوابط نگهداری حیوانات خانگی.',
    descriptionEn: 'Requires landlord consent for structural changes and defines pet custody terms.',
    clauseTextFa:
      'تبصره (تغییرات و نگهداری حیوان خانگی): هرگونه تغییر در تاسیسات، رنگ‌آمیزی غیرمتعارف یا نگهداری حیوان خانگی منوط به موافقت کتبی موجر و رعایت آسایش همسایگان خواهد بود.',
    clauseTextEn:
      'Addendum (Alterations & Pets): Any structural modification, non-standard repainting, or keeping of pets requires prior written Landlord approval and neighbor compliance.',
  },
  {
    id: 'rent-check-eviction',
    titleFa: 'چک تخلیه و صورتجلسه تحویل کنتورها',
    titleEn: 'Vacate Security & Utility Meter Handover',
    descriptionFa: 'تسویه قبوض آب، برق، گاز و شارژ ساختمان همزمان با تحویل کلید.',
    descriptionEn: 'Final clearance of utility meters and HOA charges at key return.',
    clauseTextFa:
      'تبصره (تسویه قبوض و تخلیه): مستاجر متعهد است هنگام تخلیه، تسویه‌حساب کامل قبوض آب، برق، گاز و شارژ ساختمان را مطابق قرائت روز کنتورها به موجر ارائه نماید.',
    clauseTextEn:
      'Addendum (Utilities Settlement): At move-out, Tenant shall provide full paid clearance receipts for water, electricity, gas, and HOA fees matching closing meter readings.',
  },
];

const FREELANCE_EXTRAS: OptionalClauseOption[] = [
  {
    id: 'free-milestones',
    titleFa: 'زمان‌بندی پرداخت مرحله‌ای (Milestone)',
    titleEn: 'Staged Milestone Payments',
    descriptionFa: 'تقسیم دقیق مبلغ به ۳ قسط قابل سنجش با توقف پروژه در صورت تاخیر پرداخت.',
    descriptionEn: 'Splits fee into 3 verifiable milestones with pause rights on delayed payment.',
    clauseTextFa:
      'تبصره (پرداخت مرحله‌ای): در صورت تاخیر بیش از ۵ روز کاری کارفرما در پرداخت هر مرحله، زمان‌بندی تحویل مراحل بعدی به همان نسبت تمدید و مجری مجاز به تعلیق موقت کار است.',
    clauseTextEn:
      'Addendum (Milestone Delays): Should Client payment exceed 5 business days past milestone approval, delivery deadlines shift proportionally with temporary work suspension rights.',
  },
  {
    id: 'free-revision-cap',
    titleFa: 'سقف بازنگری‌ها و تعرفه تغییرات خارج از قرارداد',
    titleEn: 'Revision Cap & Out-of-Scope Rate',
    descriptionFa: 'جلوگیری از افزایش بی‌رویه درخواست‌ها (Scope Creep) پس از تایید فاز طراحی.',
    descriptionEn: 'Prevents scope creep after milestone sign-off with separate change-order billing.',
    clauseTextFa:
      'تبصره (تغییرات خارج از اسکوپ): هرگونه قابلیت جدید یا تغییر اساسی پس از تایید مکتوب کارفرما در پایان هر مرحله، مشمول برآورد زمان و هزینه جداگانه طی الحاقیه خواهد بود.',
    clauseTextEn:
      'Addendum (Change Requests): Any new feature or fundamental revision requested after written milestone sign-off constitutes an out-of-scope change subject to a separate quote.',
  },
  {
    id: 'free-ip-escrow',
    titleFa: 'انتقال مالکیت سورس‌کد منوط به تسویه نهایی',
    titleEn: 'Source Code Transfer Upon Final Settlement',
    descriptionFa: 'حفظ مالکیت کدها و فایل‌های لایه‌باز تا زمان واریز قسط نهایی کارفرما.',
    descriptionEn: 'Holds full source repository and editable assets until final invoice clears.',
    clauseTextFa:
      'تبصره (مالکیت سورس‌کد): انتقال مالکیت کامل سورس‌کد، فایل‌های لایه‌باز و دسترسی سرور اصلی صرفاً پس از تسویه ۱۰۰٪ مبلغ قرارداد صورت می‌پذیرد.',
    clauseTextEn:
      'Addendum (IP & Source Release): Full intellectual property rights, editable design files, and production repository transfer strictly upon 100% settlement of the contract fee.',
  },
];

const ASSET_SALE_EXTRAS: OptionalClauseOption[] = [
  {
    id: 'sale-cheque-bounce',
    titleFa: 'شرط انفساخ در صورت عدم وصول چک صیادی',
    titleEn: 'Automatic Rescission on Dishonored Check',
    descriptionFa: 'حفظ حق فسخ یا ابطال معامله در صورت برگشت خوردن چک‌های ثمن معامله.',
    descriptionEn: 'Protects seller with immediate rescission rights if any installment check bounces.',
    clauseTextFa:
      'تبصره (عدم وصول چک): در صورت برگشت خوردن هریک از چک‌های ثمن معامله و عدم تسویه ظرف ۴۸ ساعت پس از ابلاغ، فروشنده اختیار فسخ معامله و مطالبه خسارت قراردادی را خواهد داشت.',
    clauseTextEn:
      'Addendum (Payment Default): Should any consideration check fail to clear and remain unpaid within 48 hours of notice, Seller retains immediate contract rescission and damage rights.',
  },
  {
    id: 'sale-witness-guarantee',
    titleFa: 'تاییدیه اصالت، رویت فنی و حضور شهود',
    titleEn: 'Technical Inspection & Witness Attestation',
    descriptionFa: 'اقرار به سلامت ظاهری و فنی و اسقاط حق ادعای بعدی عیب پنهان غیرمتعارف.',
    descriptionEn: 'Confirms pre-signing expert inspection with two attesting witnesses.',
    clauseTextFa:
      'تبصره (کارشناسی و شهود): مورد معامله توسط کارشناس منتخب خریدار بررسی و مورد تایید قرار گرفت و طرفین ذیل این بند را در حضور شهود امضا نمودند.',
    clauseTextEn:
      'Addendum (Inspection & Witnesses): The asset passed buyer-selected technical inspection prior to execution in the presence of undersigned witnesses.',
  },
];

const BUSINESS_HR_EXTRAS: OptionalClauseOption[] = [
  {
    id: 'biz-noncompete',
    titleFa: 'بند عدم رقابت و حفظ مشتریان (Non-Compete)',
    titleEn: 'Non-Solicitation & Non-Compete Covenant',
    descriptionFa: 'ممنوعیت جذب مستقیم مشتریان یا فعالیت رقیب همزمان در دوره همکاری.',
    descriptionEn: 'Restricts soliciting shared clients or competing directly during active engagement.',
    clauseTextFa:
      'تبصره (عدم رقابت و حفظ مشتریان): طرف دوم متعهد می‌شود در طول مدت همکاری و تا یک‌سال پس از آن از جذب مستقیم مشتریان طرف اول یا استفاده از داده‌های اختصاصی برای رقبای تجاری خودداری کند.',
    clauseTextEn:
      'Addendum (Non-Solicitation): Party Two agrees not to directly solicit Party One’s clients or leverage proprietary lists for competing ventures during engagement and for 12 months thereafter.',
  },
  {
    id: 'biz-arbitration',
    titleFa: 'بند داوری مرضی‌الطرفین پیش از مراجعه به دادگاه',
    titleEn: 'Dispute Arbitration Clause',
    descriptionFa: 'تعیین داور تخصصی یا مرکز داوری برای حل سریع و کم‌هزینه اختلافات احتمالی.',
    descriptionEn: 'Routes potential commercial disputes through fast-track binding arbitration.',
    clauseTextFa:
      'تبصره (حل اختلاف و داوری): کلیه اختلافات ناشی از تفسیر یا اجرای این قرارداد ابتدا از طریق مذاکره و در صورت عدم حصول توافق، توسط داور مرضی‌الطرفین یا مراجع ذی‌صلاح قانونی حل‌وفصل می‌گردد.',
    clauseTextEn:
      'Addendum (Arbitration): Any dispute arising under this contract shall first undergo good-faith negotiation and thereafter binding arbitration or competent statutory adjudication.',
  },
];

export function getOptionalFeaturesForTemplate(
  template: ContractTemplate
): OptionalClauseOption[] {
  const id = template.id;
  if (
    id.includes('rent') ||
    id.includes('rahn') ||
    id.includes('lease')
  ) {
    return [...RENTAL_EXTRAS, ...BUSINESS_HR_EXTRAS.slice(1)];
  }
  if (
    template.category === 'freelance' ||
    id.includes('freelance') ||
    id.includes('seo') ||
    id.includes('app') ||
    id.includes('content') ||
    id.includes('nda')
  ) {
    return [...FREELANCE_EXTRAS, ...BUSINESS_HR_EXTRAS];
  }
  if (id.includes('vehicle') || id.includes('property') || id.includes('plate') || id.includes('construction')) {
    return [...ASSET_SALE_EXTRAS, ...BUSINESS_HR_EXTRAS.slice(1)];
  }
  return [...BUSINESS_HR_EXTRAS, ...FREELANCE_EXTRAS.slice(0, 1)];
}
