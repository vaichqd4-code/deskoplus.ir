import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  FileText,
  HelpCircle,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useSanadino } from '../context/SanadinoContext';
import { LegalModalType } from '../types/sanadino';

type LegalSectionKey = Exclude<LegalModalType, null>;
type FaqCategory = 'all' | 'contracts' | 'word_print' | 'remote_sign' | 'billing';

interface FaqItem {
  category: Exclude<FaqCategory, 'all'>;
  q: string;
  a: string;
}

interface LegalPageProps {
  legalType: LegalSectionKey;
}

const LEGAL_COPY_FA: Record<
  LegalSectionKey,
  { title: string; subtitle: string; paragraphs: string[] }
> = {
  terms: {
    title: 'قوانین و مقررات استفاده از سامانه دسکو پلاس',
    subtitle: 'ضوابط حقوقی تنظیم اسناد، محاسبه‌گرها و بهره‌برداری از خدمات deskoplus.ir (۱۵ ماده)',
    paragraphs: [
      'ماده ۱ (دامنه شمول و پذیرش قوانین): استفاده از هر یک از خدمات، قالب‌های قرارداد، ابزارک‌های محاسباتی و خروجی‌های سامانه هوشمند «دسکو پلاس | DeskoPlus» به نشانی deskoplus.ir به منزله آگاهی و پذیرش کامل مفاد این قوانین و مقررات است.',
      'ماده ۲ (خدمات رایگان و دسترسی عمومی): بهره‌برداری از تمامی ابزارک‌های محاسباتی (دیه ۱۴۰۵، مهریه، انتقال خودرو، کمیسیون، چک و فاکتور)، مشاهده پیش‌نمایش زنده قراردادها و ویرایش آنلاین متن‌ها برای عموم کاربران بدون محدودیت زمانی آزاد است.',
      'ماده ۳ (مسئولیت صحت اطلاعات طرفین): کلیه مشخصات هویتی، کد ملی، شناسه ملی شرکت، نشانی اقامتگاه، مبالغ قرارداد، شماره شبا، شماره پلاک و مشخصات ملک توسط کاربر وارد می‌شود و دسکو پلاس هیچ‌گونه مسئولیتی در قبال خطای تایپی یا اطلاعات نادرست ارائه‌شده از سوی طرفین ندارد.',
      'ماده ۴ (مبنای حقوقی ماده ۱۰ قانون مدنی): تمامی قالب‌های حقوقی، ملکی، خودرو، کار و پیمانکاری با تکیه بر اصول حقوقی، ماده ۱۰ قانون مدنی و عرف رایج تنظیم اسناد در ایران تدوین شده‌اند؛ با این حال در معاملات کلان یا پرونده‌های اختلافی، بررسی نهایی توسط وکیل دادگستری توصیه می‌شود.',
      'ماده ۵ (اصالت و ویرایش‌پذیری فایل‌های خروجی): فایل‌های Word (.docx) تولیدشده به صورت بومی و لایه‌باز ساخته می‌شوند و کاربر مجاز است پس از دریافت فایل، بندها و تبصره‌های آن را متناسب با توافق اختصاصی خود ویرایش و چاپ کند.',
      'ماده ۶ (پردازش محلی و بدون دخالت شخص ثالث): تولید اسناد، تبدیل اعداد به حروف و امضاهای لمسی مستقیماً در مرورگر کاربر انجام می‌پذیرد تا سرعت بالا و محرمانگی اسناد حفظ شود.',
      'ماده ۷ (نگهداری ۷ روزه و بایگانی دائمی): اسناد ذخیره‌شده در «بایگانی اسناد من» به صورت پیش‌فرض به مدت ۷ روز روی دستگاه کاربر نگهداری شده و پس از آن به‌صورت خودکار پاک می‌شوند، مگر آنکه کاربر گزینه «نگه‌داری دائمی» را برای سند دلخواه فعال کند.',
      'ماده ۸ (ضوابط امضای آنلاین از راه دور): ارسال لینک امضای طرف دوم جهت اخذ امضای توافقی است و کاربر موظف است پیش از اتکا به امضای الکترونیک یا ترسیمی، احراز هویت واقعی طرف مقابل و مالکیت شماره موبایل ایشان را بررسی کند.',
      'ماده ۹ (سلب مسئولیت از تاییدیه اختیاری شماره موبایل): بخش اختیاری ثبت شماره موبایل طرفین صرفاً برای درج اطلاعات تماس و شفافیت بیشتر روی سند است و به منزله تایید هویت حاکمیتی یا ثبت در سامانه ثنا نیست.',
      'ماده ۱۰ (مالکیت معنوی و کپی‌رایت): کلیه حقوق مادی و معنوی ساختار نرم‌افزاری، طراحی رابط کاربری، مهرهای گرافیکی، متون اختصاصی وبلاگ و برند «دسکو پلاس» متعلق به مدیریت سامانه (یونس حیاتی) است و هرگونه کپی‌برداری تجاری یا مهندسی معکوس ممنوع می‌باشد.',
      'ماده ۱۱ (تعرفه تک‌سند و اشتراک‌های پرو و اولترا): دریافت خروجی بدون واترمارک بر اساس تعرفه جاری تک‌سند یا اشتراک سه‌ماهه پلن‌های پرو و اولترا انجام می‌شود و دسترسی به مهرهای ویژه و درج تصویر از گالری مطابق سطح اشتراک فعال خواهد بود.',
      'ماده ۱۲ (کدهای تخفیف و جشنواره‌ها): کدهای تخفیف تبلیغاتی مانند DESKO20 صرفاً در بازه‌های اعلام‌شده و مطابق شرایط همان کمپین قابل اعمال در صفحه تسویه حساب هستند و قابلیت تبدیل به وجه نقد ندارند.',
      'ماده ۱۳ (محدودیت استفاده غیرقانونی): استفاده از سامانه برای تنظیم اسناد صوری، کلاهبرداری، جعل هویت، بارگذاری تصاویر غیرمجاز یا سوءاستفاده از نام نهادهای رسمی و قضایی اکیداً ممنوع است و مسئولیت قانونی آن تماماً متوجه شخص متخلف خواهد بود.',
      'ماده ۱۴ (فورس ماژور و اختلالات اینترنتی): در صورت بروز حوادث غیرمترقبه، قطعی شبکه سراسری یا اختلال درگاه‌های ارتباطی خارج از اراده سامانه، دسکو پلاس تمام تلاش خود را برای بازیابی سریع خدمات انجام می‌دهد اما مسئولیتی بابت خسارات غیرمستقیم ناشی از قطعی اینترنت ندارد.',
      'ماده ۱۵ (قانون حاکم و مرجع حل اختلاف): این قوانین تابع قوانین جاری جمهوری اسلامی ایران است و در صورت بروز هرگونه اختلاف، موضوع ابتدا از طریق گفت‌وگو با پشتیبانی رسمی سامانه (۰۹۱۹۳۸۷۲۱۷۲) پیگیری و در صورت عدم حصول توافق، در مراجع صالح قضایی شهر تهران رسیدگی خواهد شد.',
    ],
  },
  privacy: {
    title: 'سیاست حفظ حریم خصوصی و امنیت داده‌ها',
    subtitle: 'تعهد کامل به محرمانگی اطلاعات قراردادها، لوگوها و امضاهای دیجیتال شما (۱۲ بند)',
    paragraphs: [
      '۱. پردازش صددرصد محلی (Client-Side): تمامی عملیات تکمیل فیلدها، تولید فایل Word (.docx)، خروجی PDF، تصویر گالری و محاسبات مالی در حافظه مرورگر یا تلفن همراه شما اجرا می‌شود و اطلاعات قرارداد به سرورهای تبلیغاتی ارسال نمی‌گردد.',
      '۲. عدم فروش یا اشتراک‌گذاری داده: دسکو پلاس هیچ‌گونه اطلاعات هویتی، شماره ملی، مبالغ قرارداد یا شماره تماس کاربران را به اشخاص ثالث، آژانس‌های تبلیغاتی یا پایگاه‌های داده بیرونی نمی‌فروشد.',
      '۳. مدیریت تصاویر و مهرهای آپلودشده: لوگوی کسب‌وکار و تصاویر مهر یا امضای انتخاب‌شده از گالری دستگاه شما صرفاً برای نمایش روی برگه و جایگذاری داخل فایل خروجی همان سند استفاده می‌شوند.',
      '۴. حریم خصوصی لینک امضای طرف دوم: لینک امضای از راه دور داده‌های ضروری سند را به‌صورت کدگذاری‌شده درون خود لینک حمل می‌کند و امضای طرف دوم بدون ذخیره‌سازی عمومی در موتورهای جستجو به شما بازگردانده می‌شود.',
      '۵. امنیت حافظه محلی مرورگر (LocalStorage): تاریخچه ۷ روزه اسناد در فضای ذخیره‌سازی امن مرورگر خودتان نگهداری می‌شود و با فشردن دکمه حذف در بخش بایگانی، فوراً پاک‌سازی می‌گردد.',
      '۶. انتخابی بودن امضای ترسیمی و شماره موبایل: درج امضای دیجیتال روی صفحه یا نمایش شماره موبایل طرفین کاملاً اختیاری است و به صورت پیش‌فرض غیرفعال نگه داشته شده تا حریم خصوصی نسخه خام چاپی حفظ شود.',
      '۷. عدم استفاده از ردیاب‌های مزاحم: این سامانه از کوکی‌های تبلیغاتی یا ردیابی بین‌سایتی برای پروفایل‌سازی رفتار مالی کاربران استفاده نمی‌کند.',
      '۸. شفافیت شماره تماس حساب کاربری: شماره موبایل یا ایمیل واردشده هنگام ورود سریع صرفاً برای نگهداری وضعیت اشتراک و تفکیک بایگانی شخصی شما کاربرد دارد.',
      '۹. حفاظت در برابر دسترسی غیرمجاز به لینک: توصیه می‌شود لینک امضای طرف دوم را فقط در پیام‌رسان خصوصی برای شخص طرف قرارداد ارسال کرده و از انتشار عمومی آن در گروه‌ها خودداری کنید.',
      '۱۰. پاک‌سازی خودکار پس از ۷ روز: برای جلوگیری از انباشت اطلاعات حساس در مرورگرهای مشترک یا اداری، اسنادی که تیک «نگه‌داری دائمی» ندارند پس از ۷ روز به‌صورت خودکار منقضی می‌شوند.',
      '۱۱. خروج ایمن از حساب کاربری: در سیستم‌های اداری مشترک، با انتخاب گزینه «خروج از حساب کاربری» در منوی حساب، دسترسی نشست فعال بلافاصله بسته می‌شود.',
      '۱۲. پاسخگویی مستقیم درباره حریم خصوصی: در صورت هرگونه سوال یا درخواست حذف کامل داده‌های پشتیبانی، می‌توانید مستقیماً با مدیر سامانه (یونس حیاتی) از طریق شماره ۰۹۱۹۳۸۷۲۱۷۲ یا تلگرام @youneshayati در ارتباط باشید.',
    ],
  },
  refund: {
    title: 'رویه بازگشت وجه و ضمانت خدمات',
    subtitle: 'شفافیت کامل در خرید تکی اسناد و پلن‌های اشتراک پرو و اولترا (۱۰ بند)',
    paragraphs: [
      '۱. امکان پیش‌نمایش کامل قبل از پرداخت: کاربران پیش از پرداخت هرگونه وجه می‌توانند متن کامل قرارداد، قالب سربرگ و چیدمان کلی سند را به‌صورت زنده مشاهده و بررسی نمایند.',
      '۲. ضمانت ۲۴ ساعته صحت فنی فایل خروجی: چنانچه فایل نهایی Word (.docx) یا PDF دریافت‌شده پس از پرداخت دچار نقص فنی باشد و کارشناس پشتیبانی نتواند ظرف ۲۴ ساعت آن را اصلاح یا جایگزین نماید، کل مبلغ پرداختی بازگردانده می‌شود.',
      '۳. عودت وجه در پرداخت‌های تکراری (مضاعف): در صورت کسر دو بار وجه از حساب بانکی برای یک تراکنش واحد یا یک اشتراک، مبلغ اضافی حداکثر تا ۴۸ ساعت کاری به همان شماره کارت مبدا عودت داده خواهد شد.',
      '۴. انصراف پیش از دریافت فایل یا استفاده از امکانات اشتراک: اگر کاربری بلافاصله پس از خرید اشتراک و پیش از استفاده از خروجی‌های ویژه (خروجی بدون واترمارک، مهرهای پرو/اولترا یا دانلود Word) قصد لغو سفارش داشته باشد، درخواست وی با بررسی پشتیبانی تایید می‌گردد.',
      '۵. شرایط ارتقا از پلن پرو به اولترا: کاربرانی که اشتراک پرو دارند و مایل به ارتقا به اشتراک اولترا هستند، می‌توانند پیش از ثبت سفارش جدید با پشتیبانی هماهنگ کنند تا مابه‌التفاوت منصفانه برایشان لحاظ شود.',
      '۶. عدم شمول بازگشت وجه پس از مصرف کامل تک‌سند: به دلیل ماهیت دیجیتال و آنی فایل‌های آماده، پس از دانلود موفق فایل Word/PDF تک‌سند بدون نقص فنی، امکان استرداد وجه تنها به استناد تغییر تصمیم بعدی طرفین معامله وجود ندارد.',
      '۷. مسئولیت اشتباه در انتخاب نوع قرارداد پیش از دانلود: پیش از نهایی‌سازی پرداخت حتماً تیتر قرارداد و مشخصات طرفین را کنترل کنید؛ با این حال در صورت اشتباه سهوی، پشتیبانی تا یک مرتبه تبدیل اعتبار به قالب صحیح را برای شما انجام می‌دهد.',
      '۸. حفظ تاریخچه رسید پرداخت و کد پیگیری: جهت تسریع در رسیدگی به درخواست‌های مالی، لطفاً کد پیگیری سند یا شماره موبایل ثبت‌شده هنگام خرید را نزد خود نگه دارید.',
      '۹. زمان‌بندی واریز وجه به حساب کاربر: کلیه مبالغ تاییدشده جهت عودت، صرفاً به حساب یا شماره کارت متعلق به شخص پرداخت‌کننده و ظرف ۱ تا ۲ روز کاری واریز می‌شود.',
      '۱۰. راه‌های ثبت درخواست بازگشت وجه: برای پیگیری فوری موارد مالی، با مدیر و پشتیبانی سامانه (یونس حیاتی) از طریق تلفن ۰۹۱۹۳۸۷۲۱۷۲، شناسه تلگرام @youneshayati یا فرم تیکت سریع تماس بگیرید.',
    ],
  },
  faq: {
    title: 'سوالات متداول کاربران (FAQ)',
    subtitle: 'پاسخ دقیق به ۲۰ پرسش پرتکرار درباره قراردادها، خروجی Word، چاپ، امضای آنلاین و اشتراک‌ها',
    paragraphs: [
      'با استفاده از کادر جستجو یا فیلتر دسته‌بندی زیر می‌توانید سریع‌تر پاسخ سوال خود را پیدا کنید.',
    ],
  },
  contact: {
    title: 'تماس با دسکو پلاس و اطلاعات پشتیبانی',
    subtitle: 'ارتباط مستقیم با مدیریت و پشتیبانی فنی و حقوقی سامانه (یونس حیاتی)',
    paragraphs: [
      'مدیریت و پشتیبانی مستقیم دسکو پلاس: یونس حیاتی · پاسخگویی همه‌روزه (شنبه تا پنج‌شنبه از ساعت ۹ الی ۲۰) جهت راهنمایی تنظیم قراردادها، پشتیبانی فایل‌های Word، پیگیری تراکنش‌ها و سفارش قالب‌های اختصاصی سازمانی.',
      'شماره تماس مستقیم پشتیبانی: ۰۹۱۹۳۸۷۲۱۷۲ (پاسخگویی تلفنی و پیام‌رسان‌ها) · شناسه تلگرام پشتیبانی: @youneshayati (t.me/youneshayati).',
      'نشانی دفتر فناوری: تهران، خیابان ولیعصر، بالاتر از پارک ساعی، مجتمع فناوری اسناد دیجیتال دسکو پلاس · وب‌سایت رسمی: deskoplus.ir',
    ],
  },
};

