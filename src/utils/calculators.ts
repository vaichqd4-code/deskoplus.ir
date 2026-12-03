export interface RealEstateCommissionResult {
  baseCommissionPerParty: number;
  vatPerParty: number;
  totalPerParty: number;
  totalBothParties: number;
}

/**
 * Standard Iranian real-estate union commission rules:
 * - Sale: 0.25% of transaction price per party (each side pays 0.25%) + 10% VAT on commission
 * - Rent: 25% of 1 month's equivalent rent per party (where deposit converts at rate, default 30M = 1M rent) + 10% VAT
 */
export function calculateRealEstateCommission(params: {
  dealType: 'sale' | 'rent';
  salePriceToman?: number;
  depositToman?: number;
  monthlyRentToman?: number;
  conversionRatePerMillion?: number;
  vatRate?: number;
}): RealEstateCommissionResult {
  const vatRate = params.vatRate ?? 0.1;

  if (params.dealType === 'sale') {
    const price = Math.max(0, params.salePriceToman ?? 0);
    const baseCommissionPerParty = Math.round(price * 0.0025);
    const vatPerParty = Math.round(baseCommissionPerParty * vatRate);
    const totalPerParty = baseCommissionPerParty + vatPerParty;
    return {
      baseCommissionPerParty,
      vatPerParty,
      totalPerParty,
      totalBothParties: totalPerParty * 2,
    };
  }

  const deposit = Math.max(0, params.depositToman ?? 0);
  const monthlyRent = Math.max(0, params.monthlyRentToman ?? 0);
  const ratio = Math.max(1, params.conversionRatePerMillion ?? 30);
  const equivalentMonthlyRent = monthlyRent + deposit / ratio;
  const baseCommissionPerParty = Math.round(equivalentMonthlyRent * 0.25);
  const vatPerParty = Math.round(baseCommissionPerParty * vatRate);
  const totalPerParty = baseCommissionPerParty + vatPerParty;

  return {
    baseCommissionPerParty,
    vatPerParty,
    totalPerParty,
    totalBothParties: totalPerParty * 2,
  };
}

export function convertDepositAndRent(params: {
  baseDepositToman: number;
  baseRentToman: number;
  targetDepositToman?: number;
  targetRentToman?: number;
  ratio?: number;
}): { depositToman: number; monthlyRentToman: number } {
  const ratio = Math.max(1, params.ratio ?? 30);
  const totalEquivalentDeposit =
    Math.max(0, params.baseDepositToman) + Math.max(0, params.baseRentToman) * ratio;

  if (params.targetDepositToman !== undefined) {
    const clampedDeposit = Math.min(totalEquivalentDeposit, Math.max(0, params.targetDepositToman));
    const remainingDeposit = totalEquivalentDeposit - clampedDeposit;
    return {
      depositToman: Math.round(clampedDeposit),
      monthlyRentToman: Math.round(remainingDeposit / ratio),
    };
  }

  if (params.targetRentToman !== undefined) {
    const maxRent = totalEquivalentDeposit / ratio;
    const clampedRent = Math.min(maxRent, Math.max(0, params.targetRentToman));
    const remainingDeposit = totalEquivalentDeposit - clampedRent * ratio;
    return {
      depositToman: Math.round(remainingDeposit),
      monthlyRentToman: Math.round(clampedRent),
    };
  }

  return {
    depositToman: Math.round(params.baseDepositToman),
    monthlyRentToman: Math.round(params.baseRentToman),
  };
}

export interface LoanCalculationResult {
  monthlyInstallment: number;
  totalRepayment: number;
  totalInterest: number;
  latePenaltyAmount: number;
}

export function calculateLoanAndPenalty(params: {
  principalToman: number;
  annualInterestPercent: number;
  months: number;
  delayDays?: number;
  dailyPenaltyRatePercent?: number;
}): LoanCalculationResult {
  const principal = Math.max(0, params.principalToman);
  const months = Math.max(1, Math.round(params.months));
  const annualRate = Math.max(0, params.annualInterestPercent);
  const monthlyRate = annualRate / 100 / 12;

  let monthlyInstallment = 0;
  if (monthlyRate === 0) {
    monthlyInstallment = Math.round(principal / months);
  } else {
    const factor = Math.pow(1 + monthlyRate, months);
    monthlyInstallment = Math.round((principal * (monthlyRate * factor)) / (factor - 1));
  }

  const totalRepayment = monthlyInstallment * months;
  const totalInterest = Math.max(0, totalRepayment - principal);

  const delayDays = Math.max(0, params.delayDays ?? 0);
  const dailyPenaltyRate = Math.max(0, params.dailyPenaltyRatePercent ?? 0.08) / 100;
  const latePenaltyAmount = Math.round(principal * dailyPenaltyRate * delayDays);

  return {
    monthlyInstallment,
    totalRepayment,
    totalInterest,
    latePenaltyAmount,
  };
}

