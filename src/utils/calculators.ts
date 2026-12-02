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
  conversionRatePerMillion?: number; // default: 30,000,000 Toman deposit = 1,000,000 Toman rent -> ratio 30
  vatRate?: number; // default 0.10 (10%)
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
  ratio?: number; // 30 means 30M deposit = 1M monthly rent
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
  dailyPenaltyRatePercent?: number; // e.g., 0.1% per day or legal delay index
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
  annualEidBonus: number; // عیدی
  annualSeverance: number; // سنوات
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
  const childSupport = Math.max(0, params.childrenCount) * Math.max(0, params.childAllowancePerChildToman);

  const grossMonthlySalary = Math.round(base + housing + grocery + childSupport);
  const estimatedInsuranceWorkerShare = params.includeInsuranceDeduction
    ? Math.round(grossMonthlySalary * 0.07)
    : 0;
  const netMonthlySalary = Math.max(0, grossMonthlySalary - estimatedInsuranceWorkerShare);

  const monthsWorked = Math.min(12, Math.max(0, params.monthsWorkedInYear));
  // Standard labor law Eid bonus = 2 months of base salary (pro-rated for months worked), capped at 3x min base
  const annualEidBonus = Math.round((base * 2 * monthsWorked) / 12);
  // Severance = 1 month base salary per year of service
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
