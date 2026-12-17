// Blog records display Solar Hijri dates. Convert the recorded calendar day;
// do not infer a publication time or substitute the build date.
const months = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
const dayTime = 86_400_000;
const persianCalendar = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  timeZone: 'UTC',
});

export function publishedDate(value?: string): string | undefined {
  if (!value) return undefined;
  const numeric = value.trim().replace(/[۰-۹٠-٩]/g, (digit) =>
    String(digit.charCodeAt(0) - (digit >= '۰' ? 0x06f0 : 0x0660)));
  if (/^20\d{2}-\d{2}-\d{2}$/.test(numeric)) {
    const time = Date.parse(numeric);
    return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === numeric ? numeric : undefined;
  }
  const match = /^(\d{1,2})\s+(\S+)\s+(\d{4})$/.exec(numeric);
  if (!match) return undefined;
  const [, day, month, year] = match;
  const monthNumber = months.indexOf(month) + 1;
  if (!monthNumber || Number(year) < 1300 || Number(year) > 1500 || Number(day) < 1 || Number(day) > 31) return undefined;
  const target = Number(year) * 10000 + monthNumber * 100 + Number(day);
  let min = Date.UTC(Number(year) + 621, 0, 1) / dayTime;
  let max = Date.UTC(Number(year) + 622, 3, 1) / dayTime;
  while (min <= max) {
    const pivot = Math.floor((min + max) / 2);
    const date = new Date(pivot * dayTime);
    const parts = Object.fromEntries(persianCalendar.formatToParts(date).map(({ type, value }) => [type, value]));
    const observed = Number(parts.year) * 10000 + Number(parts.month) * 100 + Number(parts.day);
    if (observed === target) return date.toISOString().slice(0, 10);
    if (observed < target) min = pivot + 1;
    else max = pivot - 1;
  }
  return undefined;
}
