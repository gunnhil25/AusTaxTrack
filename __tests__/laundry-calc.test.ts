import { calculateLaundryDeduction } from '@/lib/laundry-calc';
import { calculateFixedRateHomeOffice, calculateActualCostHomeOffice } from '@/lib/home-office';

describe('Laundry Calculator', () => {
  test('uniform-only loads at $1.00/load', () => {
    const result = calculateLaundryDeduction(100, false);
    expect(result.ratePerLoad).toBe(1.00);
    expect(result.totalCost).toBe(100);
    expect(result.requiresRecords).toBe(false);
  });

  test('mixed loads at $0.50/load', () => {
    const result = calculateLaundryDeduction(100, true);
    expect(result.ratePerLoad).toBe(0.50);
    expect(result.totalCost).toBe(50);
    expect(result.requiresRecords).toBe(false);
  });

  test('> $150 triggers records warning', () => {
    const result = calculateLaundryDeduction(200, false);
    expect(result.totalCost).toBe(200);
    expect(result.requiresRecords).toBe(true);
    expect(result.warning).toContain('$150');
  });

  test('exactly $150 does NOT trigger warning', () => {
    const result = calculateLaundryDeduction(150, false);
    expect(result.totalCost).toBe(150);
    expect(result.requiresRecords).toBe(false);
  });

  test('zero loads = $0', () => {
    const result = calculateLaundryDeduction(0, false);
    expect(result.totalCost).toBe(0);
    expect(result.requiresRecords).toBe(false);
  });
});

describe('Home Office Calculator', () => {
  describe('Fixed Rate Method', () => {
    test('standard calculation at $0.67/hr', () => {
      const result = calculateFixedRateHomeOffice(500);
      expect(result.method).toBe('fixedRate');
      expect(result.totalAmount).toBeCloseTo(335, 2);
    });

    test('zero hours = $0', () => {
      const result = calculateFixedRateHomeOffice(0);
      expect(result.totalAmount).toBe(0);
    });
  });

  describe('Actual Cost Method', () => {
    test('50% work use of $1200 bill', () => {
      const result = calculateActualCostHomeOffice(1200, 50);
      expect(result.method).toBe('actualCost');
      expect(result.totalAmount).toBe(600);
    });

    test('0% work use = $0', () => {
      const result = calculateActualCostHomeOffice(1200, 0);
      expect(result.totalAmount).toBe(0);
    });

    test('100% work use', () => {
      const result = calculateActualCostHomeOffice(800, 100);
      expect(result.totalAmount).toBe(800);
    });
  });
});
