import {
  calculateDiminishingValue,
  calculatePrimeCost,
  calculateAssetDepreciation,
} from '@/lib/depreciation';
import type { DepreciatingAsset } from '@/types';

describe('Depreciation Engine', () => {
  describe('calculateDiminishingValue', () => {
    test('full year depreciation, 4-year life', () => {
      // $2000 × (365/365) × (200%/4) = $2000 × 0.5 = $1000
      const result = calculateDiminishingValue(2000, 365, 4);
      expect(result).toBeCloseTo(1000, 2);
    });

    test('half year held, 5-year life', () => {
      // $3000 × (182/365) × (200%/5) = $3000 × 0.4986 × 0.4 = ~$598.36
      const result = calculateDiminishingValue(3000, 182, 5);
      expect(result).toBeCloseTo(598.36, 0);
    });

    test('zero days held = $0', () => {
      expect(calculateDiminishingValue(1000, 0, 4)).toBe(0);
    });

    test('zero base value = $0', () => {
      expect(calculateDiminishingValue(0, 365, 4)).toBe(0);
    });

    test('cannot depreciate below base value', () => {
      // $100 × (365/365) × (200%/1) = $200, but capped at $100
      const result = calculateDiminishingValue(100, 365, 1);
      expect(result).toBe(100);
    });
  });

  describe('calculatePrimeCost', () => {
    test('full year depreciation, 4-year life', () => {
      // $2000 × (365/365) × (100%/4) = $2000 × 0.25 = $500
      const result = calculatePrimeCost(2000, 365, 4);
      expect(result).toBeCloseTo(500, 2);
    });

    test('half year held, 5-year life', () => {
      // $3000 × (182/365) × (100%/5) = $3000 × 0.4986 × 0.2 = ~$299.18
      const result = calculatePrimeCost(3000, 182, 5);
      expect(result).toBeCloseTo(299.18, 0);
    });

    test('zero days = $0', () => {
      expect(calculatePrimeCost(1000, 0, 4)).toBe(0);
    });
  });

  describe('calculateAssetDepreciation', () => {
    const baseAsset: DepreciatingAsset = {
      id: 'test-1',
      purchaseDate: '2024-07-01', // Start of FY 2024-25
      financialYear: '2024-25',
      cost: 2000,
      effectiveLifeYears: 4,
      method: 'diminishing',
      workUsePercent: 80,
      description: 'Test Laptop',
      notes: '',
    };

    test('first year diminishing value with work-use percentage', () => {
      const result = calculateAssetDepreciation(baseAsset, '2024-25');
      // Opening WDV = $2000 (first year = cost)
      expect(result.openingWDV).toBe(2000);
      // Decline = $2000 × (365/365) × (200%/4) = $1000
      expect(result.declineInValue).toBeCloseTo(1000, 0);
      // Closing WDV = $2000 - $1000 = $1000
      expect(result.closingWDV).toBeCloseTo(1000, 0);
      // Claimable = $1000 × 80% = $800
      expect(result.claimableAmount).toBeCloseTo(800, 0);
    });

    test('second year uses previous closing WDV', () => {
      const result = calculateAssetDepreciation(baseAsset, '2025-26', 1000);
      expect(result.openingWDV).toBe(1000);
      // Decline = $1000 × (365/365) × (200%/4) = $500
      expect(result.declineInValue).toBeCloseTo(500, 0);
      expect(result.closingWDV).toBeCloseTo(500, 0);
      // Claimable = $500 × 80% = $400
      expect(result.claimableAmount).toBeCloseTo(400, 0);
    });

    test('prime cost method uses original cost', () => {
      const pcAsset = { ...baseAsset, method: 'primeCost' as const };
      const result = calculateAssetDepreciation(pcAsset, '2024-25');
      // Decline = $2000 × (365/365) × (100%/4) = $500
      expect(result.declineInValue).toBeCloseTo(500, 0);
      expect(result.claimableAmount).toBeCloseTo(400, 0);
    });
  });
});