const LEGAL_COPY_EN: Record<
  LegalSectionKey,
  { title: string; subtitle: string; paragraphs: string[] }
> = {
  terms: {
    title: 'Terms of Service — DeskoPlus',
    subtitle: 'Comprehensive 15-article legal usage framework for deskoplus.ir',
    paragraphs: [
      'Article 1 (Scope & Acceptance): Accessing or generating contracts, utilities, and exports on DeskoPlus (deskoplus.ir) constitutes acceptance of these terms.',
      'Article 2 (Public Free Access): Financial calculators (1405 Diyeh, Mahriyeh, Car Transfer, Commission, Check, Invoices) and live contract previews are freely available without registration.',
      'Article 3 (User Data Accuracy): Users bear sole responsibility for accurate national IDs, company IDs, addresses, amounts, IBANs, license plates, and asset details entered into documents.',
      'Article 4 (Civil Code Foundation): Templates align with Article 10 Civil Code freedom-of-contract principles and standard commercial practice; complex disputes should still be reviewed by a licensed attorney.',
      'Article 5 (Editable Layered Outputs): Exported Word (.docx) files are native editable documents that users may customize further for their specific transaction.',
      'Article 6 (Client-Side Processing): Document generation, number-to-word conversion, and signature canvases execute directly in your browser.',
      'Article 7 (7-Day Archive & Permanent Pin): Saved archive documents are stored locally for 7 days and expire automatically unless Permanent Save is toggled.',
      'Article 8 (Remote Signing Responsibility): Remote Party 2 signing links facilitate signature collection; users must independently verify the counterparty’s identity.',
      'Article 9 (Optional Mobile Verification Notice): The optional party mobile verification strip on the sheet serves solely as party-contact documentation and is not an official government identity check.',
      'Article 10 (Intellectual Property): All UI designs, stamps, blog articles, calculators, and brand assets belong to DeskoPlus management (Younes Hayati).',
      'Article 11 (Plans & Feature Access): Watermark-free exports, tiered stamps, and custom gallery seals follow Single Document, Pro, or Ultra plan entitlements.',
      'Article 12 (Promo Codes): Promotional codes such as DESKO20 apply strictly under published campaign rules and hold no cash surrender value.',
      'Article 13 (Prohibited Misuse): Fraudulent drafting, impersonation, forgery, or unauthorized use of official emblems is strictly prohibited.',
      'Article 14 (Force Majeure): DeskoPlus is not liable for indirect losses caused by network outages or external infrastructure disruptions.',
      'Article 15 (Governing Law & Resolution): Governed by applicable laws of Iran; disputes are addressed first via direct support (09193872172) and otherwise before competent courts in Tehran.',
    ],
  },
  privacy: {
    title: 'Privacy & Data Protection Policy (12 Clauses)',
    subtitle: 'Browser-first architecture keeping your sensitive agreements and seals private',
    paragraphs: [
      '1. Local Browser Processing: Drafting, Word (.docx) building, PDF layout, and PNG exports run directly in your browser memory.',
      '2. Zero Data Sale: DeskoPlus never sells or rents personal IDs, financial figures, or contact numbers to third-party brokers.',
      '3. Custom Logos & Seals: Images uploaded from your gallery stay inside your local browser session solely for rendering on your exported sheet.',
      '4. Remote Signing Encapsulation: Remote Party 2 links carry only encoded contract data needed for review without public indexing.',
      '5. LocalStorage Control: Saved archive records remain on your device and can be erased instantaneously from the Archive page.',
      '6. Optional Signatures & Phones: Drawn digital signatures and party phone stamps are disabled by default to preserve privacy on printed blanks.',
      '7. No Cross-Site Ad Trackers: We do not inject third-party behavioral ad pixels into your drafting workspace.',
      '8. Account Identifier Scope: Mobile or email login identifiers exist solely to preserve your plan tier and personal archive.',
      '9. Safe Link Sharing: Share remote signing URLs only through private direct messaging with your intended counterparty.',
      '10. Automatic 7-Day Expiry: Unpinned drafts automatically clear after 7 days to protect sensitive data on shared office computers.',
      '11. Instant Sign-Out: Signing out clears the active session state immediately.',
      '12. Direct Privacy Contact: Reach platform manager Younes Hayati at 09193872172 or Telegram @youneshayati for any privacy inquiries.',
    ],
  },
  refund: {
    title: 'Refund & Service Guarantee (10 Clauses)',
    subtitle: 'Transparent rules for single-document unlocks and Pro/Ultra subscriptions',
    paragraphs: [
      '1. Live Preview Before Checkout: Review every clause and letterhead style visually prior to payment.',
      '2. 24-Hour Technical Defect Guarantee: If a verified export defect prevents opening your paid .docx or PDF and support cannot resolve it within 24 hours, a full refund applies.',
      '3. Duplicate Bank Charges: Accidental double charges are refunded to the originating card within 48 business hours.',
      '4. Unused Subscription Cancellation: Full refunds apply if requested promptly before consuming Pro/Ultra watermark-free exports or locked stamps.',
      '5. Fair Pro-to-Ultra Upgrades: Contact support before purchasing Ultra to arrange a fair upgrade balance.',
      '6. Digital Consumption Policy: Successfully delivered, defect-free single-document exports cannot be refunded due to subsequent deal cancellation between parties.',
      '7. Template Switch Courtesy: If you accidentally paid for the wrong contract template prior to export, support will convert credit once to the right template.',
      '8. Keep Tracking Codes: Retain your document tracking ID or registered phone number for rapid billing support.',
      '9. Refund Payout Method: Approved refunds return exclusively to the original payer’s card/account within 1–2 business days.',
      '10. Refund Desk Contact: Contact Younes Hayati at 09193872172, Telegram @youneshayati, or via the Support Drawer.',
    ],
  },
  faq: {
    title: 'Frequently Asked Questions (20 Q&As)',
    subtitle: 'Searchable answers on Word export, printing, remote signing, and Pro/Ultra plans',
    paragraphs: [
      'Search or filter by category below to find clear instructions right away.',
    ],
  },
  contact: {
    title: 'Contact DeskoPlus & Support Management',
    subtitle: 'Direct communication with manager Younes Hayati for support and enterprise templates',
    paragraphs: [
      'Manager & Direct Support: Younes Hayati — Available Saturday to Thursday, 9:00 AM to 8:00 PM IRST.',
      'Direct Support Phone: 09193872172 · Official Telegram: @youneshayati (t.me/youneshayati).',
      'Office Address: Digital Document Technology Hub, Valiasr St., Tehran · Website: deskoplus.ir',
    ],
  },
};

