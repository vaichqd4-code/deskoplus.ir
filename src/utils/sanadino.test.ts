import test from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { Packer } from 'docx';
import {
  numberToPersianWords,
  numberToEnglishWords,
  persianWordsToNumber,
  formatNumberWithCommas,
  normalizeDigits,
} from './numberToPersianWords';
import {
  calculateRealEstateCommission,
  convertDepositAndRent,
  calculateLoanAndPenalty,
  calculateSalaryAndBenefits,
  calculateInvoiceTotals,
} from './calculators';
import {
  getEffectivePaperDimensionsMm,
  getLogicalPaperSizePx,
  mmToTwips,
} from './paperSizes';
import {
  buildContractDocxDocument,
  makeSafeAsciiFilename,
  sanitizeXmlText,
} from './exporters';
import { DEFAULT_BLOG_POSTS, DEFAULT_PLANS, DEFAULT_TEMPLATES } from '../data/defaultData';
import { localizeBlogPost, localizePlan, localizeTemplate } from '../data/translations';

test('numberToPersianWords and numberToEnglishWords convert numbers accurately', () => {
  assert.equal(numberToPersianWords(0, 'toman'), 'صفر تومان');
  assert.equal(
    numberToPersianWords(12500000, 'toman'),
    'دوازده میلیون و پانصد هزار تومان'
  );
  assert.equal(
    numberToPersianWords('۱٬۴۵۰٬۰۰۰', 'rial'),
    'یک میلیون و چهارصد و پنجاه هزار ریال'
  );
  assert.equal(numberToEnglishWords(0, 'toman'), 'zero Toman');
  assert.equal(
    numberToEnglishWords(12500000, 'toman'),
    'twelve million five hundred thousand Toman'
  );
  assert.equal(numberToEnglishWords('۱٬۴۵۰٬۰۰۰', 'rial'), 'one million four hundred fifty thousand Rial');
});

test('persianWordsToNumber parses Persian words back to exact numbers', () => {
  assert.equal(persianWordsToNumber('دوازده میلیون و پانصد هزار تومان'), 12500000);
  assert.equal(persianWordsToNumber('سیصد و چهل و پنج هزار ریال'), 345000);
  assert.equal(persianWordsToNumber('صفر'), 0);
  assert.equal(persianWordsToNumber('نامعتبر'), null);
});

test('digit normalization and comma formatting work cleanly', () => {
  assert.equal(normalizeDigits('۱۲۳۴۵'), '12345');
  assert.equal(formatNumberWithCommas(2500000, true), '۲,۵۰۰,۰۰۰');
  assert.equal(formatNumberWithCommas(2500000, false), '2,500,000');
});

test('real estate commission and deposit/rent conversion calculate accurately', () => {
  const sale = calculateRealEstateCommission({
    dealType: 'sale',
    salePriceToman: 4_000_000_000,
  });
  assert.equal(sale.baseCommissionPerParty, 10_000_000);
  assert.equal(sale.vatPerParty, 1_000_000);
  assert.equal(sale.totalPerParty, 11_000_000);

  const converted = convertDepositAndRent({
    baseDepositToman: 300_000_000,
    baseRentToman: 10_000_000,
    targetDepositToman: 600_000_000,
    ratio: 30,
  });
  assert.equal(converted.depositToman, 600_000_000);
  assert.equal(converted.monthlyRentToman, 0);
});

test('loan installment and late penalty math match standard amortization', () => {
  const loanZero = calculateLoanAndPenalty({
    principalToman: 120_000_000,
    annualInterestPercent: 0,
    months: 12,
    delayDays: 10,
    dailyPenaltyRatePercent: 0.1,
  });
  assert.equal(loanZero.monthlyInstallment, 10_000_000);
  assert.equal(loanZero.totalInterest, 0);
  assert.equal(loanZero.latePenaltyAmount, 1_200_000);

  const loan23 = calculateLoanAndPenalty({
    principalToman: 100_000_000,
    annualInterestPercent: 23,
    months: 24,
  });
  assert.ok(loan23.monthlyInstallment > 5_000_000 && loan23.monthlyInstallment < 5_500_000);
  assert.ok(loan23.totalInterest > 20_000_000);
});

test('salary, Eid bonus, and severance calculations follow labor formulas', () => {
  const res = calculateSalaryAndBenefits({
    baseMonthlySalaryToman: 10_000_000,
    housingAllowanceToman: 900_000,
    groceryAllowanceToman: 1_400_000,
    childrenCount: 1,
    childAllowancePerChildToman: 700_000,
    monthsWorkedInYear: 12,
    yearsOfService: 3,
    includeInsuranceDeduction: true,
  });
  assert.equal(res.grossMonthlySalary, 13_000_000);
  assert.equal(res.estimatedInsuranceWorkerShare, 910_000);
  assert.equal(res.netMonthlySalary, 12_090_000);
  assert.equal(res.annualEidBonus, 20_000_000);
  assert.equal(res.annualSeverance, 30_000_000);
});

