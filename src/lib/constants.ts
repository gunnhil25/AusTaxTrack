// ATO Resident Tax Brackets FY 2024-25 onwards (Stage 3 tax cuts)
export const TAX_BRACKETS = [
  { min: 0, max: 18200, rate: 0, base: 0 },
  { min: 18201, max: 45000, rate: 0.16, base: 0 },
  { min: 45001, max: 135000, rate: 0.30, base: 4288 },
  { min: 135001, max: 190000, rate: 0.37, base: 31288 },
  { min: 190001, max: Infinity, rate: 0.45, base: 51638 },
];

// Medicare Levy
export const MEDICARE_LEVY_RATE = 0.02;

// Laundry rates (ATO standard)
export const LAUNDRY_RATE_UNIFORM_ONLY = 1.00; // per load
export const LAUNDRY_RATE_MIXED = 0.50; // per load
export const LAUNDRY_NO_RECORDS_THRESHOLD = 150; // $ - need records above this

// Home Office Fixed Rate (from 1 July 2022)
export const HOME_OFFICE_FIXED_RATE = 0.67; // per hour

// Low-cost asset threshold
export const LOW_COST_ASSET_THRESHOLD = 300;

// Financial year months
export const FY_START_MONTH = 6; // July (0-indexed)
export const FY_START_DAY = 1;
export const FY_END_MONTH = 5; // June (0-indexed)
export const FY_END_DAY = 30;

export const DEFAULT_FY = '2024-25';

export const DEFAULT_AVAILABLE_FYS = [
  '2025-26',
  '2024-25',
  '2023-24',
  '2022-23',
  '2021-22',
  '2020-21',
];

// Available financial years for selection
export function getAvailableFYs(): string[] {
  return DEFAULT_AVAILABLE_FYS;
}

// Category colors for charts
export const CATEGORY_COLORS: Record<string, string> = {
  D1: '#3b82f6', // blue
  D2: '#8b5cf6', // purple  
  D3: '#ec4899', // pink
  D4: '#f59e0b', // amber
  D5: '#10b981', // emerald
  D9: '#f97316', // orange
  D12: '#06b6d4', // cyan
};
