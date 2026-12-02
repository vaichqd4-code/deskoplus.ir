const ONES = [
  '',
  'یک',
  'دو',
  'سه',
  'چهار',
  'پنج',
  'شش',
  'هفت',
  'هشت',
  'نه',
];

const TEENS = [
  'ده',
  'یازده',
  'دوازده',
  'سیزده',
  'چهارده',
  'پانزده',
  'شانزده',
  'هفده',
  'هجده',
  'نوزده',
];

const TENS = [
  '',
  '',
  'بیست',
  'سی',
  'چهل',
  'پنجاه',
  'شصت',
  'هفتاد',
  'هشتاد',
  'نود',
];

const HUNDREDS = [
  '',
  'یکصد',
  'دویست',
  'سیصد',
  'چهارصد',
  'پانصد',
  'ششصد',
  'هفتصد',
  'هشتصد',
  'نهصد',
];

const SCALES = [
  '',
  'هزار',
  'میلیون',
  'میلیارد',
  'تریلیون',
  'کوادریلیون',
];

export function normalizeDigits(input: string): string {
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
  return input
    .replace(/[۰-۹]/g, (d) => String(persianDigits.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(arabicDigits.indexOf(d)));
}

export function toPersianDigits(input: string | number): string {
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(input).replace(/\d/g, (d) => persianDigits[Number(d)]);
}

export function formatLocaleDigits(input: string | number, lang: 'fa' | 'en'): string {
  const str = String(input);
  return lang === 'fa' ? toPersianDigits(str) : normalizeDigits(str);
}

export function formatNumberWithCommas(value: number | string, usePersianDigits = true): string {
  const clean = normalizeDigits(String(value)).replace(/[^\d.-]/g, '');
  if (!clean || clean === '-') return '';
  const num = Number(clean);
  if (!Number.isFinite(num)) return '';
  const formatted = Math.trunc(num).toLocaleString('en-US');
  return usePersianDigits ? toPersianDigits(formatted) : formatted;
}

function threeDigitsToPersian(n: number): string {
  if (n === 0) return '';
  const parts: string[] = [];
  const h = Math.floor(n / 100);
  const rem = n % 100;
  if (h > 0) parts.push(HUNDREDS[h]);
  if (rem >= 10 && rem <= 19) {
    parts.push(TEENS[rem - 10]);
  } else {
    const t = Math.floor(rem / 10);
    const o = rem % 10;
    if (t > 0) parts.push(TENS[t]);
    if (o > 0) parts.push(ONES[o]);
  }
  return parts.join(' و ');
}

export function numberToPersianWords(
  rawInput: number | string,
  unit: 'toman' | 'rial' | 'none' = 'none'
): string {
  const normalized = normalizeDigits(String(rawInput)).replace(/[,٬\s]/g, '');
  if (!normalized) return '';
  const isNegative = normalized.startsWith('-');
  const unsignedStr = isNegative ? normalized.slice(1) : normalized;
  if (!/^\d+$/.test(unsignedStr)) return '';

  const num = Number(unsignedStr);
  if (!Number.isFinite(num) || num > 999_999_999_999_999) {
    return 'عدد خارج از محدوده مجاز است';
  }

  let words = '';
  if (num === 0) {
    words = 'صفر';
  } else {
    const groups: string[] = [];
    let temp = Math.floor(num);
    let scaleIndex = 0;

    while (temp > 0) {
      const chunk = temp % 1000;
      if (chunk > 0) {
        const chunkWords = threeDigitsToPersian(chunk);
        const scale = SCALES[scaleIndex];
        groups.unshift(scale ? `${chunkWords} ${scale}` : chunkWords);
      }
      temp = Math.floor(temp / 1000);
      scaleIndex += 1;
    }

    words = groups.join(' و ');
  }

  if (isNegative && num > 0) {
    words = `منفی ${words}`;
  }

  if (unit === 'toman') return `${words} تومان`;
  if (unit === 'rial') return `${words} ریال`;
  return words;
}

const EN_ONES = [
  '',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
];
const EN_TEENS = [
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
];
const EN_TENS = [
  '',
  '',
  'twenty',
  'thirty',
  'forty',
  'fifty',
  'sixty',
  'seventy',
  'eighty',
  'ninety',
];
const EN_SCALES = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion'];

function threeDigitsToEnglish(n: number): string {
  const parts: string[] = [];
  const h = Math.floor(n / 100);
  const rem = n % 100;
  if (h > 0) parts.push(`${EN_ONES[h]} hundred`);
  if (rem >= 10 && rem <= 19) {
    parts.push(EN_TEENS[rem - 10]);
  } else {
    const t = Math.floor(rem / 10);
    const o = rem % 10;
    if (t > 0 && o > 0) parts.push(`${EN_TENS[t]}-${EN_ONES[o]}`);
    else if (t > 0) parts.push(EN_TENS[t]);
    else if (o > 0) parts.push(EN_ONES[o]);
  }
  return parts.join(' ');
}

export function numberToEnglishWords(
  rawInput: number | string,
  unit: 'toman' | 'rial' | 'none' = 'none'
): string {
  const normalized = normalizeDigits(String(rawInput)).replace(/[,٬\s]/g, '');
  if (!normalized) return '';
  const isNegative = normalized.startsWith('-');
  const unsignedStr = isNegative ? normalized.slice(1) : normalized;
  if (!/^\d+$/.test(unsignedStr)) return '';

  const num = Number(unsignedStr);
  if (!Number.isFinite(num) || num > 999_999_999_999_999) {
    return 'Number out of range';
  }

  let words = '';
  if (num === 0) {
    words = 'zero';
  } else {
    const groups: string[] = [];
    let temp = Math.floor(num);
    let scaleIndex = 0;
    while (temp > 0) {
      const chunk = temp % 1000;
      if (chunk > 0) {
        const chunkWords = threeDigitsToEnglish(chunk);
        const scale = EN_SCALES[scaleIndex];
        groups.unshift(scale ? `${chunkWords} ${scale}` : chunkWords);
      }
      temp = Math.floor(temp / 1000);
      scaleIndex += 1;
    }
    words = groups.join(' ');
  }

  if (isNegative && num > 0) words = `minus ${words}`;
  if (unit === 'toman') return `${words} Toman`;
  if (unit === 'rial') return `${words} Rial`;
  return words;
}

const WORD_VALUES: Record<string, number> = {
  صفر: 0,
  یک: 1,
  دو: 2,
  سه: 3,
  چهار: 4,
  پنج: 5,
  شش: 6,
  شیش: 6,
  هفت: 7,
  هشت: 8,
  نه: 9,
  ده: 10,
  یازده: 11,
  دوازده: 12,
  سیزده: 13,
  چهارده: 14,
  پانزده: 15,
  شانزده: 16,
  هفده: 17,
  هجده: 18,
  نوزده: 19,
  بیست: 20,
  سی: 30,
  چهل: 40,
  پنجاه: 50,
  شصت: 60,
  هفتاد: 70,
  هشتاد: 80,
  نود: 90,
  صد: 100,
  یکصد: 100,
  دویست: 200,
  سیصد: 300,
  چهارصد: 400,
  پانصد: 500,
  ششصد: 600,
  هفتصد: 700,
  هشتصد: 800,
  نهصد: 900,
};

const SCALE_VALUES: Record<string, number> = {
  هزار: 1_000,
  میلیون: 1_000_000,
  میلیارد: 1_000_000_000,
  تریلیون: 1_000_000_000_000,
};

export function persianWordsToNumber(text: string): number | null {
  const cleaned = text
    .replace(/تومان|ریال/g, ' ')
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[،,]/g, ' ')
    .trim();

  if (!cleaned) return null;

  const isNegative = cleaned.startsWith('منفی ');
  const tokens = (isNegative ? cleaned.slice(5) : cleaned)
    .split(/\s+/)
    .filter((t) => t && t !== 'و');

  if (tokens.length === 0) return null;
  if (tokens.length === 1 && tokens[0] === 'صفر') return 0;

  let total = 0;
  let current = 0;
  let matchedAny = false;

  for (const token of tokens) {
    if (token in WORD_VALUES) {
      current += WORD_VALUES[token];
      matchedAny = true;
    } else if (token in SCALE_VALUES) {
      const scale = SCALE_VALUES[token];
      total += (current === 0 ? 1 : current) * scale;
      current = 0;
      matchedAny = true;
    } else {
      return null;
    }
  }

  if (!matchedAny) return null;
  const result = total + current;
  return isNegative ? -result : result;
}
