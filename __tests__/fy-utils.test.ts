import { getFinancialYear, getDaysHeldInFY, isDateInFY, getFYStartDate, getFYEndDate } from '@/lib/fy-utils';

describe('Financial Year Utilities', () => {
  describe('getFinancialYear', () => {
    test('23 June 2025 = FY 2024-25', () => {
      expect(getFinancialYear('2025-06-23')).toBe('2024-25');
    });

    test('30 June 2025 = FY 2024-25', () => {
      expect(getFinancialYear('2025-06-30')).toBe('2024-25');
    });

    test('1 July 2025 = FY 2025-26', () => {
      expect(getFinancialYear('2025-07-01')).toBe('2025-26');
    });

    test('10 July 2025 = FY 2025-26', () => {
      expect(getFinancialYear('2025-07-10')).toBe('2025-26');
    });

    test('1 January 2025 = FY 2024-25', () => {
      expect(getFinancialYear('2025-01-01')).toBe('2024-25');
    });

    test('31 December 2024 = FY 2024-25', () => {
      expect(getFinancialYear('2024-12-31')).toBe('2024-25');
    });

    test('works with Date objects', () => {
      expect(getFinancialYear(new Date(2025, 6, 1))).toBe('2025-26'); // July = month 6
    });
  });

  describe('getFYStartDate / getFYEndDate', () => {
    test('FY 2024-25 starts 1 July 2024', () => {
      const start = getFYStartDate('2024-25');
      expect(start.getFullYear()).toBe(2024);
      expect(start.getMonth()).toBe(6); // July
      expect(start.getDate()).toBe(1);
    });

    test('FY 2024-25 ends 30 June 2025', () => {
      const end = getFYEndDate('2024-25');
      expect(end.getFullYear()).toBe(2025);
      expect(end.getMonth()).toBe(5); // June
      expect(end.getDate()).toBe(30);
    });
  });

  describe('getDaysHeldInFY', () => {
    test('asset purchased on FY start date = 365 days', () => {
      const days = getDaysHeldInFY('2024-07-01', '2024-25');
      expect(days).toBe(365);
    });

    test('asset purchased mid-FY', () => {
      const days = getDaysHeldInFY('2025-01-01', '2024-25');
      // Jan 1 to Jun 30 = 181 days
      expect(days).toBe(181);
    });

    test('asset purchased before FY = full 365 days', () => {
      const days = getDaysHeldInFY('2023-01-01', '2024-25');
      expect(days).toBe(365);
    });

    test('asset purchased after FY end = 0 days', () => {
      const days = getDaysHeldInFY('2025-07-01', '2024-25');
      expect(days).toBe(0);
    });
  });

  describe('isDateInFY', () => {
    test('July 1 is in FY', () => {
      expect(isDateInFY('2024-07-01', '2024-25')).toBe(true);
    });

    test('June 30 is in FY', () => {
      expect(isDateInFY('2025-06-30', '2024-25')).toBe(true);
    });

    test('July 1 of next year is NOT in FY', () => {
      expect(isDateInFY('2025-07-01', '2024-25')).toBe(false);
    });

    test('June 30 of previous year is NOT in FY', () => {
      expect(isDateInFY('2024-06-30', '2024-25')).toBe(false);
    });
  });
});
