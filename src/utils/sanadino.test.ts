import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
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
  calculateMahriyeh,
  calculateInvoiceTotals,
} from './calculators';
import {
  encodeRemoteSignPayload,
  decodeRemoteSignPayload,
  encodeSignatureReturnToken,
  decodeSignatureReturnToken,
} from './remoteSign';
import {
  getEffectivePaperDimensionsMm,
  getLogicalPaperSizePx,
  mmToTwips,
} from './paperSizes';
import {
  buildContractDocxArchive,
  buildInvoiceDocxArchive,
  buildReceiptDocxArchive,
  buildResumeDocxArchive,
  escapeXml,
  makeSafeAsciiFilename,
  sanitizeXmlText,
} from './exporters';
import { DEFAULT_BLOG_POSTS, DEFAULT_PLANS, DEFAULT_TEMPLATES } from '../data/defaultData';
import {
  BORDER_FRAME_PRESETS,
  BUSINESS_VECTOR_PRESETS,
  CIRCULAR_STICKER_PRESETS,
  EDITABLE_BOX_PRESETS,
  LEGAL_VECTOR_PRESETS,
  LINE_PRESETS,
  SIGNATURE_BLOCK_PRESETS,
  SMART_HEADER_PRESETS,
  STAMP_PRESETS,
  STICKER_PRESETS,
} from '../data/stampsData';
import { filterAndSortPopularItems, filterAndSortTemplates } from './catalogHelpers';
import {
  computeResumeAtsScore,
  DEFAULT_RESUME_EN,
  DEFAULT_RESUME_FA,
  findResumeTemplate,
  normalizeResumeData,
  RESUME_TEMPLATES,
} from '../data/resumeTemplates';
import { buildQrSvgMatrix } from '../components/QrCodeSvg';
import { localizeBlogPost, localizePlan, localizeTemplate } from '../data/translations';
import {
  DESKO_ACTIVE_PHONE_KEY,
  DESKO_USERS_DB_KEY,
  enforceRecordExpiration,
  getActiveUserFromDb,
  isValidIranianPhone,
  loginWithPhone,
  logoutActiveUser,
  normalizeIranianPhone,
  resetUserResumeQuotaInDb,
  StorageLike,
  syncUserArchiveDocInDb,
  updateUserPlanInDb,
} from './userAccountDb';
import {
  buildDeskoDeepLink,
  enforceSubscriptionExpiration,
  getRemainingPlanDays,
  parseSearchDeepLink,
} from '../context/SanadinoContext';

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