const FAQ_ITEMS_FA: FaqItem[] = [
  {
    category: 'word_print',
    q: '۱. آیا فایل Word (.docx) خروجی بدون خطا در Microsoft Word 2016 تا ۳۶۵ باز می‌شود؟',
    a: 'بله. فایل Word در دسکو پلاس به‌صورت ۱۰۰٪ لایه‌باز و استاندارد ECMA-376 بدون پوشه‌های خالی اضافی و با جداول رسمی راست‌به‌چپ (RTL) تولید می‌شود تا در Word ویندوز، مک و Google Docs بدون پیغام خطا باز و ویرایش شود.',
  },
  {
    category: 'word_print',
    q: '۲. آیا داخل فایل Word می‌توانم متن بندها، نام‌ها و مبالغ را آزادانه ویرایش کنم؟',
    a: 'بله. تمام تیترها، جدول مشخصات طرفین، ماده‌های قرارداد و جدول امضا به صورت متن و جدول واقعی Word ساخته می‌شوند و هیچ تصویری از صفحه به جای متن قرار نمی‌گیرد.',
  },
  {
    category: 'word_print',
    q: '۳. اگر لوگو یا مهر عکس‌دار روی سند بگذارم، در Word قابل جابه‌جایی است؟',
    a: 'بله. لوگو و مهرهای گالری به‌صورت لایه تصویری مستقل و استاندارد PNG در فایل Word جایگذاری می‌شوند تا بتوانید اندازه یا جای آن‌ها را در Microsoft Word نیز تغییر دهید.',
  },
  {
    category: 'word_print',
    q: '۴. تنظیمات چاپ و پرینت مستقیم چگونه کار می‌کند؟',
    a: 'با کلیک روی دکمه «چاپ با پرینتر» (یا فشردن Ctrl+P) می‌توانید حالت رنگی یا سیاه‌سفید، سایز کاغذ (A4، A5، A3، Letter یا سفارشی)، جهت عمودی/افقی و تعداد نسخه را مشخص کرده و پرینت تمیز دریافت کنید.',
  },
  {
    category: 'word_print',
    q: '۵. تفاوت خروجی عکس گالری (PNG)، PDF و Word چیست؟',
    a: 'خروجی PNG برای ارسال سریع در واتساپ و تلگرام، خروجی PDF برای پرینت فوری بدون تغییر چیدمان، و خروجی Word (.docx) برای ویرایش تکمیلی بندها در آفیس مناسب است.',
  },
  {
    category: 'contracts',
    q: '۶. چرا امضای دیجیتال ترسیمی به‌صورت پیش‌فرض خاموش است؟',
    a: 'بسیاری از کاربران می‌خواهند قرارداد را به صورت خام پرینت بگیرند و پای برگه را دستی با خودکار و استامپ امضا و اثر انگشت بزنند؛ به همین دلیل کادر امضا همیشه پایین برگه هست و امضای ترسیمی فقط در صورت نیاز شما فعال می‌شود.',
  },
  {
    category: 'contracts',
    q: '۷. آیا می‌توانم روی برگه قرارداد مستقیماً کلیک کنم و متن را ویرایش نمایم؟',
    a: 'بله. روی تیتر سربرگ، نام و کد ملی طرفین، متن هر ماده قانونی و حتی عنوان «محل امضا و اثر انگشت» با خطوط راهنمای آبی‌رنگ می‌توانید مستقیم کلیک کنید و همان‌جا متن را ویرایش کنید.',
  },
  {
    category: 'contracts',
    q: '۸. چگونه قالب مناسب یا سربرگ دلخواه را سریع پیدا کنم؟',
    a: 'در بالای صفحه اصلی بخش «جستجوگر سریع ۲ کلیکی» و در گام اول استودیو کادر جستجوی ۲۸ قالب حقوقی و اداری به همراه ۴ سبک سربرگ (کلاسیک، مدرن، رسمی دادگستری و مینیمال) قرار دارد.',
  },
  {
    category: 'contracts',
    q: '۹. آیا قراردادهای عادی تنظیمی در دسکو پلاس اعتبار قانونی دارند؟',
    a: 'مطابق ماده ۱۰ قانون مدنی ایران، قراردادهای خصوصی در صورت عدم مغایرت با قانون بین طرفین نافذ و معتبرند. برای نقل‌وانتقال رسمی سند تک‌برگ ملک، مبایعه‌نامه باید در دفترخانه اسناد رسمی نیز ثبت شود.',
  },
  {
    category: 'contracts',
    q: '۱۰. مهرهای گرافیکی رنگی و مهر عکس‌دار از گالری چگونه به سند اضافه می‌شوند؟',
    a: 'در گام دوم استودیو بخش «مهرهای آماده و گالری تصویری» را باز کنید؛ بیش از ۳۰ مهر آماده در ۴ رنگ (سرمه‌ای، زرشکی، زمردی، طلایی) و امکان ساخت مهر متنی اختصاصی و آپلود مهر عکس‌دار با قابلیت کشیدن و تغییر اندازه روی برگه در دسترس است.',
  },
  {
    category: 'remote_sign',
    q: '۱۱. امضای از راه دور طرف دوم چگونه انجام می‌شود؟',
    a: 'در بخش «امضای لمسی و از راه دور» گزینه امضای دیجیتال را روشن کنید و «ارسال لینک امضای آنلاین به طرف دوم» را بزنید. طرف دوم لینک را باز می‌کند، بندها را می‌بیند، امضا می‌کشد و لینک بازگشت را برایتان می‌فرستد.',
  },
  {
    category: 'remote_sign',
    q: '۱۲. بخش «تاییدیه شماره موبایل طرفین» چه کاربردی دارد؟',
    a: 'اگر مایل باشید شماره موبایل تاییدشده طرف اول یا طرف دوم به‌عنوان نشانه شفافیت تماس روی پایین برگه قرارداد و فایل Word درج شود، می‌توانید این گزینه اختیاری را در پنل امضا فعال کنید.',
  },
  {
    category: 'remote_sign',
    q: '۱۳. آیا با بازگشت امضای طرف دوم در همان دستگاه، نیاز به ارسال دستی فایل هست؟',
    a: 'اگر در یک مرورگر آزمایش کنید به‌صورت خودکار همگام‌سازی می‌شود و اگر در گوشی یا شهر دیگری امضا شده باشد، با باز کردن لینک بازگشتی از طرف دوم، امضا و موبایل ایشان روی قرارداد شما می‌نشیند.',
  },
  {
    category: 'remote_sign',
    q: '۱۴. آیا امضای دیجیتال ترسیمی جایگزین امضای محضری می‌شود؟',
    a: 'خیر. همان‌طور که در راهنمای حقوقی سامانه ذکر شده، امضای ترسیمی لمسی به‌عنوان تایید توافق عادی طرفین کاربرد دارد و جایگزین امضای الکترونیک رسمی توکن یا حضور در دفترخانه اسناد رسمی نیست.',
  },
  {
    category: 'billing',
    q: '۱۵. تفاوت پلن رایگان، پرو و اولترا در چیست؟',
    a: 'در حالت رایگان ابزارک‌ها، ۸ مهر پایه، ویرایش و پیش‌نمایش کاملاً آزادند. اشتراک پرو حذف واترمارک، خروجی بی‌نهایت Word/PDF و ۱۱ مهر حرفه‌ای را باز می‌کند و اشتراک اولترا علاوه بر همه‌چیز، مهر متنی اختصاصی، آپلود تصویر/مهر از گالری و تمامی ۱۰ مهر تشریفاتی را فعال می‌نماید.',
  },
  {
    category: 'billing',
    q: '۱۶. آیا برای استفاده از ابزارک‌های محاسباتی ۱۴۰۵ نیاز به خرید اشتراک است؟',
    a: 'خیر. محاسبه‌گر دیه ۱۴۰۵، مهریه به نرخ روز، هزینه انتقال خودرو و تعویض پلاک ۱۴۰۵، کمیسیون املاک، راس چک و تبدیل عدد به حروف کاملاً رایگان و نامحدود هستند.',
  },
  {
    category: 'billing',
    q: '۱۷. چگونه کد تخفیف را هنگام خرید اشتراک اعمال کنم؟',
    a: 'هنگام باز کردن پنجره ارتقا یا تسویه حساب، کادر «کد تخفیف» وجود دارد؛ برای نمونه با وارد کردن DESKO20 و زدن دکمه اعمال، ۲۰٪ تخفیف فوراً از مبلغ کسر می‌شود.',
  },
  {
    category: 'billing',
    q: '۱۸. اسناد ذخیره‌شده تا چند روز در «بایگانی اسناد من» باقی می‌مانند؟',
    a: 'به‌صورت پیش‌فرض اسناد برای حفظ امنیت تا ۷ روز در مرورگر شما می‌مانند و با یک کلیک روی آیکون پین («نگه‌داری دائمی») می‌توانید هر سند را برای همیشه در بایگانی خود نگه دارید.',
  },
  {
    category: 'billing',
    q: '۱۹. در صورت بروز مشکل در دریافت فایل یا پرداخت با چه کسی تماس بگیرم؟',
    a: 'می‌توانید مستقیماً با مدیر و پشتیبانی دسکو پلاس (آقای یونس حیاتی) از طریق شماره ۰۹۱۹۳۸۷۲۱۷۲ یا تلگرام @youneshayati و همچنین بخش تیکت سریع سایت ارتباط بگیرید.',
  },
  {
    category: 'contracts',
    q: '۲۰. آیا مقالات آموزشی وبلاگ به قراردادها و ابزارک‌ها متصل هستند؟',
    a: 'بله. تمام ۲۰ مقاله تخصصی وبلاگ دسکو پلاس دارای راهنمای جامع، چک‌لیست اجرایی و دکمه مستقیم برای باز کردن ابزارک یا قالب قرارداد مرتبط در استودیو هستند.',
  },
];