export interface SalaryBenefitsResult {
  grossMonthlySalary: number;
  estimatedInsuranceWorkerShare: number;
  netMonthlySalary: number;
  annualEidBonus: number;
  annualSeverance: number;
  totalYearEndBenefit: number;
}

export function calculateSalaryAndBenefits(params: {
  baseMonthlySalaryToman: number;
  housingAllowanceToman: number;
  groceryAllowanceToman: number;
  childrenCount: number;
  childAllowancePerChildToman: number;
  monthsWorkedInYear: number;
  yearsOfService: number;
  includeInsuranceDeduction: boolean;
}): SalaryBenefitsResult {
  const base = Math.max(0, params.baseMonthlySalaryToman);
  const housing = Math.max(0, params.housingAllowanceToman);
  const grocery = Math.max(0, params.groceryAllowanceToman);
  const childSupport =
    Math.max(0, params.childrenCount) * Math.max(0, params.childAllowancePerChildToman);

  const grossMonthlySalary = Math.round(base + housing + grocery + childSupport);
  const estimatedInsuranceWorkerShare = params.includeInsuranceDeduction
    ? Math.round(grossMonthlySalary * 0.07)
    : 0;
  const netMonthlySalary = Math.max(0, grossMonthlySalary - estimatedInsuranceWorkerShare);

  const monthsWorked = Math.min(12, Math.max(0, params.monthsWorkedInYear));
  const annualEidBonus = Math.round((base * 2 * monthsWorked) / 12);
  const years = Math.max(0, params.yearsOfService);
  const annualSeverance = Math.round(base * years);

  return {
    grossMonthlySalary,
    estimatedInsuranceWorkerShare,
    netMonthlySalary,
    annualEidBonus,
    annualSeverance,
    totalYearEndBenefit: annualEidBonus + annualSeverance,
  };
}

/**
 * Central Bank of Iran Annual Consumer Price Index (CPI) normalized on base 1400 = 100
 * covering Solar Hijri years 1360 through 1405 for official cash Mahriyeh indexation.
 */
export const CENTRAL_BANK_CPI_INDEX: Record<number, number> = {
  1360: 0.056,
  1361: 0.067,
  1362: 0.078,
  1363: 0.086,
  1364: 0.092,
  1365: 0.114,
  1366: 0.146,
  1367: 0.188,
  1368: 0.221,
  1369: 0.241,
  1370: 0.291,
  1371: 0.362,
  1372: 0.445,
  1373: 0.602,
  1374: 0.899,
  1375: 1.108,
  1376: 1.300,
  1377: 1.535,
  1378: 1.844,
  1379: 2.076,
  1380: 2.313,
  1381: 2.679,
  1382: 3.097,
  1383: 3.568,
  1384: 3.939,
  1385: 4.408,
  1386: 5.219,
  1387: 6.545,
  1388: 7.252,
  1389: 8.151,
  1390: 9.904,
  1391: 12.925,
  1392: 17.410,
  1393: 20.126,
  1394: 22.521,
  1395: 24.548,
  1396: 26.904,
  1397: 35.298,
  1398: 49.841,
  1399: 68.332,
  1400: 100.000,
  1401: 146.500,
  1402: 205.100,
  1403: 274.800,
  1404: 365.500,
  1405: 456.900,
};

export interface MahriyehCalculationResult {
  marriageYearIndex: number;
  targetYearIndex: number;
  indexMultiplier: number;
  indexedCashToman: number;
  goldCoinsTotalToman: number;
  combinedTotalToman: number;
  combinedTotalRial: number;
}