test('ECMA-376 JSZip DOCX builder generates valid Word 2016+ archive with zero folder entries and floating DrawingML', async () => {
  assert.equal(sanitizeXmlText('سلام\u0000\u0007دنیا'), 'سلامدنیا');
  assert.equal(escapeXml('A & B <C> "D"'), 'A &amp; B &lt;C&gt; &quot;D&quot;');
  assert.equal(
    makeSafeAsciiFilename('deskoplus-DSK-1405-۱۲۳۴۵.docx', '.docx'),
    'deskoplus-DSK-1405-12345.docx'
  );

  // Valid 1x1 PNG (67 bytes, valid magic + IHDR) to test embedded movable DrawingML layer vs invalid truncated stub
  const valid1x1PngDataUrl =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

  // 1. RTL Persian + Landscape + Logo + Signature + Gallery Image + Extra Witness Block + Truncated stub skipped
  const rtlZip = buildContractDocxArchive({
    title: 'قرارداد همکاری\u0000 رسمی دسکو پلاس & شرکا',
    trackingCode: 'DSK-1405-12345',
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
    showStampBadge: true,
    signaturesEnabled: true,
    showExtraWitnessBlock: true,
    logoUrl: valid1x1PngDataUrl,
    party1SigUrl: valid1x1PngDataUrl,
    party2SigUrl: 'data:image/png;base64,iVBORw0KGgo=', // truncated invalid PNG must be safely skipped
    galleryImages: [{ dataUrl: valid1x1PngDataUrl, label: 'Custom Seal', widthPx: 120, x: 25 }],
    mobileVerifiedParty1: '09121112233',
  });

  const rtlBuf = await rtlZip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  assert.ok(rtlBuf.byteLength > 1500);
  assert.equal(rtlBuf[0], 0x50);
  assert.equal(rtlBuf[1], 0x4b);

  const loadedRtl = await JSZip.loadAsync(rtlBuf);

  // Critical Word 2016 check: zero explicit folder entries inside zip
  for (const [key, entry] of Object.entries(loadedRtl.files)) {
    assert.ok(!entry.dir && !key.endsWith('/'), `unexpected ZIP directory entry: ${key}`);
  }

  const requiredParts = [
    '[Content_Types].xml',
    '_rels/.rels',
    'word/_rels/document.xml.rels',
    'word/styles.xml',
    'word/settings.xml',
    'word/fontTable.xml',
    'docProps/core.xml',
    'docProps/app.xml',
    'word/document.xml',
    'word/media/image1.png',
    'word/media/image2.png',
    'word/media/image3.png',
  ];
  for (const part of requiredParts) {
    assert.ok(loadedRtl.file(part), `missing required OOXML archive file: ${part}`);
  }
  assert.equal(loadedRtl.file('word/media/image4.png'), null, 'corrupt stub PNG must not be written');

  const contentTypesXml = await loadedRtl.file('[Content_Types].xml')!.async('string');
  assert.ok(contentTypesXml.includes('/word/document.xml'));
  assert.ok(contentTypesXml.includes('/word/settings.xml'));
  assert.ok(contentTypesXml.includes('/word/fontTable.xml'));
  assert.ok(contentTypesXml.includes('Extension="png"'));

  const settingsXml = await loadedRtl.file('word/settings.xml')!.async('string');
  assert.ok(settingsXml.includes('compatibilityMode') && settingsXml.includes('w:val="15"'));

  const docRelsXml = await loadedRtl.file('word/_rels/document.xml.rels')!.async('string');
  assert.ok(docRelsXml.includes('Target="styles.xml"'));
  assert.ok(docRelsXml.includes('Target="settings.xml"'));
  assert.ok(docRelsXml.includes('Target="media/image1.png"'));

  const stylesXml = await loadedRtl.file('word/styles.xml')!.async('string');
  assert.ok(stylesXml.includes('Tahoma'));
  assert.ok(stylesXml.includes('w:bidi="fa-IR"'));

  const rtlXml = await loadedRtl.file('word/document.xml')!.async('string');
  assert.ok(!/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(rtlXml), 'illegal XML control char');
  assert.ok(rtlXml.includes('&amp; شرکا'), 'XML entities must be escaped');
  assert.ok(rtlXml.includes('<wp:inline'), 'logo & signatures must embed inline inside table cells');
  assert.ok(rtlXml.includes('<wp:anchor'), 'valid gallery seal must emit independent movable anchor');
  assert.ok(rtlXml.includes('r:embed="rIdImg1"'), 'missing DrawingML rIdImg1 link');
  assert.ok(rtlXml.includes('09121112233'), 'missing mobile verification line');
  assert.ok(rtlXml.includes('<w:bidi/>'), 'missing RTL bidirectional marker');
  assert.ok(rtlXml.includes('<w:rtl/>'), 'missing RTL run marker');
  // BiDi run splitting check: Latin token DSK-1405-12345 must NOT have <w:rtl/> inside its <w:r>
  assert.ok(
    /<w:r><w:rPr>(?:(?!<w:rtl\/>).)*?<\/w:rPr><w:t[^>]*>DSK-1405-12345<\/w:t><\/w:r>/.test(rtlXml),
    'Latin tracking ID run must omit <w:rtl/> so Word never reverses characters'
  );
  assert.ok(rtlXml.includes('شهود / ضامن'), 'missing extra witness block row');
  assert.ok(rtlXml.includes('<w:bidiVisual/>'), 'missing RTL table bidiVisual marker');
  assert.ok(rtlXml.includes('w:orient="landscape"'), 'missing landscape orientation');
  assert.ok(rtlXml.includes('<w:tblLayout w:type="fixed"/>'), 'missing fixed table layout');
  assert.ok(rtlXml.includes('deskoplus.ir'), 'missing DeskoPlus domain');

  const pgSzMatch = rtlXml.match(/<w:pgSz w:w="(\d+)" w:h="(\d+)"/);
  assert.ok(pgSzMatch, 'missing pgSz element');
  assert.ok(Number(pgSzMatch[1]) > Number(pgSzMatch[2]), 'landscape pgSz width must exceed height');
  assert.ok(/<\/w:tbl><w:p>.*?<\/w:p><w:sectPr>/.test(rtlXml), 'missing trailing paragraph after table');

  // 2. LTR English + Portrait A4 (verify exact 9360 / 4680 / 4680 grid alignment)
  const ltrZip = buildContractDocxArchive({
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

  const ltrBuf = await ltrZip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  assert.equal(ltrBuf[0], 0x50);
  assert.equal(ltrBuf[1], 0x4b);
  const loadedLtr = await JSZip.loadAsync(ltrBuf);
  const ltrXml = await loadedLtr.file('word/document.xml')!.async('string');
  assert.ok(!ltrXml.includes('<w:bidi/>'), 'LTR English document should not emit RTL bidi markers');
  assert.ok(!ltrXml.includes('<w:rtl/>'), 'LTR English document should not emit RTL run markers');
  assert.ok(ltrXml.includes('<w:tblW w:w="9360" w:type="dxa"/>'), 'expected 9360 dxa table width on A4');
  assert.ok(ltrXml.includes('<w:gridCol w:w="4680"/><w:gridCol w:w="4680"/>'), 'expected exact 4680 signature/party grid');
  assert.ok(ltrXml.includes('<w:tcW w:w="4680" w:type="dxa"/>'), 'expected matching 4680 cell width');
  assert.ok(ltrXml.includes('DeskoPlus Smart Document Studio'), 'missing English DeskoPlus footer');
});

test('all default templates, blog posts, and plans localize cleanly to English', () => {
  assert.ok(DEFAULT_TEMPLATES.length >= 28, `Expected >= 28 templates, got ${DEFAULT_TEMPLATES.length}`);
  assert.ok(DEFAULT_BLOG_POSTS.length >= 24, `Expected >= 24 blog posts, got ${DEFAULT_BLOG_POSTS.length}`);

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
    assert.ok((post.sections?.length ?? 0) >= 6, `Expected >= 6 sections in blog post: ${post.id}`);
    assert.ok(
      post.coverImage && post.coverImage.startsWith('/images/blog/'),
      `Expected real photo coverImage on blog post: ${post.id}`
    );
    const enPost = localizeBlogPost(post, 'en');
    assert.ok(!/[\u0600-\u06FF]/.test(enPost.title), `Unlocalized blog title: ${post.id}`);
    assert.ok(!/[\u0600-\u06FF]/.test(enPost.excerpt), `Unlocalized blog excerpt: ${post.id}`);
  }

  for (const plan of DEFAULT_PLANS) {
    const enPlan = localizePlan(plan, 'en');
    assert.ok(!/[\u0600-\u06FF]/.test(enPlan.name), `Unlocalized plan: ${plan.id}`);
  }
});

test('calculateMahriyeh accurately indexes cash via Central Bank CPI and computes gold coin value', () => {
  const res = calculateMahriyeh({
    marriageYear: 1375,
    targetYear: 1405,
    cashAmountToman: 5_000_000,
    coinCount: 14,
    coinUnitPriceToman: 65_000_000,
  });
  assert.equal(res.marriageYearIndex, 1.108);
  assert.equal(res.targetYearIndex, 456.9);
  assert.equal(res.goldCoinsTotalToman, 910_000_000);
  const expectedCash = Math.round(5_000_000 * (456.9 / 1.108));
  assert.equal(res.indexedCashToman, expectedCash);
  assert.equal(res.combinedTotalToman, expectedCash + 910_000_000);
  assert.equal(res.combinedTotalRial, (expectedCash + 910_000_000) * 10);
});

test('remoteSign payload and signature return tokens roundtrip Persian Unicode cleanly', () => {
  const encoded = encodeRemoteSignPayload({
    trackingCode: 'DSK-1405-9911',
    title: 'قرارداد اجاره مسکونی',
    dateLabel: '۱۴۰۵/۰۲/۱۰',
    partyOneRole: 'موجر',
    partyOneName: 'سارا رضایی',
    partyTwoRole: 'مستاجر',
    partyTwoName: 'محمد کریمی',
    summaryClauses: ['ماده ۱: موضوع اجاره یک واحد مسکونی است.'],
    createdAt: '۱۴۰۵/۰۲/۱۰',
  });
  const decoded = decodeRemoteSignPayload(encoded);
  assert.ok(decoded);
  assert.equal(decoded?.trackingCode, 'DSK-1405-9911');
  assert.equal(decoded?.partyTwoName, 'محمد کریمی');

  const sigToken = encodeSignatureReturnToken('DSK-1405-9911', 'data:image/png;base64,iVBORw0KGgo=');
  const decodedSig = decodeSignatureReturnToken(sigToken);
  assert.deepEqual(decodedSig, {
    trackingCode: 'DSK-1405-9911',
    party2Sig: 'data:image/png;base64,iVBORw0KGgo=',
  });

  const sigTokenWithMobile = encodeSignatureReturnToken(
    'DSK-1405-9911',
    'data:image/png;base64,iVBORw0KGgo=',
    '09123456789'
  );
  assert.deepEqual(decodeSignatureReturnToken(sigTokenWithMobile), {
    trackingCode: 'DSK-1405-9911',
    party2Sig: 'data:image/png;base64,iVBORw0KGgo=',
    party2Mobile: '09123456789',
  });
});

test('V8 deep-link builder and query parser handle articles, templates, and tools cleanly', () => {
  const articleUrl = buildDeskoDeepLink('article', 'real-estate-lease-guide');
  assert.equal(articleUrl, 'https://deskoplus.ir/?article=real-estate-lease-guide');
  assert.deepEqual(parseSearchDeepLink('?article=real-estate-lease-guide'), {
    type: 'article',
    id: 'real-estate-lease-guide',
  });

  const templateUrl = buildDeskoDeepLink('template', 'rental-residential');
  assert.equal(templateUrl, 'https://deskoplus.ir/?template=rental-residential');
  assert.deepEqual(parseSearchDeepLink('?template=rental-residential'), {
    type: 'template',
    id: 'rental-residential',
  });

  const toolUrl = buildDeskoDeepLink('tool', 'mahriyeh');
  assert.equal(toolUrl, 'https://deskoplus.ir/?tool=mahriyeh');
  assert.deepEqual(parseSearchDeepLink('?tool=mahriyeh'), {
    type: 'tool',
    id: 'mahriyeh',
  });

  assert.equal(parseSearchDeepLink(''), null);
});

test('curated stamps, vectors, smart headers, borders, signature blocks, stickers, and lines match 70+ asset inventory', () => {
  assert.equal(STAMP_PRESETS.length, 6);
  assert.ok(LEGAL_VECTOR_PRESETS.length >= 14);
  assert.ok(BUSINESS_VECTOR_PRESETS.length >= 18);
  assert.ok(CIRCULAR_STICKER_PRESETS.length >= 8);
  assert.ok(SMART_HEADER_PRESETS.length >= 8);
  assert.ok(BORDER_FRAME_PRESETS.length >= 4);
  assert.equal(SIGNATURE_BLOCK_PRESETS.length, 4);
  assert.equal(STICKER_PRESETS.length, 6);
  assert.equal(EDITABLE_BOX_PRESETS.length, 4);
  assert.equal(LINE_PRESETS.length, 2);

  const totalAssets =
    STAMP_PRESETS.length +
    LEGAL_VECTOR_PRESETS.length +
    BUSINESS_VECTOR_PRESETS.length +
    CIRCULAR_STICKER_PRESETS.length +
    SMART_HEADER_PRESETS.length +
    BORDER_FRAME_PRESETS.length +
    SIGNATURE_BLOCK_PRESETS.length +
    STICKER_PRESETS.length +
    EDITABLE_BOX_PRESETS.length +
    LINE_PRESETS.length;
  assert.ok(totalAssets >= 70, `Expected >= 70 total studio assets, got ${totalAssets}`);

  const scalesPreset = LEGAL_VECTOR_PRESETS.find((v) => v.id === 'vec-scales-center');
  assert.equal(scalesPreset?.defaultSnap, 'top-center');

  const graphicShapes = new Set(STAMP_PRESETS.map((s) => s.shape));
  for (const requiredShape of [
    'verified-ring',
    'settled-ribbon',
    'truecopy-box',
    'cancelled-diag',
    'urgent-rect',
    'gold-rosette',
  ] as const) {
    assert.ok(graphicShapes.has(requiredShape), `Missing curated ink stamp shape: ${requiredShape}`);
  }

  const boxShapes = new Set(EDITABLE_BOX_PRESETS.map((b) => b.shape));
  for (const requiredBox of ['box-note', 'box-witness', 'box-attachment', 'box-cheque'] as const) {
    assert.ok(boxShapes.has(requiredBox), `Missing editable box preset: ${requiredBox}`);
  }
});

test('popular catalog sorting helpers filter and prioritize isPopular entries cleanly', () => {
  const popularTemplates = filterAndSortTemplates(DEFAULT_TEMPLATES, 'popular', '');
  assert.ok(popularTemplates.length >= 4);
  assert.ok(popularTemplates.every((t) => Boolean(t.isPopular)));

  const allSorted = filterAndSortTemplates(DEFAULT_TEMPLATES, 'all', '');
  assert.equal(Boolean(allSorted[0]?.isPopular), true);

  const sampleTools = [
    { id: 'a', isPopular: false },
    { id: 'b', isPopular: true },
    { id: 'c', isPopular: false },
    { id: 'd', isPopular: true },
  ];
  const sortedTools = filterAndSortPopularItems(sampleTools, 'all');
  assert.deepEqual(
    sortedTools.map((i) => i.id),
    ['b', 'd', 'a', 'c']
  );
  assert.deepEqual(
    filterAndSortPopularItems(sampleTools, 'popular').map((i) => i.id),
    ['b', 'd']
  );
});

test('V8 DOCX builder ignores DeskoPlus platform logo asset and preserves domain attribution', async () => {
  const valid1x1PngDataUrl =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const deskoLogoFakeDataUrl = `${valid1x1PngDataUrl}#photo_2026-12-02`;

  const zip = buildContractDocxArchive({
    title: 'قرارداد تست بدون لوگو پلتفرم',
    trackingCode: 'DSK-1405-77777',
    dateLabel: '۱۴۰۵/۰۳/۰۱',
    tags: ['نسخه رسمی'],
    partyOneRole: 'کارفرما',
    partyOneName: 'شرکت الف',
    partyOneId: '1010101010',
    partyTwoRole: 'پیمانکار',
    partyTwoName: 'شخص ب',
    partyTwoId: '0011223344',
    clauses: ['ماده ۱: تست حذف لوگوی پیش‌فرض پلتفرم.'],
    filename: 'deskoplus-DSK-1405-77777.docx',
    lang: 'fa',
    logoUrl: deskoLogoFakeDataUrl,
  });

  const buf = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  const loaded = await JSZip.loadAsync(buf);
  assert.equal(loaded.file('word/media/image1.png'), null, 'DeskoPlus platform logo must not be embedded');

  const docXml = await loaded.file('word/document.xml')!.async('string');
  assert.ok(docXml.includes('سند رسمی تنظیم شده در'), 'Expected subtle Persian attribution text');
  assert.ok(docXml.includes('deskoplus.ir'), 'Expected deskoplus.ir attribution text');
});

test('subscription expiration engine auto-downgrades expired Pro/Ultra accounts and computes remaining days', () => {
  const now = Date.parse('2026-06-01T12:00:00.000Z');
  const activeAccount = {
    phoneOrEmail: '09123456789',
    fullName: 'Test User',
    plan: 'ultra' as const,
    planStartedAt: '2026-05-01T12:00:00.000Z',
    planDurationDays: 90 as const,
    planExpiresAt: '2026-07-30T12:00:00.000Z',
    unlockedDocIds: [],
    savedDocs: [],
  };

  assert.equal(getRemainingPlanDays(activeAccount, now), 59);
  const notExpired = enforceSubscriptionExpiration(activeAccount, now);
  assert.equal(notExpired.expiredFrom, undefined);
  assert.equal(notExpired.user?.plan, 'ultra');

  const pastNow = Date.parse('2026-08-05T12:00:00.000Z');
  assert.equal(getRemainingPlanDays(activeAccount, pastNow), 0);
  const expired = enforceSubscriptionExpiration(activeAccount, pastNow);
  assert.equal(expired.expiredFrom, 'ultra');
  assert.equal(expired.user?.plan, 'free');
});

test('resume templates and ATS readiness scorer evaluate completeness deterministically', () => {
  assert.equal(RESUME_TEMPLATES.length, 10);
  assert.equal(RESUME_TEMPLATES.filter((t) => t.isVip).length, 5);
  assert.equal(DEFAULT_RESUME_FA.qrEnabled, false);
  assert.equal(DEFAULT_RESUME_EN.qrEnabled, false);
  assert.ok(DEFAULT_RESUME_FA.courses.length >= 1);
  assert.ok(DEFAULT_RESUME_FA.projects.length >= 1);
  assert.ok(Object.keys(DEFAULT_RESUME_FA.skillLevels).length >= 4);

  // Legacy template IDs resolve cleanly without crashing or dropping styling
  assert.equal(findResumeTemplate('modern-navy').id, 'creative-turquoise-navy');
  assert.equal(findResumeTemplate('unknown-id').id, RESUME_TEMPLATES[0].id);

  // normalizeResumeData provides defaults while respecting custom paper sizes/orientation
  const normalized = normalizeResumeData({
    templateId: 'modern-navy',
    paperSize: 'A3',
    orientation: 'landscape',
    photoShape: 'diamond',
  });
  assert.equal(normalized.templateId, 'creative-turquoise-navy');
  assert.equal(normalized.paperSize, 'A3');
  assert.equal(normalized.orientation, 'landscape');
  assert.equal(normalized.photoShape, 'diamond');
  assert.equal(normalized.qrEnabled, false);

  const faResult = computeResumeAtsScore(DEFAULT_RESUME_FA, 'fa');
  assert.ok(faResult.score >= 85 && faResult.score <= 100);

  const enResult = computeResumeAtsScore(DEFAULT_RESUME_EN, 'en');
  assert.ok(enResult.score >= 85 && enResult.score <= 100);

  const emptyResult = computeResumeAtsScore(
    {
      ...DEFAULT_RESUME_EN,
      fullName: '',
      email: '',
      phone: '',
      summary: '',
      experiences: [],
      education: [],
      skills: [],
      courses: [],
      projects: [],
    },
    'en'
  );
  assert.ok(emptyResult.score < 20);
  assert.ok(emptyResult.tips.length >= 2);
});

test('client-side QR SVG matrix generator produces crisp offline vector paths', () => {
  const matrix = buildQrSvgMatrix('https://deskoplus.ir/portfolio/parsa');
  assert.ok(matrix.size >= 25);
  assert.ok(matrix.path.startsWith('M'));
  assert.ok(matrix.path.includes('h1v1h-1z'));

  const fallbackMatrix = buildQrSvgMatrix('');
  assert.ok(fallbackMatrix.size >= 25);
  assert.ok(fallbackMatrix.path.length > 20);
});

test('DOCX builder emits smart header callout, pgBorders frame, line dividers, and extra signature boxes', async () => {
  const zip = buildContractDocxArchive({
    title: 'قرارداد طراحی وب و سئو',
    trackingCode: 'DSK-1405-88888',
    dateLabel: '۱۴۰۵/۰۴/۱۰',
    tags: ['فریلنسری'],
    partyOneRole: 'کارفرما',
    partyOneName: 'استودیو آلفا',
    partyOneId: '1010101010',
    partyTwoRole: 'مجری',
    partyTwoName: 'رضا کریمی',
    partyTwoId: '0011223344',
    clauses: ['ماده ۱: تحویل وب‌سایت مطابق جدول مراحل انجام می‌شود.'],
    filename: 'deskoplus-DSK-1405-88888.docx',
    lang: 'fa',
    smartHeaderPreset: 'legal_scales',
    smartFramePreset: 'luxury_gold',
    watermarkConfig: {
      enabled: true,
      text: 'نسخه محرمانه',
      mode: 'diagonal',
      opacity: 0.2,
      rotation: -30,
    },
    lineLayers: [
      {
        id: 'l1',
        style: 'dashed',
        color: '#0F1E3D',
        x: 50,
        y: 50,
        widthPct: 45,
        thicknessPx: 2,
        rotation: 0,
      },
    ],
    extraSignatureBoxes: [{ id: 's1', label: 'ناظر فنی پروژه', sublabel: 'تأییدیه مرحله نهایی' }],
  });

  const buf = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  const loaded = await JSZip.loadAsync(buf);
  const docXml = await loaded.file('word/document.xml')!.async('string');

  assert.ok(docXml.includes('بسمه تعالی'), 'Expected legal_scales smart header callout');
  assert.ok(docXml.includes('<w:pgBorders'), 'Expected luxury_gold pgBorders frame');
  assert.ok(docXml.includes('<w:pBdr>'), 'Expected line divider paragraph border');
  assert.ok(docXml.includes('ناظر فنی پروژه'), 'Expected extra signature box label');
  assert.ok(docXml.includes('نسخه محرمانه'), 'Expected watermark header notice');
});

test('DOCX builder emits notary_ornate double border and new realestate_agency / certificate_award smart headers', async () => {
  const zipRe = buildContractDocxArchive({
    title: 'مبایعه‌نامه ملک مسکونی',
    trackingCode: 'DSK-1405-90123',
    dateLabel: '۱۴۰۵/۰۵/۱۲',
    tags: ['املاک'],
    partyOneRole: 'فروشنده',
    partyOneName: 'اکبر تهرانی',
    partyOneId: '0011223344',
    partyTwoRole: 'خریدار',
    partyTwoName: 'مینا کاظمی',
    partyTwoId: '0055667788',
    clauses: ['ماده ۱: انتقال مالکیت رسمی طبق توافق انجام می‌شود.'],
    filename: 'deskoplus-DSK-1405-90123.docx',
    lang: 'fa',
    smartHeaderPreset: 'realestate_agency',
    smartFramePreset: 'notary_ornate',
  });
  const loadedRe = await JSZip.loadAsync(
    await zipRe.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
  );
  const xmlRe = await loadedRe.file('word/document.xml')!.async('string');
  assert.ok(xmlRe.includes('مبایعه‌نامه و اجاره‌نامه تخصصی املاک'));
  assert.ok(xmlRe.includes('<w:pgBorders') && xmlRe.includes('w:val="double"'));

  const zipCert = buildContractDocxArchive({
    title: 'Certificate of Excellence',
    trackingCode: 'DSK-2026-99001',
    dateLabel: '2026/08/10',
    tags: ['Award'],
    partyOneRole: 'Issuer',
    partyOneName: 'DeskoPlus Guild',
    partyOneId: '101010',
    partyTwoRole: 'Recipient',
    partyTwoName: 'Nima Azizi',
    partyTwoId: '202020',
    clauses: ['Granted in recognition of outstanding leadership.'],
    filename: 'deskoplus-cert.docx',
    lang: 'en',
    smartHeaderPreset: 'certificate_award',
  });
  const loadedCert = await JSZip.loadAsync(
    await zipCert.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
  );
  const xmlCert = await loadedCert.file('word/document.xml')!.async('string');
  assert.ok(xmlCert.includes('OFFICIAL CERTIFICATE &amp; MERIT AWARD'));
});

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => (map.has(k) ? map.get(k)! : null),
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
  };
}

