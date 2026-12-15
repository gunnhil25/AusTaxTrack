export function parseDateParts(date: Date | string): { year: number; month: number; day: number } {
  if (typeof date === 'string') {
    const clean = date.split('T')[0];
    const parts = clean.split('-');
    if (parts.length === 3) {
      return {
        year: parseInt(parts[0], 10),
        month: parseInt(parts[1], 10), // 1-12
        day: parseInt(parts[2], 10),
      };
    }
    const d = new Date(date);
    return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
  }
  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
}

/**
 * Determine the Australian Financial Year for a given date.
 * FY runs from 1 July to 30 June.
 * E.g., 23 June 2025 = FY 2024-25, 10 July 2025 = FY 2025-26
 */
export function getFinancialYear(date: Date | string): string {
  const { year, month } = parseDateParts(date);
  
  // July (month 7) onwards belongs to current year's FY
  const fyStartYear = month >= 7 ? year : year - 1;
  const fyEndYear = fyStartYear + 1;
  
  return `${fyStartYear}-${fyEndYear.toString().slice(-2)}`;
}

/**
 * Get the start date of a financial year
 */
export function getFYStartDate(fy: string): Date {
  const startYear = parseInt(fy.split('-')[0], 10);
  return new Date(startYear, 6, 1); // July 1
}

/**
 * Get the end date of a financial year
 */
export function getFYEndDate(fy: string): Date {
  const startYear = parseInt(fy.split('-')[0], 10);
  return new Date(startYear + 1, 5, 30); // June 30
}

/**
 * Get FY label for display
 */
export function getFYLabel(fy: string): string {
  const parts = fy.split('-');
  return `FY ${parts[0]}–${parts[1]}`;
}

/**
 * Calculate days held in a given financial year for an asset
 */
export function getDaysHeldInFY(purchaseDate: string, fy: string): number {
  const startYear = parseInt(fy.split('-')[0], 10);
  const fyStartUTC = Date.UTC(startYear, 6, 1); // 1 July
  const fyEndUTC = Date.UTC(startYear + 1, 5, 30); // 30 June
  
  const { year, month, day } = parseDateParts(purchaseDate);
  const purchaseUTC = Date.UTC(year, month - 1, day);
  
  // Asset not yet purchased at FY end
  if (purchaseUTC > fyEndUTC) return 0;
  
  // Effective start is the later of purchase date or FY start
  const effectiveStartUTC = purchaseUTC > fyStartUTC ? purchaseUTC : fyStartUTC;
  
  // Calculate days (inclusive of both start and end)
  const diffDays = Math.round((fyEndUTC - effectiveStartUTC) / (1000 * 60 * 60 * 24)) + 1;
  
  return Math.max(0, Math.min(diffDays, 365));
}

/**
 * Check if a date falls within a given financial year
 */
export function isDateInFY(date: string, fy: string): boolean {
  const startYear = parseInt(fy.split('-')[0], 10);
  const fyStartUTC = Date.UTC(startYear, 6, 1);
  const fyEndUTC = Date.UTC(startYear + 1, 5, 30);
  
  const { year, month, day } = parseDateParts(date);
  const targetUTC = Date.UTC(year, month - 1, day);
  
  return targetUTC >= fyStartUTC && targetUTC <= fyEndUTC;
}

/**
 * Get the current financial year
 */
export function getCurrentFY(): string {
  return getFinancialYear(new Date());
}
