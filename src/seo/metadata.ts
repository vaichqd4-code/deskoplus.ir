import type { AppRoute, BlogPost, LanguageMode, UtilityToolId } from '../types/sanadino';
import { publishedDate } from './publishedDate.ts';

export const SITE_URL = 'https://deskoplus.ir';
export const HOME_URL = `${SITE_URL}/`;
const LOGO_URL = `${SITE_URL}/logo-circle.png`;
const ORGANIZATION_ID = `${HOME_URL}#organization`;
const WEBSITE_ID = `${HOME_URL}#website`;

type Schema = Record<string, unknown>;
export type Faq = { question: string; answer: string };
export type SeoHead = {
  title: string;
  description: string;
  canonical?: string;
  image?: string;
  imageAlt?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  schema?: Schema;
};

export const TOOL_META = {
  mahriyeh: ['محاسبه‌گر مهریه به نرخ روز', 'برآورد مهریهٔ نقدی با شاخص سال عقد و سال محاسبه. مهریهٔ سکه‌ای را با تعداد و قیمت هر سکه جداگانه بسنجید.', 'Mahriyeh Inflation & Coin Calculator', 'Estimate inflation-adjusted cash Mahriyeh or value gold coins using their quantity and price.'],
  'car-transfer': ['محاسبه‌گر هزینهٔ انتقال خودرو و تعویض پلاک', 'هزینه‌های تعویض پلاک، مالیات نقل‌وانتقال و موارد اختیاری را جدا وارد کنید و برآورد سهم خریدار و فروشنده را ببینید.', 'Vehicle Transfer Cost Calculator', 'Estimate vehicle transfer tax, plate fees and optional costs, with separate buyer and seller totals.'],
  realestate: ['محاسبه‌گر کمیسیون املاک و تبدیل رهن به اجاره', 'برآورد کمیسیون معامله، تبدیل مبلغ رهن به اجاره و تخمین مالیات اجاره با ورودی‌های قابل تنظیم در دسکو پلاس.', 'Real Estate Commission & Rent Calculator', 'Estimate brokerage fees, convert deposits to rent and review an estimated rental tax.'],
  diyeh: ['محاسبه‌گر دیه و ارش', 'با انتخاب نوع ماه و واردکردن درصد یا کسر، برآورد ریالی و تومانی دیه یا ارش را ببینید. نتیجهٔ ابزار حکم قضایی نیست.', 'Diyeh & Arsh Calculator', 'Estimate a Diyeh amount using month type and a selected fraction or percentage; this is not a court determination.'],
  invoice: ['فاکتورساز آنلاین فروش', 'برای فاکتور فروش ردیف کالا، تعداد، مبلغ، تخفیف و مالیات را وارد کنید و چیدمان چاپ را پیش از دریافت خروجی ببینید.', 'Online Sales Invoice Builder', 'Build an itemized sales invoice with quantities, discounts, tax and printable layouts.'],
  receipt: ['رسیدساز آنلاین پرداخت', 'برای پرداخت وجه، چک یا کالا رسید تهیه کنید، اطلاعات پرداخت را بررسی کنید و پیش‌نمایش چاپ یا ذخیره را ببینید.', 'Online Payment Receipt Builder', 'Prepare a cash, check or goods receipt and review payment details in a printable preview.'],
  words: ['تبدیل عدد به حروف فارسی؛ تومان و ریال', 'مبلغ را به حروف فارسی تبدیل کنید و برای درج در چک، رسید یا قرارداد، واحد تومان و ریال را قبل از کپی بررسی کنید.', 'Number-to-Words Converter', 'Convert an amount to Persian or English words and check the Toman and Rial values before using it.'],
  loan: ['محاسبه‌گر اقساط وام و سود کل', 'مبلغ وام، نرخ و مدت را وارد کنید و مبلغ تقریبی قسط و سود کل را برای مقایسهٔ سناریوهای بازپرداخت ببینید.', 'Loan Installment Calculator', 'Estimate monthly installments and total interest from the loan amount, rate and term.'],
} satisfies Record<UtilityToolId, [string, string, string, string]>;

export function isSeoTool(id: string): id is UtilityToolId {
  return Object.hasOwn(TOOL_META, id);
}

const ORGANIZATION: Schema = {
  '@type': 'Organization',
  '@id': ORGANIZATION_ID,
  name: 'دسکو پلاس',
  alternateName: 'DeskoPlus',
  url: HOME_URL,
  logo: LOGO_URL,
};
const WEBSITE: Schema = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: HOME_URL,
  name: 'دسکو پلاس',
  alternateName: 'DeskoPlus',
  publisher: { '@id': ORGANIZATION_ID },
  inLanguage: ['fa-IR', 'en'],
};

function graph(...nodes: Schema[]): Schema {
  return { '@context': 'https://schema.org', '@graph': [ORGANIZATION, WEBSITE, ...nodes] };
}

function compactText(value: string, max: number): string {
  const text = value.normalize('NFC').replaceAll('ي', 'ی').replaceAll('ك', 'ک').replace(/\s+/g, ' ').trim();
  if (text.length <= max) return text;
  const truncated = text.slice(0, max - 1);
  return `${truncated.replace(/\s+[^\s]*$/, '') || truncated}…`;
}

function routeUrl(type: 'article' | 'tool', id: string): string {
  return `${HOME_URL}?${type}=${encodeURIComponent(id)}`;
}

function breadcrumb(name: string, canonical: string): Schema {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'خانه', item: HOME_URL },
      { '@type': 'ListItem', position: 2, name, item: canonical },
    ],
  };
}

function imageUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const absolute = new URL(value, HOME_URL);
    return /^https?:$/.test(absolute.protocol) ? absolute.href : undefined;
  } catch {
    return undefined;
  }
}

function webApp(name: string, description: string, url: string, lang: string): Schema {
  return {
    '@type': 'WebApplication',
    '@id': `${url}#application`,
    name,
    url,
    description,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    inLanguage: lang,
    publisher: { '@id': ORGANIZATION_ID },
  };
}

export function publicSeoHead(
  route: AppRoute,
  lang: LanguageMode,
  post: BlogPost | undefined,
  faq: readonly Faq[],
  isAdminOpen = false,
): SeoHead {
  const en = lang === 'en';
  const brand = en ? 'DeskoPlus' : 'دسکو پلاس';
  const language = en ? 'en' : 'fa-IR';
  const label = (title: string) => `${compactText(title, 57)} | ${brand}`;
  if (isAdminOpen || route.name === 'sign' || route.name === 'sign_return' || route.name === 'archive') {
    return {
      title: label(isAdminOpen ? (en ? 'Admin' : 'پنل مدیریت') : route.name === 'archive'
        ? (en ? 'Document archive' : 'بایگانی اسناد')
        : (en ? 'Remote signing' : 'امضای از راه دور')),
      description: '',
      noindex: true,
    };
  }

  if (route.name === 'blog') {
    if (!post) return { title: label(en ? 'Article not found' : 'مقاله پیدا نشد'), description: '', noindex: true };
    const canonical = routeUrl('article', post.id);
    const image = imageUrl(post.coverImage);
    const datePublished = publishedDate(post.date);
    return {
      title: label(post.title),
      description: compactText(post.excerpt, 155),
      canonical,
      image,
      imageAlt: image ? post.title : undefined,
      type: 'article',
      schema: graph({
        '@type': 'BlogPosting',
        '@id': `${canonical}#article`,
        headline: post.title,
        description: post.excerpt,
        mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
        ...(image ? { image } : {}),
        ...(datePublished ? { datePublished } : {}),
        ...(post.author?.trim() ? { author: { '@type': 'Person', name: post.author.trim() } } : {}),
        publisher: { '@id': ORGANIZATION_ID },
        inLanguage: 'fa-IR',
      }, breadcrumb(post.title, canonical)),
    };
  }

  if (route.name === 'tool') {
    const [faTitle, faDescription, enTitle, enDescription] = TOOL_META[route.toolId];
    const title = en ? enTitle : faTitle;
    const description = en ? enDescription : faDescription;
    const canonical = routeUrl('tool', route.toolId);
    return {
      title: label(title), description, canonical,
      schema: graph(webApp(title, description, canonical, language), breadcrumb(title, canonical)),
    };
  }

  if (route.name === 'resume_builder') {
    const title = en ? 'Online Resume Builder' : 'رزومه‌ساز آنلاین فارسی و انگلیسی';
    const description = en
      ? 'Create a bilingual resume, choose a template and preview your work before exporting from DeskoPlus.'
      : 'رزومهٔ فارسی یا انگلیسی بسازید، قالب را انتخاب کنید و پیش از دریافت خروجی، چیدمان و اطلاعات رزومه را بررسی کنید.';
    const canonical = `${SITE_URL}/resume-builder`;
    return { title: label(title), description, canonical, schema: graph(webApp(title, description, canonical, language), breadcrumb(title, canonical)) };
  }

  if (route.name === 'plan' || route.name === 'legal') {
    // These states have only hash URLs. Update tab labels, but retain a fragment-free canonical.
    const title = route.name === 'plan'
      ? (en ? `Compare the ${route.planId} plan` : `جزئیات اشتراک ${route.planId === 'pro' ? 'پرو' : 'اولترا'}`)
      : (en ? 'Help and site policies' : 'راهنما و قوانین استفاده');
    const description = route.name === 'plan'
      ? (en ? 'Review DeskoPlus plan features and export options.' : 'امکانات پلن دسکو پلاس و گزینه‌های دریافت خروجی را بررسی کنید.')
      : (en ? 'Review DeskoPlus usage, privacy and refund policies.' : 'قوانین استفاده، حریم خصوصی و شرایط بازگشت وجه را در دسکو پلاس بررسی کنید.');
    return { title: label(title), description, canonical: HOME_URL };
  }

  const title = en ? 'Online Contract and Invoice Builder' : 'قراردادساز و فاکتورساز آنلاین';
  const description = en
    ? 'Draft contracts, build invoices and receipts, and use practical calculators. Review Word, PDF, image and print formats before exporting.'
    : 'پیش‌نویس قرارداد، فاکتور یا رسید بسازید. ابزارهای محاسبه و قالب‌های دسکو پلاس را ببینید و خروجی Word، PDF، تصویر یا چاپ را بررسی کنید.';
  const faqNode = faq.length > 0 ? [{
    '@type': 'FAQPage',
    '@id': `${HOME_URL}#faq`,
    url: HOME_URL,
    inLanguage: language,
    mainEntity: faq.map(({ question, answer }) => ({
      '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  }] : [];
  return {
    title: label(title), description, canonical: HOME_URL,
    schema: graph(webApp(brand, description, HOME_URL, language), ...faqNode),
  };
}

export function absoluteSocialTags(head: SeoHead) {
  const image = head.image ?? LOGO_URL;
  return {
    title: head.title,
    description: head.description,
    url: head.canonical,
    type: head.type ?? 'website',
    image,
    imageAlt: head.imageAlt ?? 'نشان دسکو پلاس',
  };
}

export function serializeJsonLd(data: Schema): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