test('phone-only account DB persists plan, archive docs & tracking codes across sign-out and auto-expires past due dates', () => {
  const store = createMemoryStorage();
  const baseNow = Date.parse('2026-05-01T10:00:00.000Z');

  // Validates strict Iranian phone normalization and rejects emails / malformed inputs
  assert.equal(normalizeIranianPhone('۰۹۱۲-۳۴۵-۶۷۸۹'), '09123456789');
  assert.equal(normalizeIranianPhone('+989123456789'), '09123456789');
  assert.equal(isValidIranianPhone('09123456789'), true);
  assert.equal(isValidIranianPhone('user@deskoplus.ir'), false);
  assert.equal(isValidIranianPhone('0912345'), false);
  assert.throws(() => loginWithPhone('user@deskoplus.ir', { storage: store, nowMs: baseNow }));

  // First login registers phone in deskoplus_users_db and sets deskoplus_active_phone
  const loginRes = loginWithPhone('۰۹۱۲۱۱۱۲۲۳۳', { storage: store, nowMs: baseNow, fullName: 'مریم رضایی' });
  assert.equal(loginRes.record.phone, '09121112233');
  assert.equal(loginRes.record.plan, 'free');
  assert.equal(store.getItem(DESKO_ACTIVE_PHONE_KEY), '09121112233');
  assert.ok(store.getItem(DESKO_USERS_DB_KEY)?.includes('09121112233'));

  // Upgrade to Ultra 90d and sync archive doc + tracking code
  const upgraded = updateUserPlanInDb('09121112233', 'ultra', 3, { storage: store, nowMs: baseNow });
  assert.equal(upgraded.plan, 'ultra');
  assert.equal(upgraded.planDurationMonths, 3);

  syncUserArchiveDocInDb(
    '09121112233',
    {
      id: 'doc-test-1',
      templateId: 'rent-residential',
      trackingCode: 'DSK-1405-55555',
      title: 'قرارداد تست',
      createdAt: '۱۴۰۵/۰۲/۱۱',
      savedAtIso: new Date(baseNow).toISOString(),
      expiresAtIso: new Date(baseNow + 7 * 86400_000).toISOString(),
      isPermanent: false,
      values: { partyOneName: 'الف', partyTwoName: 'ب' },
      clauses: ['ماده ۱: تست'],
    },
    {
      trackingCode: 'DSK-1405-55555',
      title: 'قرارداد تست',
      dateDisplay: '۱۴۰۵/۰۲/۱۱',
      party1Summary: 'الف',
      party2Summary: 'ب',
      issuedAtIso: new Date(baseNow).toISOString(),
    },
    store
  );

  // Logout removes ONLY active phone pointer; DB remains intact
  logoutActiveUser(store);
  assert.equal(store.getItem(DESKO_ACTIVE_PHONE_KEY), null);
  assert.ok(store.getItem(DESKO_USERS_DB_KEY)?.includes('DSK-1405-55555'));
  assert.equal(getActiveUserFromDb(store, baseNow).record, null);

  // Re-login restores Ultra plan, saved doc, and tracking code immediately
  const relogin = loginWithPhone('09121112233', { storage: store, nowMs: baseNow + 3600_000 });
  assert.equal(relogin.record.plan, 'ultra');
  assert.equal(relogin.record.archiveDocuments.length, 1);
  assert.equal(relogin.record.trackingCodes[0]?.trackingCode, 'DSK-1405-55555');

  // Strict timestamp expiration auto-downgrades past planExpiresAt
  const after95Days = baseNow + 95 * 24 * 60 * 60 * 1000;
  const expCheck = enforceRecordExpiration(relogin.record, after95Days);
  assert.equal(expCheck.expiredFrom, 'ultra');
  assert.equal(expCheck.record.plan, 'free');

  const activeAfterExpiry = getActiveUserFromDb(store, after95Days);
  assert.equal(activeAfterExpiry.expiredFrom, 'ultra');
  assert.equal(activeAfterExpiry.record?.plan, 'free');

  // Admin resume quota reset clears monthly count
  const withQuota = updateUserPlanInDb('09121112233', 'pro', 1, { storage: store, nowMs: after95Days });
  assert.equal(withQuota.plan, 'pro');
  const resetQuota = resetUserResumeQuotaInDb('09121112233', store, after95Days);
  assert.equal(resetQuota?.monthlyResumeCount, 0);
});

