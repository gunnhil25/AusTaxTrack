import { LAUNDRY_RATE_UNIFORM_ONLY, LAUNDRY_RATE_MIXED, LAUNDRY_NO_RECORDS_THRESHOLD } from './constants';

export interface LaundryCalculation {
  loads: number;
  isMixed: boolean;
  ratePerLoad: number;
  totalCost: number;
  requiresRecords: boolean;
  warning?: string;
}

/**
 * Calculate laundry deduction using ATO standard rates.
 * - $1.00 per load for uniform-only loads
 * - $0.50 per load for mixed loads (uniform + other clothing)
 * - If claiming > $150, detailed written records are required
 */
export function calculateLaundryDeduction(
  loads: number,
  isMixed: boolean
): LaundryCalculation {
  const ratePerLoad = isMixed ? LAUNDRY_RATE_MIXED : LAUNDRY_RATE_UNIFORM_ONLY;
  const totalCost = loads * ratePerLoad;
  const requiresRecords = totalCost > LAUNDRY_NO_RECORDS_THRESHOLD;
  
  return {
    loads,
    isMixed,
    ratePerLoad,
    totalCost,
    requiresRecords,
    warning: requiresRecords
      ? `Your laundry claim of $${totalCost.toFixed(2)} exceeds $${LAUNDRY_NO_RECORDS_THRESHOLD}. The ATO requires you to keep detailed written records (e.g., a diary) of your laundry expenses.`
      : undefined,
  };
}
