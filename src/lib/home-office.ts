import { HOME_OFFICE_FIXED_RATE } from './constants';

export interface HomeOfficeCalculation {
  method: 'fixedRate' | 'actualCost';
  totalAmount: number;
  details: string;
}

/**
 * Calculate home office deduction using Fixed Rate Method.
 * Rate: $0.67 per hour worked from home (from 1 July 2022)
 */
export function calculateFixedRateHomeOffice(totalHours: number): HomeOfficeCalculation {
  const totalAmount = Math.round(totalHours * HOME_OFFICE_FIXED_RATE * 100) / 100;
  return {
    method: 'fixedRate',
    totalAmount,
    details: `${totalHours} hours × $${HOME_OFFICE_FIXED_RATE}/hr = $${totalAmount.toFixed(2)}`,
  };
}

/**
 * Calculate home office deduction using Actual Cost Method.
 * Work-related percentage of actual bills (internet, phone, electricity, etc.)
 */
export function calculateActualCostHomeOffice(
  actualCost: number,
  workPercent: number
): HomeOfficeCalculation {
  const claimable = Math.round(actualCost * (workPercent / 100) * 100) / 100;
  return {
    method: 'actualCost',
    totalAmount: claimable,
    details: `$${actualCost.toFixed(2)} × ${workPercent}% work use = $${claimable.toFixed(2)}`,
  };
}