test('unified stamps, smart headers, and border frames span Free, Pro, and Ultra tiers cleanly', () => {
  const inkTiers = new Set(STAMP_PRESETS.map((s) => s.tier));
  assert.ok(inkTiers.has('free') && inkTiers.has('pro') && inkTiers.has('ultra'));

  const headerTiers = new Set(SMART_HEADER_PRESETS.map((h) => h.tier));
  assert.ok(headerTiers.has('free') && headerTiers.has('pro') && headerTiers.has('ultra'));

  const frameTiers = new Set(BORDER_FRAME_PRESETS.map((f) => f.tier));
  assert.ok(frameTiers.has('free') && frameTiers.has('pro') && frameTiers.has('ultra'));
});

test('interactive watermark scale and coordinates pass safely through DOCX archive builder', async () => {
  const zip = buildContractDocxArchive({
    title: 'قرارداد با واترمارک تعاملی',
    trackingCode: 'DSK-1405-61111',
    dateLabel: '۱۴۰۵/۰۵/۲۰',
    tags: ['محرمانه'],
    partyOneRole: 'کارفرما',
    partyOneName: 'شرکت تست',
    partyOneId: '1010101010',
    partyTwoRole: 'مجری',
    partyTwoName: 'سارا محمدی',
    partyTwoId: '0022334455',
    clauses: ['ماده ۱: تنظیم با واترمارک قابل تنظیم.'],
    filename: 'deskoplus-wm.docx',
    lang: 'fa',
    watermarkConfig: {
      enabled: true,
      text: 'نسخه اختصاصی',
      mode: 'corner',
      opacity: 0.25,
      rotation: -18,
      scale: 1.45,
      x: 42,
      y: 55,
    },
  });
  const buf = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  const loaded = await JSZip.loadAsync(buf);
  const xml = await loaded.file('word/document.xml')!.async('string');
  assert.ok(xml.includes('نسخه اختصاصی'));
});

