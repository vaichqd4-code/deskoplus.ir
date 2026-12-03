import { UtilityToolId } from '../types/sanadino';

export interface UtilityGuideInfo {
  howToFa: string;
  howToEn: string;
  formulaTitleFa: string;
  formulaTitleEn: string;
  formulaBodyFa: string;
  formulaBodyEn: string;
  tipsFa: string[];
  tipsEn: string[];
  linkedBlogSlug: string;
  linkedTemplateId?: string;
}

export const UTILITY_GUIDES: Record<UtilityToolId, UtilityGuideInfo> = {
  mahriyeh: {
    howToFa:
      'سال وقوع عقد (۱۳۶۰ تا ۱۴۰۵)، سال محاسبه نرخ روز و مبلغ مهریه وجه نقد زمان عقد (به تومان) را وارد کنید. اگر مهریه شامل سکه تمام بهار آزادی نیز هست، تعداد سکه و نرخ روز بازار را وارد نمایید تا مجموع کل به تومان، ریال و حروف نمایش داده شود.',
    howToEn:
      'Select your marriage year (1360–1405), target valuation year, and nominal cash Mahriyeh in Toman. Optionally enter gold coin count and market price to see the combined indexed total.',
    formulaTitleFa: 'فرمول قانونی تعدیل مهریه (ماده ۱۰۸۲ قانون مدنی)',
    formulaTitleEn: 'Statutory CPI Adjustment Formula (Civil Code Art. 1082)',
    formulaBodyFa:
      'ارزش به‌روز وجه نقد = مبلغ زمان عقد × (شاخص سال محاسبه بانک مرکزی ÷ شاخص سال عقد) + (تعداد سکه × نرخ روز هر سکه).',
    formulaBodyEn:
      'Indexed Cash = Contract Cash × (Target Year CPI ÷ Marriage Year CPI) + (Coins × Daily Coin Price).',
    tipsFa: [
      'شاخص بانک مرکزی صرفاً برای مهریه وجه رایج (تومان/ریال) محاسبه می‌شود و سکه بر مبنای قیمت روز بازار است.',
      'مبالغ واردشده باید به تومان باشند؛ ابزارک معادل ریالی و حروفی را به‌صورت خودکار تولید می‌کند.',
      'نتیجه قابل کپی برای درج در توافق‌نامه، دادخواست یا صورتجلسه تسویه است.',
    ],
    tipsEn: [
      'Central Bank CPI indexing applies strictly to cash Mahriyeh; gold coins are valued at current market price.',
      'All numeric inputs use Toman, while the output displays both Toman, Rial, and written words.',
    ],
    linkedBlogSlug: 'mahriyeh-and-labor-settlement',
    linkedTemplateId: 'promissory-undertaking',
  },
  'car-transfer': {
    howToFa:
      'ارزش معاملاتی یا توافقی خودرو را به تومان وارد کنید، نرخ مالیات نقل و انتقال (۰.۵٪ داخلی، ۱٪ وارداتی یا نرخ دلخواه) را برگزینید و موارد اختیاری مانند وکالت تعویض پلاک (۸۲۵ هزار تومان)، سند اختیاری دفترخانه و خلافی معوق را مشخص نمایید.',
    howToEn:
      'Enter the vehicle value in Toman, pick the transfer tax rate (0.5% domestic, 1% imported, or custom), and toggle optional notary POA, optional deed, and prior traffic fines.',
    formulaTitleFa: 'تفکیک عرفی و قانونی هزینه‌های انتقال خودرو ۱۴۰۵',
    formulaTitleEn: '1405 Official Vehicle Transfer Fee Split',
    formulaBodyFa:
      'سهم فروشنده = مالیات نقل‌وانتقال + خلافی و عوارض معوق + حق‌التحریر وکالت‌نامه (در صورت صدور). سهم خریدار = هزینه تعویض پلاک و صدور برگ سبز (۲,۰۰۰,۰۰۰ تومان پایه ۱۴۰۵) + سند اختیاری دفترخانه.',
    formulaBodyEn:
      'Seller Share = Transfer Tax + Prior Fines/Tolls + Optional Notary POA. Buyer Share = Plate Replacement & Green Card (2M Toman base) + Optional Notary Deed.',
    tipsFa: [
      'برگ سبز صادره در مرکز تعویض پلاک فراجا طبق رویه سال ۱۴۰۵ سند رسمی مالکیت محسوب می‌شود.',
      'پرداخت مالیات نقل‌وانتقال و تسویه خلافی و عوارض آزادراهی بر عهده فروشنده است.',
      'برای دریافت مبایعه‌نامه رسمی خودرو با ثبت VIN و پلاک می‌توانید مستقیم به استودیو بروید.',
    ],
    tipsEn: [
      'The Green Card issued at the Plate Replacement Center serves as primary vehicle title.',
      'Transfer tax and prior traffic fines/tolls are customarily settled by the seller prior to plate release.',
    ],
    linkedBlogSlug: 'car-transfer-and-sales-contract-1405',
    linkedTemplateId: 'vehicle-sale',
  },
  realestate: {
    howToFa:
      'بین «رهن و اجاره» یا «خرید و فروش» جابه‌جا شوید. در بخش اجاره علاوه بر محاسبه کمیسیون قانونی هر طرف (با ۱۰٪ ارزش افزوده) و تبدیل رهن به اجاره (نرخ ۳۰ میلیون به ۱ میلیون)، می‌توانید گزینه «تخمین مالیات درآمد اجاره» را نیز فعال کنید.',
    howToEn:
      'Switch between Lease and Buy & Sell modes. Compute statutory brokerage commission with 10% VAT, convert security deposit to equivalent rent (30M = 1M), and preview annual rental income tax.',
    formulaTitleFa: 'فرمول کمیسیون املاک و مالیات بر درآمد اجاره (ماده ۵۳ ق.م.م)',
    formulaTitleEn: 'Brokerage Fee & Direct Taxation Act Art. 53 Rental Tax',
    formulaBodyFa:
      'در فروش: ۰.۲۵٪ از کل مبلغ از هر طرف + ۱۰٪ مالیات ارزش افزوده روی کمیسیون. در اجاره: ۲۵٪ اجاره معادل یک‌ماه از هر طرف + ۱۰٪ ارزش افزوده. مالیات اجاره: کسر ۲۵٪ استهلاک قانونی از اجاره سالانه و محاسبه نرخ پلکانی روی ۷۵٪ باقیمانده.',
    formulaBodyEn:
      'Sale: 0.25% per party + 10% VAT on commission. Lease: 25% of 1-month equivalent rent per party + 10% VAT. Rental Tax: 25% statutory deduction, progressive brackets on 75% taxable rent.',
    tipsFa: [
      '۱۰ درصد ارزش افزوده فقط به مبلغ حق‌الزحمه بنگاه تعلق می‌گیرد نه کل قیمت ملک.',
      'در محاسبه مالیات اجاره، ۲۵ درصد از درآمد سالانه مالک به صورت خودکار معاف محاسبه می‌شود.',
    ],
    tipsEn: [
      '10% VAT applies strictly to the brokerage fee, never the property price.',
      'Landlords automatically receive a 25% maintenance exemption on gross annual rental income.',
    ],
    linkedBlogSlug: 'how-to-write-rental-contract',
    linkedTemplateId: 'rent-residential',
  },
  diyeh: {
    howToFa:
      'نوع ماه وقوع حادثه یا فوت (ماه عادی با نرخ رسمی ۲.۱ میلیارد تومان یا ماه حرام با نرخ ۲.۸ میلیارد تومان) را انتخاب کرده و درصد پزشکی قانونی یا کسر شرعی مورد نظر (مثلاً ۱۰۰٪، ۱۰٪، ۵٪ یا درصد دلخواه) را وارد کنید.',
    howToEn:
      'Choose Regular Month (2.1B Toman official 1405 rate) or Haram Month (2.8B Toman), then select a quick fraction or custom forensic medical percentage.',
    formulaTitleFa: 'نرخ رسمی دیه قوه قضائیه در سال ۱۴۰۵',
    formulaTitleEn: '1405 Judiciary Official Diyeh Tariff',
    formulaBodyFa:
      'دیه قابل پرداخت = مبنای دیه کامل سال ۱۴۰۵ (۲,۱۰۰,۰۰۰,۰۰۰ تومان عادی / ۲,۸۰۰,۰۰۰,۰۰۰ تومان حرام) × (درصد اَرش یا کسر قانونی ÷ ۱۰۰).',
    formulaBodyEn:
      'Payable Diyeh = 1405 Full Base Rate (2.1B Regular / 2.8B Haram Toman) × (Percentage ÷ 100).',
    tipsFa: [
      'تغلیظ یک‌سوم در چهار ماه حرام (محرم، رجب، ذی‌القعده و ذی‌الحجه) طبق ماده ۵۵۵ فقط شامل دیه نفس (فوت) است.',
      'ملاک پرداخت دیه، نرخ رسمی سال پرداخت (یوم‌الاداء) است مگر توافق دیگری شده باشد.',
    ],
    tipsEn: [
      'The one-third Haram month aggravation applies solely to loss of life (Diyeh Nafs).',
      'Applicable rate follows the year of settlement unless otherwise stipulated.',
    ],
    linkedBlogSlug: 'diyeh-calculation-1405-guide',
    linkedTemplateId: 'promissory-undertaking',
  },
  invoice: {
    howToFa:
      'نام فروشنده و خریدار، اقلام کالا یا خدمات، تعداد، فی و تخفیف هر ردیف را وارد کنید. بین حالت عمودی فشرده (POS موبایل) و A4 رسمی سوئیچ کرده و خروجی تصویر یا PDF دریافت نمایید.',
    howToEn:
      'Enter seller/buyer info, line items, quantities, unit prices, and discounts. Toggle compact vertical POS vs. A4 and export PNG or PDF.',
    formulaTitleFa: 'ترتیب قانونی تخفیف و ۱۰٪ مالیات ارزش افزوده',
    formulaTitleEn: 'Statutory Discount Ordering & 10% VAT',
    formulaBodyFa:
      'جمع کل = (جمع ناخالص اقلام − تخفیف ردیف‌ها − تخفیف کلی) × ۱.۱۰ (در صورت فعال بودن ۱۰٪ ارزش افزوده).',
    formulaBodyEn: 'Grand Total = (Subtotal − Item & Invoice Discounts) × 1.10 (when 10% VAT is enabled).',
    tipsFa: [
      'مالیات بر ارزش افزوده همواره پس از کسر تمام تخفیف‌ها بر مبلغ خالص اعمال می‌شود.',
      'نسخه عمودی POS بهترین خوانایی را هنگام ارسال در واتساپ و تلگرام دارد.',
    ],
    tipsEn: [
      'VAT is always applied strictly after all line-item and invoice discounts.',
      'Compact vertical POS format is optimized for mobile messaging apps.',
    ],
    linkedBlogSlug: 'official-invoice-and-vat',
    linkedTemplateId: 'official-invoice-doc',
  },
  receipt: {
    howToFa:
      'مشخصات پرداخت‌کننده و دریافت‌کننده، مبلغ، روش پرداخت (کارت‌به‌کارت، شبا، چک یا نقد) و بابت را تکمیل کنید تا رسید فوری با کد رهگیری و تبدیل حروفی آماده ذخیره یا چاپ شود.',
    howToEn:
      'Fill in payer/recipient details, amount, payment method, and purpose to generate an instant tracked receipt in PNG or PDF.',
    formulaTitleFa: 'ثبت امن رسید تحویل وجه و چک صیادی',
    formulaTitleEn: 'Compliant Payment & Check Handover Receipt',
    formulaBodyFa:
      'درج کد پیگیری بانکی یا شماره ۱۶ رقمی صیادی + تاریخ سررسید + عبارت بابت معامله = سند معتبر دفاع در اختلافات مالی.',
    formulaBodyEn:
      'Tracking ID / 16-digit check serial + maturity date + payment purpose = verifiable proof of settlement.',
    tipsFa: [
      'حتماً لوگوی فروشگاه یا کسب‌وکار خود را برای اعتبار بیشتر در بالای رسید اضافه کنید.',
      'برای معاملات ملکی و خودرو، رسید پرداخت را به قرارداد اصلی ضمیمه نمایید.',
    ],
    tipsEn: [
      'Attach your business logo for instant professional branding.',
      'Pair handover receipts with main sale or lease contracts for complete audit trails.',
    ],
    linkedBlogSlug: 'promissory-note-and-undertaking-guide',
    linkedTemplateId: 'payment-delivery-receipt',
  },
  words: {
    howToFa:
      'در حالت «عدد به حروف» مبلغ تومانی را وارد کنید تا هم معادل تومان و هم معادل دقیق ریالی (۱۰ برابر) برای نگارش روی چک صیادی نمایش داده شود. در حالت دوم می‌توانید حروف فارسی را به رقم عددی تبدیل کنید.',
    howToEn:
      'Enter a Toman amount to get exact written words in both Toman and Rial (10×) for bank checks, or switch tabs to convert Persian words back to numbers.',
    formulaTitleFa: 'قاعده چک صیادی: ریال و ارجحیت حروف بر عدد',
    formulaTitleEn: 'Bank Check Standard: Rial Denomination & Written-Word Priority',
    formulaBodyFa:
      'مبلغ چک به ریال = مبلغ توافقی به تومان × ۱۰. در صورت مغایرت عدد و حروف روی چک، عبارت حروفی ملاک قانونی بانک است.',
    formulaBodyEn:
      'Check Amount (Rial) = Toman Amount × 10. Written words prevail over numerals if any discrepancy occurs.',
    tipsFa: [
      'همیشه قبل از تحریر چک با خودکار، عبارت حروفی ریالی را چک کنید تا از خط‌خوردگی جلوگیری شود.',
      'با دکمه کپی، متن حروفی را مستقیماً در قرارداد یا پیام‌رسان قرار دهید.',
    ],
    tipsEn: [
      'Verify exact Rial wording before writing physical checks to avoid voiding.',
      'Use one-click copy to paste verified wording into contracts.',
    ],
    linkedBlogSlug: 'check-and-number-to-words-rules',
    linkedTemplateId: 'payment-delivery-receipt',
  },
  loan: {
    howToFa:
      'مبلغ وام (تومان)، نرخ سود سالانه، تعداد اقساط ماهانه و در صورت نیاز تعداد روزهای تاخیر را وارد کنید تا مبلغ دقیق هر قسط، سود کل تسهیلات و جریمه دیرکرد روزانه محاسبه شود.',
    howToEn:
      'Input loan principal, annual interest rate, installment count, and optional late days to compute monthly payments, total interest, and penalties.',
    formulaTitleFa: 'فرمول اقساط بانکی (قسط مساوی ماهانه)',
    formulaTitleEn: 'Standard Amortized Monthly Installment Formula',
    formulaBodyFa:
      'قسط ماهانه = اصل وام × [نرخ ماهانه × (۱ + نرخ ماهانه)^n] ÷ [(۱ + نرخ ماهانه)^n − ۱]. نرخ ماهانه = نرخ سالانه ÷ ۱۲۰۰.',
    formulaBodyEn:
      'Monthly Payment = P × [r(1+r)^n] ÷ [(1+r)^n − 1], where r = annual rate ÷ 1200.',
    tipsFa: [
      'برای وام‌های قرض‌الحسنه بدون سود (فقط کارمزد)، نرخ سود را نزدیک صفر یا معادل کارمزد وارد کنید.',
      'در قراردادهای بدهی شخصی، نرخ جریمه دیرکرد باید در چارچوب قوانین جاری کشور توافق شود.',
    ],
    tipsEn: [
      'Set annual rate to 0% or exact admin fee for zero-interest loans.',
      'Ensure contractual late penalties stay within applicable statutory limits.',
    ],
    linkedBlogSlug: 'business-partnership-contract-guide',
    linkedTemplateId: 'promissory-undertaking',
  },
};