const FAQ_ITEMS_EN: FaqItem[] = [
  {
    category: 'word_print',
    q: '1. Do exported .docx files open cleanly in Microsoft Word 2016–365?',
    a: 'Yes. DeskoPlus builds pure ECMA-376 OpenXML archives with zero empty directory entries, explicit RTL table rules, and Windows/Mac Word compatibility mode.',
  },
  {
    category: 'word_print',
    q: '2. Can I edit every contract clause and party box inside Microsoft Word?',
    a: 'Yes. Titles, party identification boxes, numbered articles, and signature frames are generated as real editable Word XML paragraphs and tables—never flat screenshots.',
  },
  {
    category: 'word_print',
    q: '3. Are business logos and gallery image stamps movable layers inside Word?',
    a: 'Yes. Uploaded PNG/JPG images are canvas-validated and embedded as clean floating DrawingML layers so you can reposition or resize them in Word.',
  },
  {
    category: 'word_print',
    q: '4. How do print settings (color/B&W, paper size, copies) work?',
    a: 'Click "Print Directly" or press Ctrl/Cmd+P to pick Color or B&W mode, A4/A5/A3/Letter or custom dimensions, portrait/landscape, and number of copies.',
  },
  {
    category: 'word_print',
    q: '5. What is the difference between PNG Gallery, PDF, and Word exports?',
    a: 'PNG is ideal for quick mobile sharing, PDF locks exact print pagination, and Word (.docx) gives you full layered document editing.',
  },
  {
    category: 'contracts',
    q: '6. Why is drawn digital signature turned OFF by default?',
    a: 'Most users print blank signature boxes to sign manually with pen and fingerprint ink on paper. Signature frames always remain at the bottom of the sheet while touch drawing is optional.',
  },
  {
    category: 'contracts',
    q: '7. Can I click directly on the document preview to edit text?',
    a: 'Yes. Click directly on the letterhead title, party names/IDs, any article paragraph, or the signature frame label—sky-blue dashed edit cues show every editable field.',
  },
  {
    category: 'contracts',
    q: '8. How can I find the right template quickly out of 28 templates?',
    a: 'Use the 2-Click Quick Finder in the Hero banner or the searchable gallery in Step 1 of the Contract Studio.',
  },
  {
    category: 'contracts',
    q: '9. Are DeskoPlus private agreements legally recognized?',
    a: 'Private agreements signed by both parties carry civil contract validity under Article 10 principles. Real-estate title deeds still require official notary registration.',
  },
  {
    category: 'contracts',
    q: '10. How do the 30+ colored stamps and gallery image seals work?',
    a: 'Open the Stamps Drawer in Step 2 to insert Free, Pro, or Ultra colored stamps, design custom text stamps (Ultra), or place and resize uploaded gallery stamps directly on the sheet.',
  },
  {
    category: 'remote_sign',
    q: '11. How does remote Party 2 signing work?',
    a: 'Enable the drawn signature switch in Step 2 and click "Send Signing Link to Party 2". Share the link; once Party 2 signs and returns the confirmation URL, it syncs directly.',
  },
  {
    category: 'remote_sign',
    q: '12. What is the optional party mobile verification strip?',
    a: 'An optional record of verified Party 1 and/or Party 2 mobile numbers displayed cleanly on the contract footer and Word export for added transparency.',
  },
  {
    category: 'remote_sign',
    q: '13. Does remote signing sync automatically across tabs on the same device?',
    a: 'Yes, same-browser sessions sync immediately, and cross-device signatures sync back via the return link generated on the Remote Signing page.',
  },
  {
    category: 'remote_sign',
    q: '14. Does a drawn touchscreen signature replace notarization?',
    a: 'No. As explained in our legal disclaimer, touchscreen signing confirms private mutual consent and does not replace official notary execution where required by law.',
  },
  {
    category: 'billing',
    q: '15. What distinguishes Free, Pro, and Ultra plans?',
    a: 'Free includes all utilities, 8 basic stamps, and live previews. Pro unlocks unlimited watermark-free Word/PDF exports + 11 Pro stamps. Ultra adds custom text stamps, gallery image stamps, and all 10 Ultra VIP seals.',
  },
  {
    category: 'billing',
    q: '16. Are the 1405 calculators and invoice tools completely free?',
    a: 'Yes. Diyeh 1405, Mahriyeh, Car Transfer 1405, Commission, Check maturity, and Invoice/Receipt tools are 100% free with no export fees.',
  },
  {
    category: 'billing',
    q: '17. How do I apply promo codes like DESKO20?',
    a: 'Enter DESKO20 inside the promo code box in the checkout modal and click Apply to receive an instant 20% discount.',
  },
  {
    category: 'billing',
    q: '18. How long are contracts saved in My Archive?',
    a: 'Saved documents stay locally for 7 days by default, or permanently when you pin them inside the Archive page.',
  },
  {
    category: 'billing',
    q: '19. Who handles billing or technical support inquiries?',
    a: 'Platform manager Younes Hayati assists directly via phone at 09193872172, Telegram @youneshayati, or the in-app Support Drawer.',
  },
  {
    category: 'contracts',
    q: '20. Do blog guides link straight into contracts and calculators?',
    a: 'Yes. Every one of the 20 comprehensive blog articles includes direct CTAs launching its paired calculator or studio template.',
  },
];