test('Resume, Receipt, and Invoice DOCX builders emit valid RTL/LTR OOXML archives and handle Persian filenames safely', async () => {
  // Pure Persian filename with extension safely falls back to valid ASCII filename
  const pureFaName = makeSafeAsciiFilename('رزومه-شخصی.pdf', '.pdf');
  assert.ok(/^deskoplus-document-\d+\.pdf$/.test(pureFaName), `Unexpected filename: ${pureFaName}`);

  // 1. Resume DOCX (Persian RTL)
  const resumeZip = buildResumeDocxArchive(DEFAULT_RESUME_FA);
  const resumeBuf = await resumeZip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  assert.ok(resumeBuf.byteLength > 1500);
  const loadedResume = await JSZip.loadAsync(resumeBuf);
  for (const [key, entry] of Object.entries(loadedResume.files)) {
    assert.ok(!entry.dir && !key.endsWith('/'), `unexpected ZIP dir entry in resume docx: ${key}`);
  }
  const resumeXml = await loadedResume.file('word/document.xml')!.async('string');
  assert.ok(resumeXml.includes('<w:bidi/>'));
  assert.ok(resumeXml.includes('<w:rtl/>'));
  assert.ok(resumeXml.includes(DEFAULT_RESUME_FA.fullName));
  assert.ok(resumeXml.includes('سوابق شغلی'));

  // 2. Receipt DOCX (Persian RTL with itemized rows)
  const receiptZip = buildReceiptDocxArchive({
    payer: 'رضا محمدی',
    receiver: 'استودیو طراحی آوا',
    amountToman: 25000000,
    amountWords: 'بیست و پنج میلیون تومان',
    reason: 'تسویه قرارداد طراحی',
    date: '۱۴۰۵/۰۲/۱۰',
    method: 'شبا',
    refCode: 'TR-998811',
    items: [{ title: 'مرحله اول طراحی', amountToman: 25000000 }],
    lang: 'fa',
    filename: 'deskoplus-receipt.docx',
  });
  const receiptBuf = await receiptZip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  assert.ok(receiptBuf.byteLength > 1400);
  const loadedReceipt = await JSZip.loadAsync(receiptBuf);
  const receiptXml = await loadedReceipt.file('word/document.xml')!.async('string');
  assert.ok(receiptXml.includes('<w:bidi/>'));
  assert.ok(receiptXml.includes('TR-998811'));
  assert.ok(receiptXml.includes('مرحله اول طراحی'));

  // 3. Invoice DOCX (English LTR with discount & VAT)
  const invoiceZip = buildInvoiceDocxArchive({
    sellerName: 'DeskoPlus Studio',
    buyerName: 'Pars Co.',
    vatPercent: 10,
    subtotal: 20000000,
    discountTotal: 2000000,
    vatAmount: 1800000,
    grandTotal: 19800000,
    milestoneNote: '50% upfront',
    items: [{ title: 'Web Platform', quantity: 1, unitPriceToman: 20000000, discountToman: 2000000 }],
    lang: 'en',
    filename: 'deskoplus-invoice.docx',
  });
  const invoiceBuf = await invoiceZip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  assert.ok(invoiceBuf.byteLength > 1400);
  const loadedInvoice = await JSZip.loadAsync(invoiceBuf);
  const invoiceXml = await loadedInvoice.file('word/document.xml')!.async('string');
  assert.ok(!invoiceXml.includes('<w:bidi/>'));
  assert.ok(invoiceXml.includes('Pars Co.'));
  assert.ok(invoiceXml.includes('50% upfront'));
});