export function calculateMahriyeh(params: {
  marriageYear: number;
  targetYear: number;
  cashAmountToman: number;
  coinCount: number;
  coinUnitPriceToman: number;
}): MahriyehCalculationResult {
  const mYear = Math.min(1405, Math.max(1360, Math.round(params.marriageYear)));
  const tYear = Math.min(1405, Math.max(1360, Math.round(params.targetYear)));

  const marriageYearIndex = CENTRAL_BANK_CPI_INDEX[mYear] ?? 1;
  const targetYearIndex = CENTRAL_BANK_CPI_INDEX[tYear] ?? 1;
  const indexMultiplier =
    marriageYearIndex > 0 ? targetYearIndex / marriageYearIndex : 1;

  const cashBase = Math.max(0, params.cashAmountToman);
  const indexedCashToman = Math.round(cashBase * indexMultiplier);

  const coins = Math.max(0, params.coinCount);
  const coinPrice = Math.max(0, params.coinUnitPriceToman);
  const goldCoinsTotalToman = Math.round(coins * coinPrice);

  const combinedTotalToman = indexedCashToman + goldCoinsTotalToman;
  const combinedTotalRial = combinedTotalToman * 10;

  return {
    marriageYearIndex,
    targetYearIndex,
    indexMultiplier,
    indexedCashToman,
    goldCoinsTotalToman,
    combinedTotalToman,
    combinedTotalRial,
  };
}

export interface InvoiceLineItem {
  id: string;
  title: string;
  quantity: number;
  unitPriceToman: number;
  discountToman: number;
}

export interface InvoiceTotalsResult {
  subtotal: number;
  totalItemDiscounts: number;
  extraDiscount: number;
  taxableAmount: number;
  vatAmount: number;
  grandTotal: number;
}

export function calculateInvoiceTotals(
  items: InvoiceLineItem[],
  vatPercent = 10,
  extraDiscountToman = 0
): InvoiceTotalsResult {
  let subtotal = 0;
  let totalItemDiscounts = 0;

  for (const item of items) {
    const qty = Math.max(0, item.quantity);
    const price = Math.max(0, item.unitPriceToman);
    const lineGross = qty * price;
    const itemDiscount = Math.min(lineGross, Math.max(0, item.discountToman));
    subtotal += lineGross;
    totalItemDiscounts += itemDiscount;
  }

  const afterItemDiscounts = Math.max(0, subtotal - totalItemDiscounts);
  const extraDiscount = Math.min(afterItemDiscounts, Math.max(0, extraDiscountToman));
  const taxableAmount = Math.max(0, afterItemDiscounts - extraDiscount);
  const vatAmount = Math.round(taxableAmount * (Math.max(0, vatPercent) / 100));
  const grandTotal = taxableAmount + vatAmount;

  return {
    subtotal,
    totalItemDiscounts,
    extraDiscount,
    taxableAmount,
    vatAmount,
    grandTotal,
  };
}

export interface RentalIncomeTaxResult {
  annualGrossRentToman: number;
  statutoryExempt25Percent: number;
  annualTaxableIncomeToman: number;
  estimatedAnnualTaxToman: number;
  estimatedMonthlyTaxToman: number;
}

/**
 * Estimates Iranian annual rental income tax (مالیات بر درآمد اجاره املاک):
 * 25% of annual rent is statutorily exempt for maintenance; the remaining 75%
 * is taxed progressively (15% / 20% / 25% brackets under Direct Taxation Act Art. 131).
 */
export function calculateRentalIncomeTax(params: {
  monthlyRentToman: number;
  monthsRented?: number;
  isIndividualLandlord?: boolean;
}): RentalIncomeTaxResult {
  const monthly = Math.max(0, params.monthlyRentToman);
  const months = Math.min(12, Math.max(1, Math.round(params.monthsRented ?? 12)));
  const annualGrossRentToman = Math.round(monthly * months);
  const statutoryExempt25Percent = Math.round(annualGrossRentToman * 0.25);
  const annualTaxableIncomeToman = Math.max(0, annualGrossRentToman - statutoryExempt25Percent);

  let tax = 0;
  if (params.isIndividualLandlord === false) {
    tax = Math.round(annualTaxableIncomeToman * 0.25);
  } else {
    // Direct Taxation Act Art. 131 brackets (normalized in Toman for 1405 estimates)
    const bracket1Limit = 300_000_000;
    const bracket2Limit = 400_000_000;
    if (annualTaxableIncomeToman <= bracket1Limit) {
      tax = annualTaxableIncomeToman * 0.15;
    } else if (annualTaxableIncomeToman <= bracket2Limit) {
      tax = bracket1Limit * 0.15 + (annualTaxableIncomeToman - bracket1Limit) * 0.2;
    } else {
      tax =
        bracket1Limit * 0.15 +
        (bracket2Limit - bracket1Limit) * 0.2 +
        (annualTaxableIncomeToman - bracket2Limit) * 0.25;
    }
  }

  const estimatedAnnualTaxToman = Math.round(tax);
  const estimatedMonthlyTaxToman = Math.round(estimatedAnnualTaxToman / months);

  return {
    annualGrossRentToman,
    statutoryExempt25Percent,
    annualTaxableIncomeToman,
    estimatedAnnualTaxToman,
    estimatedMonthlyTaxToman,
  };
}

