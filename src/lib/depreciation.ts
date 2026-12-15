import type { DepreciatingAsset, AssetDepreciationYear } from '@/types';
import { getDaysHeldInFY } from './fy-utils';

/**
 * Calculate depreciation using Diminishing Value method.
 * Formula: Base Value × (Days held / 365) × (200% / Effective life in years)
 * Base Value = Opening Written Down Value (cost for first year)
 */
export function calculateDiminishingValue(
  baseValue: number,
  daysHeld: number,
  effectiveLifeYears: number
): number {
  if (effectiveLifeYears <= 0 || daysHeld <= 0 || baseValue <= 0) return 0;
  const rate = 2 / effectiveLifeYears; // 200% / effective life
  const decline = baseValue * (daysHeld / 365) * rate;
  return Math.min(decline, baseValue); // Can't depreciate below 0
}

/**
 * Calculate depreciation using Prime Cost method.
 * Formula: Cost × (Days held / 365) × (100% / Effective life in years)
 */
export function calculatePrimeCost(
  cost: number,
  daysHeld: number,
  effectiveLifeYears: number
): number {
  if (effectiveLifeYears <= 0 || daysHeld <= 0 || cost <= 0) return 0;
  const rate = 1 / effectiveLifeYears; // 100% / effective life
  return cost * (daysHeld / 365) * rate;
}

/**
 * Calculate depreciation for an asset in a specific financial year
 */
export function calculateAssetDepreciation(
  asset: DepreciatingAsset,
  fy: string,
  previousClosingWDV?: number
): AssetDepreciationYear {
  const daysHeld = getDaysHeldInFY(asset.purchaseDate, fy);
  
  // Opening WDV: cost for first year, previous closing WDV for subsequent years
  const openingWDV = previousClosingWDV !== undefined ? previousClosingWDV : asset.cost;
  
  let declineInValue: number;
  
  if (asset.method === 'diminishing') {
    declineInValue = calculateDiminishingValue(openingWDV, daysHeld, asset.effectiveLifeYears);
  } else {
    declineInValue = calculatePrimeCost(asset.cost, daysHeld, asset.effectiveLifeYears);
  }
  
  // Can't depreciate below 0
  declineInValue = Math.min(declineInValue, openingWDV);
  declineInValue = Math.round(declineInValue * 100) / 100;
  
  const closingWDV = Math.round((openingWDV - declineInValue) * 100) / 100;
  const claimableAmount = Math.round(declineInValue * (asset.workUsePercent / 100) * 100) / 100;
  
  return {
    assetId: asset.id,
    financialYear: fy,
    openingWDV,
    daysHeld,
    declineInValue,
    closingWDV,
    claimableAmount,
  };
}

/**
 * Calculate depreciation schedule for an asset across multiple financial years
 */
export function calculateDepreciationSchedule(
  asset: DepreciatingAsset,
  upToFY: string
): AssetDepreciationYear[] {
  const schedule: AssetDepreciationYear[] = [];
  const purchaseYear = parseInt(asset.financialYear.split('-')[0]);
  const upToYear = parseInt(upToFY.split('-')[0]);
  
  let previousClosingWDV: number | undefined;
  
  for (let year = purchaseYear; year <= upToYear; year++) {
    const fy = `${year}-${(year + 1).toString().slice(-2)}`;
    const yearCalc = calculateAssetDepreciation(asset, fy, previousClosingWDV);
    
    if (yearCalc.daysHeld > 0 && yearCalc.openingWDV > 0) {
      schedule.push(yearCalc);
      previousClosingWDV = yearCalc.closingWDV;
    }
    
    if (yearCalc.closingWDV <= 0) break;
  }
  
  return schedule;
}

/**
 * Calculate the complete lifetime depreciation schedule for an asset until fully depreciated.
 */
export function calculateLifetimeSchedule(asset: DepreciatingAsset): AssetDepreciationYear[] {
  const schedule: AssetDepreciationYear[] = [];
  const purchaseYear = parseInt(asset.financialYear.split('-')[0], 10);
  let previousClosingWDV: number | undefined;
  const maxYears = Math.min(20, Math.ceil(asset.effectiveLifeYears) + 5);

  for (let year = purchaseYear; year <= purchaseYear + maxYears; year++) {
    const fy = `${year}-${(year + 1).toString().slice(-2)}`;
    const yearCalc = calculateAssetDepreciation(asset, fy, previousClosingWDV);

    if (yearCalc.daysHeld > 0 && yearCalc.openingWDV > 0) {
      schedule.push(yearCalc);
      previousClosingWDV = yearCalc.closingWDV;
    }

    if (yearCalc.closingWDV <= 0.05) break;
  }

  return schedule;
}