test('invoice totals compute discounts and VAT in order', () => {
  const totals = calculateInvoiceTotals(
    [
      { id: '1', title: 'طراحی', quantity: 2, unitPriceToman: 5_000_000, discountToman: 500_000 },
      { id: '2', title: 'مشاوره', quantity: 1, unitPriceToman: 2_000_000, discountToman: 0 },
    ],
    10,
    500_000
  );
  assert.equal(totals.subtotal, 12_000_000);
  assert.equal(totals.totalItemDiscounts, 500_000);
  assert.equal(totals.extraDiscount, 500_000);
  assert.equal(totals.taxableAmount, 11_000_000);
  assert.equal(totals.vatAmount, 1_100_000);
  assert.equal(totals.grandTotal, 12_100_000);
});

function extractZipFiles(buf: Buffer): Record<string, string> {
  const out: Record<string, string> = {};
  let offset = 0;
  while (offset + 30 <= buf.length) {
    if (buf.readUInt32LE(offset) !== 0x04034b50) break;
    const flags = buf.readUInt16LE(offset + 6);
    const compression = buf.readUInt16LE(offset + 8);
    let compSize = buf.readUInt32LE(offset + 18);
    const nameLen = buf.readUInt16LE(offset + 26);
    const extraLen = buf.readUInt16LE(offset + 28);
    const name = buf.subarray(offset + 30, offset + 30 + nameLen).toString('utf8');
    const dataStart = offset + 30 + nameLen + extraLen;

    if ((flags & 0x08) !== 0 && compSize === 0) {
      let scan = dataStart;
      while (scan + 4 <= buf.length && buf.readUInt32LE(scan) !== 0x08074b50) {
        scan += 1;
      }
      compSize = scan - dataStart;
      offset = scan + 16;
    } else {
      offset = dataStart + compSize;
    }

    const raw = buf.subarray(dataStart, dataStart + compSize);
    const content = compression === 8 ? zlib.inflateRawSync(raw) : raw;
    out[name] = content.toString('utf8');
  }
  return out;
}

test('paperSizes supports A4, A3, A5, Letter, and Custom mm/cm orientation swap', () => {
  const a4p = getEffectivePaperDimensionsMm('A4', 'portrait');
  assert.deepEqual(a4p, { widthMm: 210, heightMm: 297 });

  const a4l = getEffectivePaperDimensionsMm('A4', 'landscape');
  assert.deepEqual(a4l, { widthMm: 297, heightMm: 210 });

  const customCm = getEffectivePaperDimensionsMm('Custom', 'portrait', {
    width: 25,
    height: 18,
    unit: 'cm',
  });
  assert.deepEqual(customCm, { widthMm: 180, heightMm: 250 });

  const px = getLogicalPaperSizePx('A5', 'portrait');
  assert.ok(Math.abs(px.heightPx / px.widthPx - 210 / 148) < 0.02);
  assert.ok(mmToTwips(210) > 11900 && mmToTwips(210) < 11910);
});