export interface CarTransfer1405Result {
  transferTaxToman: number;
  plateAndGreenCardToman: number;
  notaryPoaToman: number;
  notaryDeedFeeToman: number;
  finesAndTollsToman: number;
  sellerShareToman: number;
  buyerShareToman: number;
  grandTotalToman: number;
}

export const CAR_TRANSFER_1405_DEFAULTS = {
  plateReplacementAndGreenCardToman: 2_000_000,
  notaryPoaToman: 825_000,
  sakhahResidenceFeeToman: 120_000,
};

export function calculateCarTransfer1405(params: {
  vehiclePriceToman: number;
  taxRatePercent: number;
  plateReplacementToman?: number;
  includeNotaryPoa?: boolean;
  notaryPoaToman?: number;
  includeOptionalDeed?: boolean;
  notaryDeedFeeToman?: number;
  finesAndTollsToman?: number;
  splitNotaryDeedHalf?: boolean;
}): CarTransfer1405Result {
  const price = Math.max(0, params.vehiclePriceToman);
  const taxRate = Math.max(0, params.taxRatePercent);
  const transferTaxToman = Math.round(price * (taxRate / 100));
  const plateAndGreenCardToman = Math.max(
    0,
    params.plateReplacementToman ?? CAR_TRANSFER_1405_DEFAULTS.plateReplacementAndGreenCardToman
  );
  const notaryPoaToman = params.includeNotaryPoa
    ? Math.max(0, params.notaryPoaToman ?? CAR_TRANSFER_1405_DEFAULTS.notaryPoaToman)
    : 0;
  const notaryDeedFeeToman = params.includeOptionalDeed
    ? Math.max(0, params.notaryDeedFeeToman ?? 0)
    : 0;
  const finesAndTollsToman = Math.max(0, params.finesAndTollsToman ?? 0);

  const deedHalfSeller = params.splitNotaryDeedHalf ? Math.round(notaryDeedFeeToman / 2) : 0;
  const deedHalfBuyer = params.splitNotaryDeedHalf
    ? notaryDeedFeeToman - deedHalfSeller
    : notaryDeedFeeToman;

  // Customary Iranian vehicle transfer allocation: Seller pays transfer tax + fines/tolls (+ POA if granted), Buyer pays plate replacement & green card (+ notary deed)
  const sellerShareToman = transferTaxToman + finesAndTollsToman + notaryPoaToman + deedHalfSeller;
  const buyerShareToman = plateAndGreenCardToman + deedHalfBuyer;
  const grandTotalToman = sellerShareToman + buyerShareToman;

  return {
    transferTaxToman,
    plateAndGreenCardToman,
    notaryPoaToman,
    notaryDeedFeeToman,
    finesAndTollsToman,
    sellerShareToman,
    buyerShareToman,
    grandTotalToman,
  };
}

export const DIYEH_1405_OFFICIAL_RATES = {
  regularToman: 2_100_000_000,
  haramToman: 2_800_000_000,
};

export interface Diyeh1405Result {
  baseFullDiyehToman: number;
  appliedPercentage: number;
  diyehAmountToman: number;
  diyehAmountRial: number;
  remainingFullBalanceToman: number;
}

export function calculateDiyeh1405(params: {
  monthType: 'regular' | 'haram';
  customBaseFullDiyehToman?: number;
  percentage: number;
}): Diyeh1405Result {
  const defaultBase =
    params.monthType === 'haram'
      ? DIYEH_1405_OFFICIAL_RATES.haramToman
      : DIYEH_1405_OFFICIAL_RATES.regularToman;
  const baseFullDiyehToman = Math.max(0, params.customBaseFullDiyehToman ?? defaultBase);
  const appliedPercentage = Math.min(200, Math.max(0, params.percentage));
  const diyehAmountToman = Math.round(baseFullDiyehToman * (appliedPercentage / 100));
  const diyehAmountRial = diyehAmountToman * 10;
  const remainingFullBalanceToman = Math.max(0, baseFullDiyehToman - diyehAmountToman);

  return {
    baseFullDiyehToman,
    appliedPercentage,
    diyehAmountToman,
    diyehAmountRial,
    remainingFullBalanceToman,
  };
}

