import { TAX_BRACKETS, MEDICARE_LEVY_RATE } from './constants';
import type { TaxSummary, Income, Expense, Settings } from '@/types';

/**
 * Calculate income tax based on Australian resident tax brackets (FY 2024-25+)
 */
export function calculateIncomeTax(taxableIncome: number): number {
  if (taxableIncome <= 0) return 0;
  
  for (const bracket of TAX_BRACKETS) {
    if (taxableIncome <= bracket.max) {
      return bracket.base + (taxableIncome - bracket.min + 1) * bracket.rate;
    }
  }
  
  // Should not reach here, but handle edge case
  const last = TAX_BRACKETS[TAX_BRACKETS.length - 1];
  return last.base + (taxableIncome - last.min + 1) * last.rate;
}

/**
 * Calculate Medicare Levy
 * Standard: 2% of taxable income
 * Partial exemption: 2% × (days not exempt / 365)
 */
export function calculateMedicareLevy(
  taxableIncome: number,
  exempt: boolean,
  daysNotExempt: number = 365
): number {
  if (exempt || taxableIncome <= 0) return 0;
  
  const proportion = Math.min(daysNotExempt, 365) / 365;
  return taxableIncome * MEDICARE_LEVY_RATE * proportion;
}

/**
 * Calculate full tax summary for a financial year
 */
export function calculateTaxSummary(
  incomes: Income[],
  expenses: Expense[],
  settings: Settings
): TaxSummary {
  // Calculate total gross income
  const grossIncome = incomes.reduce((sum, inc) => sum + inc.grossAmount, 0);
  
  // Calculate total franking credits
  const frankingCredits = incomes.reduce((sum, inc) => sum + (inc.frankingCredits || 0), 0);
  
  // Calculate total tax withheld
  const taxWithheld = incomes.reduce((sum, inc) => sum + inc.taxWithheld, 0);
  
  // Calculate total deductions (claimable amounts)
  const totalDeductions = expenses.reduce((sum, exp) => sum + exp.claimableAmount, 0);
  
  // Taxable income = gross + franking credits - deductions
  const taxableIncome = Math.max(0, grossIncome + frankingCredits - totalDeductions);
  
  // Calculate tax on income
  const taxOnIncome = calculateIncomeTax(taxableIncome);
  
  // Calculate Medicare levy
  const medicareLevy = calculateMedicareLevy(
    taxableIncome,
    settings.medicareExempt,
    settings.medicareDays
  );
  
  // FITO offset
  const fitoOffset = settings.fitoAmount || 0;
  
  // Estimated refund = tax withheld + franking credits + FITO - tax on income - medicare levy
  const estimatedRefund = taxWithheld + frankingCredits + fitoOffset - taxOnIncome - medicareLevy;
  
  return {
    financialYear: settings.currentFY,
    grossIncome,
    totalDeductions,
    taxableIncome,
    taxOnIncome,
    medicareLevy,
    frankingCredits,
    taxWithheld,
    fitoOffset,
    estimatedRefund,
  };
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
    minimumFractionDigits: 2,
  }).format(amount);
}

/**
 * Get tax bracket description for a given income
 */
export function getTaxBracketDescription(taxableIncome: number): string {
  if (taxableIncome <= 18200) return '0% (Tax-Free Threshold)';
  if (taxableIncome <= 45000) return '16%';
  if (taxableIncome <= 135000) return '30%';
  if (taxableIncome <= 190000) return '37%';
  return '45%';
}