test('OOXML DOCX export generates valid Word XML for RTL Persian and LTR English', async () => {
  assert.equal(sanitizeXmlText('سلام\u0000\u0007دنیا'), 'سلامدنیا');
  assert.equal(makeSafeAsciiFilename('deskoplus-DSK-1405-۱۲۳۴۵.docx', '.docx'), 'deskoplus-DSK-1405-12345.docx');

  // 1. RTL Persian + Landscape
  const rtlDoc = buildContractDocxDocument({
    title: 'قرارداد همکاری\u0000 رسمی دسکو پلاس',
    trackingCode: 'DSK-1405-۱۲۳۴۵',
    dateLabel: '۱۴۰۵/۰۱/۲۵',
    tags: ['نسخه اصلی', 'قرارداد رسمی'],
    partyOneRole: 'کارفرما',
    partyOneName: 'شرکت پیشگامان',
    partyOneId: '۱۰۱۰۱۲۳۴۵۶۷',
    partyTwoRole: 'پیمانکار',
    partyTwoName: 'سارا رضایی',
    partyTwoId: '۰۰۸۷۶۵۴۳۲۱',
    clauses: ['ماده ۱: موضوع قرارداد طراحی سامانه است.', 'ماده ۲: مبلغ کل ۵۰ میلیون تومان است.'],
    filename: 'deskoplus-DSK-1405-12345.docx',
    lang: 'fa',
    paperSize: 'Custom',
    orientation: 'landscape',
    customPaper: { width: 20, height: 28, unit: 'cm' },
  });

  const rtlBuf = await Packer.toBuffer(rtlDoc);
  assert.ok(rtlBuf.byteLength > 2000);
  assert.equal(rtlBuf[0], 0x50);
  assert.equal(rtlBuf[1], 0x4b);

  const rtlEntries = extractZipFiles(rtlBuf);
  assert.ok(rtlEntries['[Content_Types].xml'], 'missing [Content_Types].xml');
  assert.ok(rtlEntries['_rels/.rels'], 'missing _rels/.rels');
  assert.ok(rtlEntries['word/document.xml'], 'missing word/document.xml');

  const rtlXml = rtlEntries['word/document.xml'];
  assert.ok(!/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(rtlXml), 'illegal XML control char');
  assert.ok(rtlXml.includes('<w:bidi/>'), 'missing RTL bidirectional marker');
  assert.ok(rtlXml.includes('w:orient="landscape"'), 'missing landscape orientation');
  assert.ok(rtlXml.includes('w:tblLayout w:type="fixed"'), 'missing fixed table layout');
  assert.ok(rtlXml.includes('deskoplus.ir'), 'missing DeskoPlus domain');
  // Verify true landscape pgSz (width > height) after docx swap fix
  const pgSzMatch = rtlXml.match(/<w:pgSz w:w="(\d+)" w:h="(\d+)"/);
  assert.ok(pgSzMatch, 'missing pgSz element');
  assert.ok(Number(pgSzMatch[1]) > Number(pgSzMatch[2]), 'landscape pgSz width must exceed height');
  assert.ok(/<\/w:tbl><w:p>.*?<\/w:p><w:sectPr>/.test(rtlXml), 'missing trailing paragraph after table');

  // 2. LTR English + Portrait A4
  const ltrDoc = buildContractDocxDocument({
    title: 'Web Design & Freelance Services Contract',
    trackingCode: 'DSK-2026-54321',
    dateLabel: '2026/04/14',
    tags: ['Original Copy'],
    partyOneRole: 'Client',
    partyOneName: 'NovinPardaz Co.',
    partyOneId: '10101234567',
    partyTwoRole: 'Contractor',
    partyTwoName: 'Amirhossein Moradi',
    partyTwoId: '0033445566',
    clauses: ['Article 1: Scope of work covers web development.'],
    filename: 'deskoplus-DSK-2026-54321.docx',
    lang: 'en',
    paperSize: 'A4',
    orientation: 'portrait',
  });

  const ltrBuf = await Packer.toBuffer(ltrDoc);
  assert.equal(ltrBuf[0], 0x50);
  assert.equal(ltrBuf[1], 0x4b);
  const ltrEntries = extractZipFiles(ltrBuf);
  const ltrXml = ltrEntries['word/document.xml'];
  assert.ok(!ltrXml.includes('<w:bidi/>'), 'LTR English document should not emit RTL bidi markers');
  assert.ok(ltrXml.includes('DeskoPlus Smart Document Studio'), 'missing English DeskoPlus footer');
});

test('all default templates, blog posts, and plans localize cleanly to English', () => {
  for (const tpl of DEFAULT_TEMPLATES) {
    const enTpl = localizeTemplate(tpl, 'en');
    assert.ok(enTpl.title.length > 3);
    assert.ok(!/[\u0600-\u06FF]/.test(enTpl.title), `Unlocalized template title: ${tpl.id}`);
    assert.ok(!/[\u0600-\u06FF]/.test(enTpl.partyOneRole), `Unlocalized role: ${tpl.id}`);
    for (const c of enTpl.clauses) {
      assert.ok(!/[\u0600-\u06FF]/.test(c), `Unlocalized clause in ${tpl.id}`);
    }
  }

  for (const post of DEFAULT_BLOG_POSTS) {
    const enPost = localizeBlogPost(post, 'en');
    assert.ok(!/[\u0600-\u06FF]/.test(enPost.title), `Unlocalized blog title: ${post.id}`);
    assert.ok(!/[\u0600-\u06FF]/.test(enPost.excerpt), `Unlocalized blog excerpt: ${post.id}`);
  }

  for (const plan of DEFAULT_PLANS) {
    const enPlan = localizePlan(plan, 'en');
    assert.ok(!/[\u0600-\u06FF]/.test(enPlan.name), `Unlocalized plan: ${plan.id}`);
  }
});