export const LegalPage: React.FC<LegalPageProps> = ({ legalType }) => {
  const { lang, navigateTo, settings, setSupportOpen } = useSanadino();
  const isEn = lang === 'en';
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [faqSearch, setFaqSearch] = useState('');
  const [faqCategory, setFaqCategory] = useState<FaqCategory>('all');

  const tabs: {
    id: LegalSectionKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'terms', label: isEn ? 'Terms' : 'قوانین و مقررات', icon: FileText },
    { id: 'privacy', label: isEn ? 'Privacy' : 'حریم خصوصی', icon: ShieldCheck },
    { id: 'refund', label: isEn ? 'Refunds' : 'بازگشت وجه', icon: RefreshCw },
    { id: 'faq', label: isEn ? 'FAQ (20)' : 'سوالات متداول (۲۰)', icon: HelpCircle },
    { id: 'contact', label: isEn ? 'Contact' : 'تماس با ما', icon: Phone },
  ];

  const faqCategories: { id: FaqCategory; label: string }[] = [
    { id: 'all', label: isEn ? 'All (20)' : 'همه سوالات (۲۰)' },
    { id: 'contracts', label: isEn ? 'Contracts & Stamps' : 'قرارداد و مهرها' },
    { id: 'word_print', label: isEn ? 'Word & Printing' : 'فایل Word و چاپ' },
    { id: 'remote_sign', label: isEn ? 'Online Signature' : 'امضای آنلاین و موبایل' },
    { id: 'billing', label: isEn ? 'Plans & Support' : 'اشتراک و پشتیبانی' },
  ];

  const copy = (isEn ? LEGAL_COPY_EN : LEGAL_COPY_FA)[legalType];
  const allFaqs = isEn ? FAQ_ITEMS_EN : FAQ_ITEMS_FA;
  const filteredFaqs = useMemo(() => {
    const q = faqSearch.trim().toLowerCase();
    return allFaqs.filter((item) => {
      const catOk = faqCategory === 'all' || item.category === faqCategory;
      const textOk =
        !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [allFaqs, faqCategory, faqSearch]);

  const BackIcon = isEn ? ArrowLeft : ArrowRight;
  const supportPhoneDisplay = settings.supportPhone || '09193872172';
  const supportTelegramRaw = settings.supportTelegram || '@youneshayati';
  const supportTelegramHref = supportTelegramRaw.startsWith('http')
    ? supportTelegramRaw
    : `https://t.me/${supportTelegramRaw.replace(/^@/, '')}`;
  const supportTelegramLabel = supportTelegramRaw.startsWith('http')
    ? `@${supportTelegramRaw.split('/').filter(Boolean).pop() || 'youneshayati'}`
    : supportTelegramRaw;

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigateTo({ name: 'home' })}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F1E3D] dark:text-blue-300 hover:underline cursor-pointer"
        >
          <BackIcon className="w-4 h-4" />
          <span>{isEn ? 'Back to Home' : 'بازگشت به صفحه اصلی'}</span>
        </button>

        <button
          type="button"
          onClick={() => setSupportOpen(true)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0F1E3D] dark:text-blue-200 hover:border-[#0F1E3D] cursor-pointer"
        >
          {isEn ? 'Open Support Ticket' : 'ثبت تیکت پشتیبانی'}
        </button>
      </div>

      {/* Section Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = legalType === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigateTo({ name: 'legal', legalType: tab.id })}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0F1E3D] text-white shadow-sm'
                  : 'bg-white dark:bg-[#131B2E] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-[#0F1E3D]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content Card */}
      <div className="rounded-3xl liquid-glass-card border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        <div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {copy.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5">
            {copy.subtitle}
          </p>
        </div>

        <div className="rounded-2xl bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-700 p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          <h2 className="font-extrabold text-[#0F1E3D] dark:text-blue-200 mb-1">
            {isEn
              ? 'Regulatory Clarity Notice (Private Document Preparation Software)'
              : 'اطلاعیه شفافیت خدمات و حدود قانونی (الزامات اینماد)'}
          </h2>
          <p>
            {isEn
              ? 'DeskoPlus (deskoplus.ir) provides private drafting, formatting, and calculation software. DeskoPlus is not a Notary Public Office, Judiciary portal, or legal representation firm, and none of its templates replace mandatory statutory notarization.'
              : 'سامانه دسکو پلاس (deskoplus.ir) یک بستر خصوصی نرم‌افزاری برای تنظیم پیش‌نویس قراردادهای عادی (موضوع ماده ۱۰ قانون مدنی)، فاکتور و رزومه است و هیچ‌گونه وابستگی حاکمیتی، قضایی یا دفترخانه اسناد رسمی ندارد. در معاملات نیازمند سند رسمی، مراجعه به دفترخانه اسناد رسمی الزامی است.'}
          </p>
        </div>

        <div className="space-y-3.5 text-sm sm:text-[15px] leading-8 text-slate-700 dark:text-slate-200">
          {copy.paragraphs.map((p, idx) => (
            <p
              key={idx}
              className="rounded-2xl bg-slate-50/60 dark:bg-[#0D1322]/60 border border-slate-200/60 dark:border-slate-800/70 px-4 py-3 text-justify"
            >
              {p}
            </p>
          ))}
        </div>

        {/* Searchable Categorized FAQ Accordion */}
        {legalType === 'faq' && (
          <div className="space-y-4 pt-2">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-3" />
                <input
                  type="text"
                  value={faqSearch}
                  onChange={(e) => {
                    setFaqSearch(e.target.value);
                    setOpenFaqIdx(0);
                  }}
                  placeholder={
                    isEn
                      ? 'Search FAQ (e.g., Word, signature, stamps, refund)...'
                      : 'جستجو در سوالات متداول (مثلاً: Word، امضا، مهر، بازگشت وجه)...'
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1322] ps-10 pe-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#0F1E3D]"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {faqCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setFaqCategory(cat.id);
                    setOpenFaqIdx(0);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    faqCategory === cat.id
                      ? 'bg-[#0F1E3D] text-white'
                      : 'bg-slate-100 dark:bg-[#0D1322] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              {filteredFaqs.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs sm:text-sm text-slate-500">
                  {isEn
                    ? 'No matching question found. Try another keyword or message support.'
                    : 'سوالی با این عبارت یافت نشد. کلیدواژه دیگری امتحان کنید یا به پشتیبانی پیام دهید.'}
                </div>
              ) : (
                filteredFaqs.map((item, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div
                      key={item.q}
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E1525] overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="w-full px-4 py-3.5 text-start flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-slate-900 dark:text-white cursor-pointer"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 transition-transform ${
                            isOpen ? 'rotate-180 text-[#0F1E3D] dark:text-blue-300' : 'text-slate-400'
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200/70 dark:border-slate-800 pt-3">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Direct Support Contacts Card */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1322] p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[11px] text-slate-500">
                {isEn ? 'Manager & Support' : 'مدیریت و پشتیبانی'}
              </p>
              <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                {isEn ? 'Younes Hayati' : 'یونس حیاتی'}
              </p>
            </div>
          </div>

          <a
            href={`tel:${supportPhoneDisplay.replace(/[^+\d]/g, '')}`}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1322] p-4 flex items-center gap-3 hover:border-[#0F1E3D]"
          >
            <div className="w-10 h-10 rounded-xl bg-[#0F1E3D]/10 text-[#0F1E3D] dark:text-blue-300 flex items-center justify-center shrink-0">
              <Phone className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[11px] text-slate-500">{isEn ? 'Support Phone' : 'تلفن پشتیبانی'}</p>
              <p
                className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white tabular-nums"
                dir="ltr"
              >
                {supportPhoneDisplay}
              </p>
            </div>
          </a>

          <a
            href={supportTelegramHref}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1322] p-4 flex items-center gap-3 hover:border-[#0F1E3D]"
          >
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-300 flex items-center justify-center shrink-0">
              <Send className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[11px] text-slate-500">{isEn ? 'Telegram Support' : 'پشتیبانی تلگرام'}</p>
              <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white" dir="ltr">
                {supportTelegramLabel}
              </p>
            </div>
          </a>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1322] p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[11px] text-slate-500">{isEn ? 'Office Location' : 'دفتر مرکزی'}</p>
              <p className="text-xs font-bold text-slate-900 dark:text-white">
                {isEn ? 'Valiasr Tech Hub, Tehran' : 'تهران، خیابان ولیعصر'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
